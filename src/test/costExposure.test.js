import { describe, it, expect } from 'vitest'
import {
  deriveTonnes,
  estimateCopperExposure,
  WORKED_EXAMPLE,
  normalizeDraft,
} from '../utils/costExposure'

const base = {
  quantityMode: 'dwellings',
  dwellings: 10,
  kgPerDwelling: 100,
  tonnes: '',
  annualFinanceRatePercent: '',
  plans: [
    {
      id: 'a',
      name: 'Once',
      tranches: [
        { id: 'a1', label: 'All', sharePercent: 100, priceAudPerTonne: 10000, monthsFromStart: '' },
      ],
    },
    {
      id: 'b',
      name: 'Split',
      tranches: [
        { id: 'b1', label: 'Early', sharePercent: 50, priceAudPerTonne: 10000, monthsFromStart: 0 },
        { id: 'b2', label: 'Later', sharePercent: 50, priceAudPerTonne: 20000, monthsFromStart: 12 },
      ],
    },
  ],
}

describe('deriveTonnes', () => {
  it('converts dwellings and kilograms to tonnes', () => {
    expect(deriveTonnes({ quantityMode: 'dwellings', dwellings: 48, kgPerDwelling: 110 })).toBeCloseTo(5.28)
  })

  it('uses direct tonnes and ignores the dwelling fields', () => {
    expect(deriveTonnes({
      quantityMode: 'tonnes',
      dwellings: 48,
      kgPerDwelling: 110,
      tonnes: 2.5,
    })).toBeCloseTo(2.5)
  })

  it('returns 0 when the quantity is blank', () => {
    expect(deriveTonnes({ quantityMode: 'dwellings', dwellings: '', kgPerDwelling: '' })).toBe(0)
  })
})

describe('estimateCopperExposure', () => {
  it('prices a single buy as tonnes times the entered price', () => {
    const result = estimateCopperExposure({
      ...base,
      annualFinanceRatePercent: '',
      plans: [
        base.plans[0],
        {
          ...base.plans[1],
          tranches: [
            { id: 'b1', label: 'Early', sharePercent: 50, priceAudPerTonne: 10000, monthsFromStart: '' },
            { id: 'b2', label: 'Later', sharePercent: 50, priceAudPerTonne: 20000, monthsFromStart: '' },
          ],
        },
      ],
    })
    expect(result.totalTonnes).toBeCloseTo(1)
    expect(result.plans[0].copperCost).toBeCloseTo(10000)
    expect(result.plans[0].financeCost).toBe(0)
    expect(result.plans[1].copperCost).toBeCloseTo(15000)
    expect(result.comparable).toBe(true)
    expect(result.totalDifference).toBeCloseTo(5000)
    expect(result.perDwellingDifference).toBeCloseTo(500)
    expect(result.plans[1].weightedAveragePrice).toBeCloseTo(15000)
  })

  it('applies simple interest only when both a rate and a month were entered', () => {
    const result = estimateCopperExposure({ ...base, annualFinanceRatePercent: 10 })
    const later = result.plans[1].tranches[1]
    expect(later.financeApplied).toBe(true)
    expect(later.financeCost).toBeCloseTo(1000)
    expect(result.plans[1].tranches[0].financeCost).toBe(0)
    expect(result.financeDifference).toBeCloseTo(1000)
    expect(result.copperDifference).toBeCloseTo(5000)
    expect(result.totalDifference).toBeCloseTo(6000)
  })

  it('does not invent financing when the month is blank', () => {
    const result = estimateCopperExposure({
      ...base,
      annualFinanceRatePercent: 10,
      plans: [
        base.plans[0],
        {
          ...base.plans[1],
          tranches: [
            { id: 'b1', label: 'Early', sharePercent: 50, priceAudPerTonne: 10000, monthsFromStart: '' },
            { id: 'b2', label: 'Later', sharePercent: 50, priceAudPerTonne: 20000, monthsFromStart: '' },
          ],
        },
      ],
    })
    expect(result.plans[1].tranches[1].financeApplied).toBe(false)
    expect(result.financeDifference).toBe(0)
    expect(result.totalDifference).toBeCloseTo(5000)
  })

  it('does not invent a price for a blank buy or for uncovered copper', () => {
    const result = estimateCopperExposure({
      ...base,
      plans: [
        {
          id: 'a',
          name: 'Once',
          tranches: [
            { id: 'a1', label: 'All', sharePercent: 100, priceAudPerTonne: '', monthsFromStart: '' },
          ],
        },
        {
          id: 'b',
          name: 'Partial',
          tranches: [
            { id: 'b1', label: 'Some', sharePercent: 40, priceAudPerTonne: 10000, monthsFromStart: '' },
          ],
        },
      ],
    })
    expect(result.plans[0].copperCost).toBe(0)
    expect(result.plans[0].hasIssues).toBe(true)
    expect(result.plans[1].coverage).toBe('short')
    expect(result.plans[1].uncoveredTonnes).toBeCloseTo(0.6)
    expect(result.plans[1].copperCost).toBeCloseTo(4000)
    expect(result.comparable).toBe(false)
    expect(result.totalDifference).toBeNull()
  })

  it('flags a plan that prices more copper than the quantity', () => {
    const result = estimateCopperExposure({
      ...base,
      plans: [
        base.plans[0],
        {
          id: 'b',
          name: 'Too much',
          tranches: [
            { id: 'b1', label: 'A', sharePercent: 70, priceAudPerTonne: 10000, monthsFromStart: '' },
            { id: 'b2', label: 'B', sharePercent: 50, priceAudPerTonne: 10000, monthsFromStart: '' },
          ],
        },
      ],
    })
    expect(result.plans[1].coverage).toBe('over')
    expect(result.comparable).toBe(false)
  })

  it('accepts an explicit zero price and an explicit month of zero', () => {
    const result = estimateCopperExposure({
      ...base,
      annualFinanceRatePercent: 12,
      plans: [
        {
          id: 'a',
          name: 'Free',
          tranches: [
            { id: 'a1', label: 'All', sharePercent: 100, priceAudPerTonne: 0, monthsFromStart: 0 },
          ],
        },
        base.plans[1],
      ],
    })
    expect(result.plans[0].hasIssues).toBe(false)
    expect(result.plans[0].copperCost).toBe(0)
    expect(result.plans[0].financeCost).toBe(0)
    expect(result.comparable).toBe(true)
  })

  it('rejects a negative month instead of treating it as a schedule', () => {
    const result = estimateCopperExposure({
      ...base,
      plans: [
        {
          ...base.plans[0],
          tranches: [
            { id: 'a1', label: 'All', sharePercent: 100, priceAudPerTonne: 10000, monthsFromStart: -3 },
          ],
        },
        base.plans[1],
      ],
    })
    expect(result.plans[0].tranches[0].issues).toContain('months')
    expect(result.plans[0].tranches[0].financeApplied).toBe(false)
    expect(result.comparable).toBe(false)
  })

  it('worked example is fully entered and comparable, with no hidden market price', () => {
    const result = estimateCopperExposure(WORKED_EXAMPLE)
    expect(result.totalTonnes).toBeCloseTo(5.28)
    expect(result.comparable).toBe(true)
    expect(result.plans[0].totalCost).toBeCloseTo(86592)
    expect(result.plans[1].copperCost).toBeCloseTo(97363.2)
    expect(result.plans[1].financeCost).toBeCloseTo(2744.28)
    expect(result.totalDifference).toBeCloseTo(13515.48)
    expect(JSON.stringify(WORKED_EXAMPLE)).not.toMatch(/lme|spot|forecast/i)
  })
})

describe('normalizeDraft', () => {
  it('keeps two plans when the stored draft is incomplete', () => {
    const draft = normalizeDraft({ plans: [] })
    expect(draft.plans).toHaveLength(2)
    expect(draft.plans[0].tranches.length).toBeGreaterThan(0)
  })
})
