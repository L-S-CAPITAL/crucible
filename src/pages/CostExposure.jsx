import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  STORAGE_KEY,
  WORKED_EXAMPLE,
  blankDraft,
  describeDifference,
  estimateCopperExposure,
  normalizeDraft,
  parseNumber,
} from '../utils/costExposure'
import { formatAUD } from '../utils/formatters'
import './CostExposure.css'

function loadDraft() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || parsed.source !== 'yours' || !parsed.draft) return null
    return normalizeDraft(parsed.draft)
  } catch {
    return null
  }
}

function money(value) {
  if (value == null || Number.isNaN(value)) return '—'
  return formatAUD(value)
}

function signedMoney(value) {
  if (value == null || Number.isNaN(value)) return '—'
  if (Math.abs(value) < 0.5) return formatAUD(0)
  const formatted = formatAUD(Math.abs(value))
  return value > 0 ? `+${formatted}` : `−${formatted}`
}

function tonnesLabel(value) {
  return `${value.toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} t`
}

function nextId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

function coverageCopy(plan) {
  if (plan.coverage === 'balanced') return 'Covers 100%'
  if (plan.coverage === 'over') {
    return `Over by ${(plan.sharePercent - 100).toLocaleString('en-AU', { maximumFractionDigits: 1 })}%`
  }
  return `Short by ${plan.uncoveredSharePercent.toLocaleString('en-AU', { maximumFractionDigits: 1 })}%`
}

export default function CostExposure() {
  const saved = useMemo(() => loadDraft(), [])
  const [source, setSource] = useState(saved ? 'yours' : 'example')
  const [draft, setDraft] = useState(saved || WORKED_EXAMPLE)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (source !== 'yours') return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ source, draft }))
    } catch {
      /* private mode and quota failures stay on-page */
    }
  }, [draft, source])

  const result = useMemo(() => estimateCopperExposure(draft), [draft])
  const [first, second] = result.plans

  const edit = (recipe) => {
    setSource('yours')
    setCopied(false)
    setDraft((current) => normalizeDraft(recipe(normalizeDraft(current))))
  }

  const updatePlan = (index, recipe) => {
    edit((current) => {
      const plans = current.plans.map((plan, i) => (i === index ? recipe(plan) : plan))
      return { ...current, plans }
    })
  }

  const updateTranche = (planIndex, trancheIndex, patch) => {
    updatePlan(planIndex, (plan) => ({
      ...plan,
      tranches: plan.tranches.map((row, i) => (i === trancheIndex ? { ...row, ...patch } : row)),
    }))
  }

  const balanceLast = (planIndex) => {
    updatePlan(planIndex, (plan) => {
      const rows = plan.tranches
      const others = rows.slice(0, -1).reduce((sum, row) => sum + (parseNumber(row.sharePercent) || 0), 0)
      const remainder = Math.round((100 - others) * 100) / 100
      if (remainder < 0) return plan
      return {
        ...plan,
        tranches: rows.map((row, i) => (
          i === rows.length - 1 ? { ...row, sharePercent: remainder } : row
        )),
      }
    })
  }

  const restoreExample = () => {
    setSource('example')
    setDraft(WORKED_EXAMPLE)
    setCopied(false)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* ignore */
    }
  }

  const clearFigures = () => {
    setSource('yours')
    setDraft(blankDraft())
    setCopied(false)
  }

  const copySummary = async () => {
    const lines = [
      'Crucible copper cost-exposure estimator',
      'Figures below are the ones entered on the page. Not a market price or a forecast.',
      `Quantity: ${result.quantityReady ? tonnesLabel(result.totalTonnes) : 'not entered'}`,
      `Financing rate: ${result.annualFinanceRatePercent == null ? 'not entered' : `${result.annualFinanceRatePercent}% per year, simple`}`,
      ...result.plans.flatMap((plan) => [
        '',
        `${plan.name} — ${coverageCopy(plan)}`,
        ...plan.tranches.map((row) => {
          const price = row.priceProvided ? formatAUD(row.priceAudPerTonne) + '/t' : 'price not entered'
          const when = row.monthsProvided ? `month ${row.monthsFromStart}` : 'month not entered'
          return `  ${row.label || 'Buy'}: ${row.sharePercent}% at ${price}, ${when} → ${money(row.totalCost)}`
        }),
        `  Copper ${money(plan.copperCost)}; financing ${money(plan.financeCost)}; total ${money(plan.totalCost)}`,
      ]),
      '',
      result.comparable
        ? `Difference (second plan minus first): ${signedMoney(result.totalDifference)}`
        : 'Difference: not like-for-like until both plans cover 100% with a price on every buy.',
    ]
    try {
      await navigator.clipboard.writeText(lines.join('\n'))
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const maxTotal = Math.max(first?.totalCost || 0, second?.totalCost || 0, 1)

  return (
    <div className="cx">
      <div className="cx-inner">
        <header className="cx-header">
          <p className="eyebrow">Public tool · No account</p>
          <h1 className="cx-title">Copper cost-exposure estimator</h1>
          <p className="cx-lead">
            For Australian residential developers. Compare what your copper costs
            under two purchase plans, using your quantity, your AUD prices, and
            the buy timing you choose. This page does not show a live market
            price, a forecast, or a programme you did not enter.
          </p>
        </header>

        {source === 'example' && (
          <p className="cx-banner" role="note">
            Worked example. Every number here — prices and months included — is a
            stand-in for your own figure. Crucible is not quoting the market,
            forecasting a price, or predicting when the copper is bought.
          </p>
        )}

        <div className="cx-layout">
          <form
            onSubmit={(event) => event.preventDefault()}
            aria-label="Your copper quantities and purchase plans"
          >
            <section className="cx-block">
              <h2>Quantity</h2>
              <p className="cx-help">
                Use the copper in your own takeoff — electrical, hydraulic, and
                anything else in the dwellings. Kilograms are yours to enter;
                nothing here estimates them.
              </p>
              <div className="cx-mode" role="group" aria-label="How to enter quantity">
                <button
                  type="button"
                  aria-pressed={draft.quantityMode !== 'tonnes'}
                  onClick={() => edit((current) => ({ ...current, quantityMode: 'dwellings' }))}
                >
                  Dwellings × kg
                </button>
                <button
                  type="button"
                  aria-pressed={draft.quantityMode === 'tonnes'}
                  onClick={() => edit((current) => ({ ...current, quantityMode: 'tonnes' }))}
                >
                  Tonnes directly
                </button>
              </div>
              {draft.quantityMode === 'tonnes' ? (
                <div className="cx-fields">
                  <label className="cx-field">
                    <span>Copper, tonnes</span>
                    <input
                      inputMode="decimal"
                      min="0"
                      step="any"
                      value={draft.tonnes}
                      onChange={(event) => edit((current) => ({ ...current, tonnes: event.target.value }))}
                    />
                  </label>
                </div>
              ) : (
                <div className="cx-fields cx-fields--2">
                  <label className="cx-field">
                    <span>Dwellings</span>
                    <input
                      inputMode="decimal"
                      min="0"
                      step="1"
                      value={draft.dwellings}
                      onChange={(event) => edit((current) => ({ ...current, dwellings: event.target.value }))}
                    />
                  </label>
                  <label className="cx-field">
                    <span>Copper per dwelling, kg</span>
                    <input
                      inputMode="decimal"
                      min="0"
                      step="any"
                      value={draft.kgPerDwelling}
                      onChange={(event) => edit((current) => ({ ...current, kgPerDwelling: event.target.value }))}
                    />
                  </label>
                </div>
              )}
              <p className="cx-tonnes">
                <span>Copper in this comparison</span>
                <strong>{result.quantityReady ? tonnesLabel(result.totalTonnes) : '—'}</strong>
              </p>
            </section>

            <section className="cx-block">
              <h2>Financing rate</h2>
              <p className="cx-help">
                Optional. Simple interest on a buy only when that buy also has a
                month. Leave this blank and timing is not given a dollar value.
              </p>
              <div className="cx-fields">
                <label className="cx-field">
                  <span>Your rate, % per year</span>
                  <input
                    inputMode="decimal"
                    min="0"
                    step="any"
                    value={draft.annualFinanceRatePercent}
                    onChange={(event) => edit((current) => ({
                      ...current,
                      annualFinanceRatePercent: event.target.value,
                    }))}
                  />
                </label>
              </div>
            </section>

            <section className="cx-block">
              <h2>Purchase plans</h2>
              <p className="cx-help">
                Two plans, each made of buys you define. A share is the percent of
                the quantity above. A blank price or a blank month is left blank.
              </p>
              <div className="cx-plans">
                {draft.plans.map((plan, planIndex) => {
                  const priced = result.plans[planIndex]
                  const others = plan.tranches
                    .slice(0, -1)
                    .reduce((sum, row) => sum + (parseNumber(row.sharePercent) || 0), 0)
                  const canBalance = priced.coverage !== 'balanced' && others <= 100
                  return (
                    <fieldset className="cx-plan" key={plan.id} aria-label={`Plan ${planIndex + 1}`}>
                      <div className="cx-plan-head">
                        <h3>Plan {planIndex + 1}</h3>
                        <span className="cx-cover" data-state={priced.coverage}>
                          {coverageCopy(priced)}
                        </span>
                      </div>
                      <label className="cx-field">
                        <span>Name</span>
                        <input
                          className="cx-plan-name"
                          value={plan.name}
                          maxLength={48}
                          onChange={(event) => updatePlan(planIndex, (current) => ({
                            ...current,
                            name: event.target.value,
                          }))}
                        />
                      </label>
                      <div className="cx-buys">
                        {plan.tranches.map((row, trancheIndex) => (
                          <div className="cx-buy" key={row.id}>
                            <label className="cx-field">
                              <span>Buy</span>
                              <input
                                value={row.label}
                                maxLength={40}
                                aria-label={`Buy name ${trancheIndex + 1} on plan ${planIndex + 1}`}
                                onChange={(event) => updateTranche(planIndex, trancheIndex, { label: event.target.value })}
                              />
                            </label>
                            <label className="cx-field">
                              <span>Share %</span>
                              <input
                                inputMode="decimal"
                                min="0"
                                step="any"
                                value={row.sharePercent}
                                aria-label={`Share percent for ${row.label || `buy ${trancheIndex + 1}`}`}
                                onChange={(event) => updateTranche(planIndex, trancheIndex, { sharePercent: event.target.value })}
                              />
                            </label>
                            <label className="cx-field">
                              <span>Price, AUD/t</span>
                              <input
                                inputMode="decimal"
                                min="0"
                                step="any"
                                value={row.priceAudPerTonne}
                                aria-label={`Assumed price AUD per tonne for ${row.label || `buy ${trancheIndex + 1}`}`}
                                onChange={(event) => updateTranche(planIndex, trancheIndex, { priceAudPerTonne: event.target.value })}
                              />
                            </label>
                            <label className="cx-field">
                              <span>Month</span>
                              <input
                                inputMode="decimal"
                                min="0"
                                step="any"
                                placeholder="Blank"
                                value={row.monthsFromStart}
                                aria-label={`Months from your start for ${row.label || `buy ${trancheIndex + 1}`}`}
                                onChange={(event) => updateTranche(planIndex, trancheIndex, { monthsFromStart: event.target.value })}
                              />
                            </label>
                            <button
                              type="button"
                              className="cx-remove"
                              disabled={plan.tranches.length === 1}
                              onClick={() => updatePlan(planIndex, (current) => ({
                                ...current,
                                tranches: current.tranches.filter((_, i) => i !== trancheIndex),
                              }))}
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                      {priced.coverage === 'short' && (
                        <p className="cx-warning">
                          {tonnesLabel(priced.uncoveredTonnes)} has no buy in this plan.
                          That copper is excluded from the total. It is not priced for you.
                        </p>
                      )}
                      {priced.coverage === 'over' && (
                        <p className="cx-warning">
                          These shares add up to more than the quantity above, so the
                          totals are not compared.
                        </p>
                      )}
                      {priced.hasIssues && (
                        <p className="cx-warning">
                          A buy is missing a price, or has a negative share or month.
                          Fix it to include that buy. Nothing will be assumed.
                        </p>
                      )}
                      <div className="cx-plan-actions">
                        <button
                          type="button"
                          className="cx-add"
                          disabled={plan.tranches.length >= 4}
                          onClick={() => updatePlan(planIndex, (current) => ({
                            ...current,
                            tranches: [...current.tranches, {
                              id: nextId('buy'),
                              label: '',
                              sharePercent: '',
                              priceAudPerTonne: '',
                              monthsFromStart: '',
                            }],
                          }))}
                        >
                          Add a buy
                        </button>
                        {canBalance && (
                          <button type="button" className="cx-text-btn" onClick={() => balanceLast(planIndex)}>
                            Put the remainder on the last buy
                          </button>
                        )}
                      </div>
                    </fieldset>
                  )
                })}
              </div>
            </section>

            <div className="cx-form-actions">
              <button type="button" className="cx-text-btn" onClick={clearFigures}>
                Clear figures
              </button>
              <button type="button" className="cx-text-btn" onClick={restoreExample}>
                Restore example
              </button>
            </div>
          </form>

          <aside className="cx-results" aria-live="polite">
            <h2>Cost difference</h2>
            {result.comparable ? (
              <>
                <p className="cx-diff">{signedMoney(result.totalDifference)}</p>
                <p className="cx-diff-sub">{describeDifference(result)}</p>
                {result.perDwellingDifference != null && (
                  <p className="cx-status">
                    {signedMoney(result.perDwellingDifference)} per dwelling, ex GST.
                    The sign is plan 2 minus plan 1.
                  </p>
                )}
                <div className="cx-bars" aria-hidden="true">
                  {result.plans.map((plan) => (
                    <div className="cx-bar-row" key={plan.id}>
                      <span>{plan.name}</span>
                      <div className="cx-bar-track">
                        <div
                          className="cx-bar-fill"
                          style={{ width: `${Math.min(100, (plan.totalCost / maxTotal) * 100)}%` }}
                        />
                      </div>
                      <span>{money(plan.totalCost)}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="cx-diff">—</p>
                <p className="cx-diff-sub">{describeDifference(result)}</p>
              </>
            )}

            <div className="cx-scroll">
              <table className="cx-table">
                <caption className="cx-help">
                  Plan 2 minus plan 1. Financing stays at zero until you enter a rate and a month.
                </caption>
                <thead>
                  <tr>
                    <th scope="col"> </th>
                    <th scope="col">{first.name}</th>
                    <th scope="col">{second.name}</th>
                    <th scope="col">Difference</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Copper</th>
                    <td>{money(first.copperCost)}</td>
                    <td>{money(second.copperCost)}</td>
                    <td>{result.comparable ? signedMoney(result.copperDifference) : '—'}</td>
                  </tr>
                  <tr>
                    <th scope="row">Financing</th>
                    <td>{money(first.financeCost)}</td>
                    <td>{money(second.financeCost)}</td>
                    <td>{result.comparable ? signedMoney(result.financeDifference) : '—'}</td>
                  </tr>
                  <tr>
                    <th scope="row">Total</th>
                    <td>{money(first.totalCost)}</td>
                    <td>{money(second.totalCost)}</td>
                    <td>{result.comparable ? signedMoney(result.totalDifference) : '—'}</td>
                  </tr>
                  <tr>
                    <th scope="row">Copper AUD/t</th>
                    <td>{first.weightedAveragePrice == null ? '—' : money(first.weightedAveragePrice)}</td>
                    <td>{second.weightedAveragePrice == null ? '—' : money(second.weightedAveragePrice)}</td>
                    <td>
                      {result.comparable && first.weightedAveragePrice != null && second.weightedAveragePrice != null
                        ? signedMoney(second.weightedAveragePrice - first.weightedAveragePrice)
                        : '—'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {result.plans.map((plan) => (
              <div className="cx-detail" key={plan.id}>
                <h3>{plan.name}</h3>
                <ul>
                  {plan.tranches.map((row) => (
                    <li key={row.id}>
                      <span>
                        {row.label || 'Buy'} · {row.shareProvided ? `${row.sharePercent}%` : 'share missing'}
                        {' · '}
                        {row.priceProvided ? `${money(row.priceAudPerTonne)}/t` : 'price missing'}
                        {' · '}
                        {row.monthsProvided ? `month ${row.monthsFromStart}` : 'month not entered'}
                        {row.financeApplied ? '' : row.monthsProvided ? '' : ' · financing not applied'}
                      </span>
                      <strong>{row.priceProvided ? money(row.totalCost) : '—'}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="cx-copy">
              <button type="button" className="cx-text-btn" onClick={copySummary}>
                {copied ? 'Summary copied' : 'Copy summary'}
              </button>
            </div>
          </aside>
        </div>

        <p className="cx-formula">
          Copper cost = your tonnes × your AUD price. Financing = that copper cost × your
          annual rate × your months ÷ 12, simple interest, and only on a buy where both
          were entered. Figures are ex GST. This is not a wholesaler quote, not an LME
          print, and not advice. The signed-in <Link to="/forecaster">Forecaster</Link> is
          a separate scenario tool.
        </p>
      </div>
    </div>
  )
}
