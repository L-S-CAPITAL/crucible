import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Wifi, WifiOff, RefreshCw } from 'lucide-react'
import MetricCard from '../components/MetricCard'
import ProjectCard from '../components/ProjectCard'
import { useAuth } from '../context/AuthContext'
import { useLMELive } from '../hooks/useLME'
import {
  loadProjects,
  saveProjects,
  getPortfolioKPIs,
  enrichProject,
  ACTIVITY_FEED,
  MOCK_COPPER_PRICE,
  MOCK_COPPER_CHANGE,
} from '../utils/sampleData'
import { savePortfolio, fetchPortfolio } from '../utils/api'
import { formatAUD, formatPercent } from '../utils/formatters'
import './DashboardPro.css'

export default function DashboardPro() {
  const { user } = useAuth()
  const [projects, setProjects] = useState(() => loadProjects())
  const [showForm, setShowForm] = useState(false)
  const [newProject, setNewProject] = useState({
    name: '',
    suburb: '',
    apartments: 40,
    supplier: 'Lawrence & Hanson',
  })

  // ─── Live LME feed ────────────────────────────
  const { latest: lmeLatest, daily: lmeDaily, loading: lmeLoading, usingFallback, refresh: refreshLME } = useLMELive(true)

  const copperPrice = lmeLatest?.cash_settlement || MOCK_COPPER_PRICE
  const copperChange = lmeDaily && lmeDaily.length >= 2
    ? ((lmeDaily[0].cash_settlement - lmeDaily[6]?.cash_settlement) / (lmeDaily[6]?.cash_settlement || 1) * 100).toFixed(1)
    : MOCK_COPPER_CHANGE

  // ─── Server sync ──────────────────────────────
  useEffect(() => {
    if (!user?.id) return
    fetchPortfolio(user.id)
      .then((data) => {
        if (data.projects?.length) {
          setProjects(data.projects.map(enrichProject))
          saveProjects(data.projects)
        }
      })
      .catch(() => { /* use localStorage */ })
  }, [user?.id])

  const persistProjects = (next) => {
    setProjects(next)
    saveProjects(next)
    if (user?.id) {
      savePortfolio(user.id, { projects: next }).catch(() => {})
    }
  }

  const kpis = getPortfolioKPIs(projects)

  const handleCreate = (e) => {
    e.preventDefault()
    if (!newProject.name.trim()) return

    const project = enrichProject({
      id: `custom-${Date.now()}`,
      name: newProject.name,
      suburb: newProject.suburb || 'Brisbane',
      status: 'draft',
      apartments: newProject.apartments,
      copperSource: 'apartments',
      copperPerApartment: 150,
      lockedPrice: copperPrice,
      currentMarketPrice: copperPrice,
      lockDate: null,
      fitOutMonth: 9,
      supplier: newProject.supplier,
    })

    const updated = [...projects, project]
    persistProjects(updated)
    setNewProject({ name: '', suburb: '', apartments: 40, supplier: 'Lawrence & Hanson' })
    setShowForm(false)
  }

  return (
    <div className="page dashboard-page animate-fade-in">
      <div className="page-header">
        <div>
          <p className="eyebrow">Portfolio</p>
          <h1 className="page-title">Your copper locks</h1>
          <p className="page-subtitle">Track hedged positions, savings, and market exposure across Brisbane developments.</p>
        </div>
        <button type="button" className="navbar-cta dashboard-new-btn" onClick={() => setShowForm(!showForm)}>
          <Plus size={16} />
          New Project
        </button>
      </div>

      <div className="metrics-row dashboard-kpis">
        <MetricCard label="Total Projects" value={kpis.totalProjects} subtext={`${kpis.activeLocks} active locks`} />
        <MetricCard label="Copper Locked" value={`${kpis.totalTonnes.toFixed(1)}T`} subtext="Across portfolio" variant="roi" />
        <MetricCard label="Aggregate Savings" value={formatAUD(kpis.aggregateSavings)} subtext="Mark-to-market" variant="savings" />
        <MetricCard label="Avg Hedge ROI" value={formatPercent(kpis.avgRoi)} subtext="At 2x scenario" variant="time" />
      </div>

      {showForm && (
        <form className="new-project-form glass-card" onSubmit={handleCreate}>
          <h3>Create New Project</h3>
          <div className="form-row">
            <input
              className="form-input"
              placeholder="Project name"
              value={newProject.name}
              onChange={(e) => setNewProject((p) => ({ ...p, name: e.target.value }))}
              required
            />
            <input
              className="form-input"
              placeholder="Suburb"
              value={newProject.suburb}
              onChange={(e) => setNewProject((p) => ({ ...p, suburb: e.target.value }))}
            />
            <input
              className="form-input"
              type="number"
              placeholder="Apartments"
              min={5}
              value={newProject.apartments}
              onChange={(e) => setNewProject((p) => ({ ...p, apartments: Number(e.target.value) }))}
            />
            <button type="submit" className="navbar-cta">Save Draft</button>
          </div>
        </form>
      )}

      <div className="dashboard-layout">
        <div className="projects-grid">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>

        <aside className="dashboard-sidebar">
          {/* ─── Live LME Market Pulse ─────────────── */}
          <div className="market-pulse glass-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <h3 style={{ margin: 0 }}>Market pulse</h3>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {lmeLoading ? (
                  <RefreshCw size={12} className="spin" style={{ color: 'var(--text-muted)' }} />
                ) : usingFallback ? (
                  <WifiOff size={12} style={{ color: 'var(--danger)' }} title="Using fallback data" />
                ) : (
                  <Wifi size={12} style={{ color: 'var(--success)' }} title="Live LME feed" />
                )}
              </span>
            </div>
            <div className="pulse-price">
              <span className="pulse-label">
                LME Copper Cash Settlement (USD)
                {lmeLatest?.date && (
                  <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', display: 'block' }}>
                    {lmeLatest.date}
                  </span>
                )}
              </span>
              <span className="pulse-value">${copperPrice.toLocaleString()}/T</span>
              <span className={`pulse-change ${copperChange >= 0 ? 'positive' : ''}`}>
                {copperChange >= 0 ? '+' : ''}{copperChange}% this week
              </span>
            </div>
            {lmeDaily && lmeDaily.length > 0 ? (
              <div className="sparkline">
                {lmeDaily.slice(0, 30).reverse().map((d, i) => {
                  const max = Math.max(...lmeDaily.slice(0, 30).map((r) => r.cash_settlement))
                  const min = Math.min(...lmeDaily.slice(0, 30).map((r) => r.cash_settlement))
                  const pct = max === min ? 50 : ((d.cash_settlement - min) / (max - min)) * 90 + 10
                  return (
                    <div
                      key={i}
                      className="spark-bar"
                      style={{ height: `${pct}%` }}
                      title={`${d.date}: $${d.cash_settlement.toLocaleString()}`}
                    />
                  )
                })}
              </div>
            ) : (
              <div className="sparkline">
                {[40, 45, 42, 48, 52, 50, 55, 58, 54, 60, 62, 58, 65, 68, 64, 70, 72, 68, 75, 78, 74, 80, 82, 78, 85, 88, 84, 90, 92, 88].map((h, i) => (
                  <div key={i} className="spark-bar" style={{ height: `${h}%` }} />
                ))}
              </div>
            )}
            <p className="pulse-note">
              {lmeDaily?.length
                ? `Live feed: ${lmeDaily.length} days of LME copper data via Westmetall.`
                : 'Mock 30-day trend. Start the API server for live LME data.'}
              {lmeLatest?.stock_tonnes && (
                <span style={{ display: 'block', marginTop: '4px' }}>
                  LME Stocks: {lmeLatest.stock_tonnes.toLocaleString()} tonnes
                  {lmeLatest.stock_tonnes < 100000 && (
                    <span style={{ color: 'var(--danger)', fontWeight: 600 }}> — Below 100k threshold</span>
                  )}
                </span>
              )}
            </p>
            {usingFallback && (
              <button type="button" className="btn-secondary" onClick={refreshLME} style={{ marginTop: '8px', width: '100%' }}>
                <RefreshCw size={12} /> Retry LME feed
              </button>
            )}
          </div>

          <div className="activity-feed glass-card">
            <h3>Recent activity</h3>
            <ul>
              {ACTIVITY_FEED.map((item) => (
                <li key={item.id}>
                  <span className="activity-text">{item.text}</span>
                  <span className="activity-time">{item.time}</span>
                </li>
              ))}
            </ul>
          </div>

          <Link to="/forecaster" className="sidebar-cta glass-card">
            Run full scenario analysis
          </Link>
        </aside>
      </div>
    </div>
  )
}
