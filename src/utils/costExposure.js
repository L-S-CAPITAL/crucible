/**
 * Public copper cost-exposure estimator.
 *
 * Arithmetic on caller-supplied figures only. This module does not fetch a
 * market, forecast a price, choose a buy date, or fill a share the caller
 * left blank.
 *
 * Copper cost of a buy = tonnes in that buy × the caller's AUD/tonne.
 * Tonnes in a buy     = total tonnes × the caller's share.
 * Financing           = copper cost × annual rate × months / 12
 *                       (simple interest). Applied only when the caller
 *                       supplied both a rate and a month for that buy.
 */

const BALANCE_TOLERANCE = 0.05

export const STORAGE_KEY = 'crucible_cost_exposure'

export function parseNumber(value) {
  if (value === '' || value == null) return null
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? n : null
}

export function deriveTonnes({ quantityMode, dwellings, kgPerDwelling, tonnes }) {
  if (quantityMode === 'tonnes') {
    const t = parseNumber(tonnes)
    return t != null && t > 0 ? t : 0
  }
  const homes = parseNumber(dwellings)
  const kg = parseNumber(kgPerDwelling)
  if (homes == null || kg == null || homes <= 0 || kg < 0) return 0
  return (homes * kg) / 1000
}

function blankTranche(id) {
  return {
    id,
    label: '',
    sharePercent: '',
    priceAudPerTonne: '',
    monthsFromStart: '',
  }
}

/** Shape used by the page. Illustrative only — not a market or a programme. */
export const WORKED_EXAMPLE = {
  quantityMode: 'dwellings',
  dwellings: 48,
  kgPerDwelling: 110,
  tonnes: '',
  annualFinanceRatePercent: 7.5,
  plans: [
    {
      id: 'once',
      name: 'Buy once',
      tranches: [
        {
          id: 'once-all',
          label: 'All of it',
          sharePercent: 100,
          priceAudPerTonne: 16400,
          monthsFromStart: 0,
        },
      ],
    },
    {
      id: 'split',
      name: 'Split the buy',
      tranches: [
        {
          id: 'split-early',
          label: 'First slice',
          sharePercent: 40,
          priceAudPerTonne: 16400,
          monthsFromStart: 0,
        },
        {
          id: 'split-later',
          label: 'Second slice',
          sharePercent: 60,
          priceAudPerTonne: 19800,
          monthsFromStart: 7,
        },
      ],
    },
  ],
}

export function blankDraft() {
  return {
    quantityMode: 'dwellings',
    dwellings: '',
    kgPerDwelling: '',
    tonnes: '',
    annualFinanceRatePercent: '',
    plans: [
      {
        id: 'plan-a',
        name: 'Buy once',
        tranches: [
          { ...blankTranche('a-1'), label: 'All of it', sharePercent: 100 },
        ],
      },
      {
        id: 'plan-b',
        name: 'Split the buy',
        tranches: [
          { ...blankTranche('b-1'), label: 'First slice' },
          { ...blankTranche('b-2'), label: 'Second slice' },
        ],
      },
    ],
  }
}

export function normalizeDraft(input) {
  const base = input && typeof input === 'object' ? input : {}
  const incoming = Array.isArray(base.plans) ? base.plans.slice(0, 2) : []
  while (incoming.length < 2) {
    incoming.push({ id: `plan-${incoming.length}`, name: '', tranches: [] })
  }

  return {
    quantityMode: base.quantityMode === 'tonnes' ? 'tonnes' : 'dwellings',
    dwellings: base.dwellings ?? '',
    kgPerDwelling: base.kgPerDwelling ?? '',
    tonnes: base.tonnes ?? '',
    annualFinanceRatePercent: base.annualFinanceRatePercent ?? '',
    plans: incoming.map((plan, i) => {
      const rows = Array.isArray(plan?.tranches) && plan.tranches.length
        ? plan.tranches.slice(0, 4)
        : [blankTranche(`plan-${i}-buy`)]
      return {
        id: plan?.id || `plan-${i}`,
        name: plan?.name ?? '',
        tranches: rows.map((row, j) => ({
          id: row?.id || `plan-${i}-buy-${j}`,
          label: row?.label ?? '',
          sharePercent: row?.sharePercent ?? '',
          priceAudPerTonne: row?.priceAudPerTonne ?? '',
          monthsFromStart: row?.monthsFromStart ?? '',
        })),
      }
    }),
  }
}

function priceTranche(row, totalTonnes, annualRate) {
  const share = parseNumber(row.sharePercent)
  const price = parseNumber(row.priceAudPerTonne)
  const monthsBlank = row.monthsFromStart === '' || row.monthsFromStart == null
  const months = monthsBlank ? null : parseNumber(row.monthsFromStart)

  const issues = []
  if (share == null || share < 0) issues.push('share')
  if (price == null || price < 0) issues.push('price')
  if (!monthsBlank && (months == null || months < 0)) issues.push('months')

  const sharePercent = share != null && share >= 0 ? share : 0
  const priceProvided = price != null && price >= 0
  const monthsProvided = months != null && months >= 0
  const tonnes = totalTonnes * (sharePercent / 100)
  const copperCost = priceProvided ? tonnes * price : 0
  const financeApplied = annualRate != null && annualRate > 0 && monthsProvided && priceProvided && !issues.includes('share')
  const financeCost = financeApplied ? copperCost * (annualRate / 100) * (months / 12) : 0

  return {
    id: row.id,
    label: String(row.label || '').trim(),
    sharePercent,
    shareProvided: share != null && share >= 0,
    priceAudPerTonne: priceProvided ? price : null,
    priceProvided,
    monthsFromStart: monthsProvided ? months : null,
    monthsProvided,
    tonnes,
    copperCost,
    financeCost,
    financeApplied,
    totalCost: copperCost + financeCost,
    issues,
  }
}

function pricePlan(plan, index, totalTonnes, annualRate) {
  const tranches = (plan.tranches || []).map((row) => priceTranche(row, totalTonnes, annualRate))
  const sharePercent = tranches.reduce((sum, row) => sum + row.sharePercent, 0)
  const tonnes = tranches.reduce((sum, row) => sum + row.tonnes, 0)
  const copperCost = tranches.reduce((sum, row) => sum + row.copperCost, 0)
  const financeCost = tranches.reduce((sum, row) => sum + row.financeCost, 0)
  let coverage = 'balanced'
  if (sharePercent > 100 + BALANCE_TOLERANCE) coverage = 'over'
  else if (sharePercent < 100 - BALANCE_TOLERANCE) coverage = 'short'

  return {
    id: plan.id,
    name: String(plan.name || '').trim() || `Plan ${index + 1}`,
    tranches,
    sharePercent,
    tonnes,
    copperCost,
    financeCost,
    totalCost: copperCost + financeCost,
    weightedAveragePrice: tonnes > 0 && tranches.every((row) => row.priceProvided || row.sharePercent === 0)
      ? copperCost / tonnes
      : null,
    coverage,
    hasIssues: tranches.some((row) => row.issues.length > 0),
    uncoveredSharePercent: Math.max(0, 100 - sharePercent),
    uncoveredTonnes: totalTonnes * (Math.max(0, 100 - sharePercent) / 100),
  }
}

export function estimateCopperExposure(input) {
  const draft = normalizeDraft(input)
  const quantityMode = draft.quantityMode
  const dwellings = parseNumber(draft.dwellings)
  const kgPerDwelling = parseNumber(draft.kgPerDwelling)
  const totalTonnes = deriveTonnes(draft)
  const rate = parseNumber(draft.annualFinanceRatePercent)
  const annualFinanceRatePercent = rate != null && rate >= 0 ? rate : null

  const plans = draft.plans.map((plan, index) => (
    pricePlan(plan, index, totalTonnes, annualFinanceRatePercent)
  ))

  const [first, second] = plans
  const comparable = Boolean(
    first &&
    second &&
    totalTonnes > 0 &&
    first.coverage === 'balanced' &&
    second.coverage === 'balanced' &&
    !first.hasIssues &&
    !second.hasIssues,
  )

  const copperDifference = comparable ? second.copperCost - first.copperCost : null
  const financeDifference = comparable ? second.financeCost - first.financeCost : null
  const totalDifference = comparable ? second.totalCost - first.totalCost : null
  const perDwellingDifference = comparable && quantityMode === 'dwellings' && dwellings != null && dwellings > 0
    ? totalDifference / dwellings
    : null

  return {
    quantityMode,
    dwellings: quantityMode === 'dwellings' ? dwellings : null,
    kgPerDwelling: quantityMode === 'dwellings' ? kgPerDwelling : null,
    totalTonnes,
    annualFinanceRatePercent,
    plans,
    comparable,
    copperDifference,
    financeDifference,
    totalDifference,
    perDwellingDifference,
    quantityReady: totalTonnes > 0,
  }
}

export function describeDifference(result) {
  if (!result.quantityReady) {
    return 'Enter a copper quantity to compare the two plans.'
  }
  if (!result.comparable) {
    return 'Each plan needs to cover 100% of that copper, with a price on every buy, before the totals can be compared. Uncovered copper is left out — it is not given a price.'
  }
  const [first, second] = result.plans
  const delta = result.totalDifference
  if (Math.abs(delta) < 0.5) {
    return `${second.name} totals the same as ${first.name} on the figures you entered.`
  }
  const more = delta > 0 ? second.name : first.name
  const less = delta > 0 ? first.name : second.name
  return `${more} totals more than ${less} on the figures you entered.`
}
