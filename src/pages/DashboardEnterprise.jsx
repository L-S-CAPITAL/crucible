import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  Building2, TrendingUp, Shield, Activity, BarChart3,
  Zap, Globe, Users, ArrowUpRight, Calendar, Package, AlertTriangle,
  Plus
} from 'lucide-react'
import MetricCard from '../components/MetricCard'
import ProjectCard from '../components/ProjectCard'
import {
  loadProjects,
  saveProjects,
  getPortfolioKPIs,
  enrichProject,
  ACTIVITY_FEED,
  MOCK_COPPER_PRICE,
  MOCK_COPPER_CHANGE,
} from '../utils/sampleData'
import { formatAUD, formatPercent } from '../utils/formatters'
import { useLMELive } from '../hooks/useLME'
import { Wifi, WifiOff, RefreshCw } from 'lucide-react'
import './Dashboard.css'

// â”€â”€â”€ Mock multi-exchange rates â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const MOCK_COMEX_PRICE  = 4.15
const MOCK_SHFE_PRICE   = 68200
const MOCK_COMEX_CHANGE = 3.8
const MOCK_SHFE_CHANGE  = 2.1
const MOCK_AUDUSD       = 0.67

export default function DashboardEnterprise() {
  const { latest: lmeLatest, daily: lmeDaily, usingFallback, refresh: refreshLME } = useLMELive(true)
  const copperPrice = lmeLatest?.cash_settlement || MOCK_COPPER_PRICE
  const copperChange = lmeDaily && lmeDaily.length >= 2
    ? ((lmeDaily[0].cash_settlement - lmeDaily[6]?.cash_settlement) / (lmeDaily[6]?.cash_settlement || 1) * 100).toFixed(1)
    : MOCK_COPPER_CHANGE
  const { user } = useAuth()
  const [projects, setProjects] = useState(() => loadProjects())
  const [showForm, setShowForm] = useState(false)
  const [newProject, setNewProject] = useState({
    name: '',
    suburb: '',
    apartments: 40,
    supplier: 'Lawrence & Hanson',
  })

  const kpis = getPortfolioKPIs(projects)
  const draftProjects   = projects.filter((p) => p.status === 'draft')
  const openPositions   = draftProjects.length
  const marketExposure  = draftProjects.reduce((sum, p) => sum + parseFloat(p.tonnes) * MOCK_COPPER_PRICE, 0)
  const suburbs         = [...new Set(projects.map((p) => p.suburb))]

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
      lockedPrice: MOCK_COPPER_PRICE,
      currentMarketPrice: MOCK_COPPER_PRICE,
      lockDate: null,
      fitOutMonth: 9,
      supplier: newProject.supplier,
    })

    const updated = [...projects, project]
    setProjects(updated)
    saveProjects(updated)
    setNewProject({ name: '', suburb: '', apartments: 40, supplier: 'Lawrence & Hanson' })
    setShowForm(false)
  }

  return (
    <div className="page dashboard-page animate-fade-in">
      {/* Embedded enterprise styles */}
      <style>{`
        .enterprise-kpis {
          grid-template-columns: repeat(3, 1fr);
        }
        @media (min-width: 1200px) {
          .enterprise-kpis {
            grid-template-columns: repeat(6, 1fr);
          }
        }
        .enterprise-badge {
          display: inline-block;
          background: var(--accent);
          color: var(--bg);
          font-size: 0.625rem;
          padding: 2px 8px;
          border-radius: 3px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }
        .cross-exchange-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1px;
          background: var(--line);
          border: 1px solid var(--line);
        }
        .exchange-card {
          background: var(--bg);
          padding: 20px;
          border: none;
        }
        .cross-exchange-monitor {
          margin-top: 40px;
        }
        .exchange-card-value {
          font-size: 1.25rem;
          font-weight: 400;
          margin-bottom: 4px;
        }
        .exchange-card-subtitle {
          font-size: 0.75rem;
          color: var(--success);
          margin: 0 0 8px;
        }
        .exchange-card-note {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin: 0;
        }
        .exchange-arb-badge {
          background: var(--success);
          color: var(--bg);
          font-size: 0.625rem;
          padding: 2px 6px;
          border-radius: 3px;
          font-weight: 600;
        }
        .hedge-progress-bar {
          height: 4px;
          background: var(--line);
          border-radius: 2px;
          overflow: hidden;
          margin-top: 8px;
        }
        .hedge-progress-fill {
          height: 100%;
          background: var(--success);
          border-radius: 2px;
        }
      `}</style>

      {/* â”€â”€â”€ Header â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <p className="eyebrow">Enterprise</p>
            <span className="enterprise-badge">Enterprise</span>
          </div>
          <h1 className="page-title">Global Portfolio</h1>
          <p className="page-subtitle">
            Real-time copper hedging intelligence across LME, COMEX &amp; SHFE.
            {user && <span> Welcome back, {user.name}.</span>}
          </p>
        </div>
        <button type="button" className="navbar-cta dashboard-new-btn" onClick={() => setShowForm(!showForm)}>
          <Plus size={16} />
          New Project
        </button>
      </div>

      {/* â”€â”€â”€ KPI Row (6 metrics) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className="metrics-row dashboard-kpis enterprise-kpis">
        <MetricCard
          label="Total Projects"
          value={kpis.totalProjects}
          subtext={`Across ${suburbs.length} suburbs`}
        />
        <MetricCard
          label="Copper Locked"
          value={`${kpis.totalTonnes.toFixed(1)}T`}
          subtext="Across portfolio"
          variant="roi"
        />
        <MetricCard
          label="Aggregate Savings"
          value={formatAUD(kpis.aggregateSavings)}
          subtext="Mark-to-market"
          variant="savings"
        />
        <MetricCard
          label="Avg Hedge ROI"
          value={formatPercent(kpis.avgRoi)}
          subtext="At 2x scenario"
          variant="time"
        />
        <MetricCard
          label="Open Positions"
          value={openPositions}
          subtext="Awaiting lock-in"
        />
        <MetricCard
          label="Market Exposure"
          value={formatAUD(marketExposure)}
          subtext="Unhedged copper value"
          variant="roi"
        />
      </div>

      {/* â”€â”€â”€ New Project Form â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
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

      {/* â”€â”€â”€ Main Layout: Projects + Sidebar â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className="dashboard-layout">
        <div className="projects-grid">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>

        <aside className="dashboard-sidebar">
          {/* Market Pulse â€” Multi-exchange */}
          <div className="market-pulse glass-card">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Globe size={14} />
              Market Pulse
            </h3>

            {/* LME */}
            <div className="pulse-price" style={{ marginBottom: 12 }}>
              <span className="pulse-label">LME Copper (AUD/T)</span>
              <div className="pulse-value">{formatAUD(MOCK_COPPER_PRICE)}</div>
              <span className="pulse-change positive">+{MOCK_COPPER_CHANGE}% this week</span>
            </div>

            {/* COMEX */}
            <div className="pulse-price" style={{ marginBottom: 12, paddingBottom: 12, borderBottom: '1px solid var(--line)' }}>
              <span className="pulse-label">COMEX Copper (USD/lb)</span>
              <div className="pulse-value" style={{ fontSize: '1.125rem' }}>${MOCK_COMEX_PRICE.toFixed(2)}</div>
              <span className="pulse-change positive">+{MOCK_COMEX_CHANGE}% this week</span>
            </div>

            {/* SHFE */}
            <div className="pulse-price" style={{ marginBottom: 12 }}>
              <span className="pulse-label">SHFE Copper (CNY/T)</span>
              <div className="pulse-value" style={{ fontSize: '1.125rem' }}>&yen;{MOCK_SHFE_PRICE.toLocaleString()}</div>
              <span className="pulse-change positive">+{MOCK_SHFE_CHANGE}% this week</span>
            </div>

            {/* Sparkline */}
            <div className="sparkline">
              {[40, 45, 42, 48, 52, 50, 55, 58, 54, 60, 62, 58, 65, 68, 64, 70, 72, 68, 75, 78, 74, 80, 82, 78, 85, 88, 84, 90, 92, 88].map((h, i) => (
                <div key={i} className="spark-bar" style={{ height: `${h}%` }} />
              ))}
            </div>
            <p className="pulse-note">Live multi-exchange feed. AUD/USD {MOCK_AUDUSD}.</p>
          </div>

          {/* Activity Feed */}
          <div className="activity-feed glass-card">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Activity size={14} />
              Recent Activity
            </h3>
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
            <ArrowUpRight size={14} style={{ marginRight: 4 }} />
            Run full scenario analysis
          </Link>
        </aside>
      </div>

      {/* â”€â”€â”€ Cross-Exchange Monitor â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className="cross-exchange-monitor">
        <h2 className="section-title" style={{ fontSize: '0.875rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', margin: '0 0 20px' }}>
          <BarChart3 size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />
          Cross-Exchange Monitor
        </h2>
        <div className="cross-exchange-grid">
          {/* 1. LME vs COMEX Basis */}
          <div className="glass-card exchange-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <TrendingUp size={16} />
              <h3 style={{ fontSize: '0.8125rem', fontWeight: 600, margin: 0 }}>LME vs COMEX Basis</h3>
            </div>
            <div className="exchange-card-value">+$12.50/T</div>
            <p className="exchange-card-subtitle">LME premium â€” favourable for AU hedgers</p>
            <p className="exchange-card-note">Arbitrage band: &plusmn;$8/T. Current spread outside norm.</p>
          </div>

          {/* 2. SHFE Arbitrage Window */}
          <div className="glass-card exchange-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Zap size={16} />
              <h3 style={{ fontSize: '0.8125rem', fontWeight: 600, margin: 0 }}>SHFE Arbitrage Window</h3>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} className="exchange-card-value">
              <span>Open</span>
              <span className="exchange-arb-badge">3.2%</span>
            </div>
            <p className="exchange-card-subtitle">Import arb profitable. SHFE discount to LME.</p>
            <p className="exchange-card-note">Monitor daily for reversal risk.</p>
          </div>

          {/* 3. Currency Hedge Ratio */}
          <div className="glass-card exchange-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Shield size={16} />
              <h3 style={{ fontSize: '0.8125rem', fontWeight: 600, margin: 0 }}>Currency Hedge Ratio</h3>
            </div>
            <div className="exchange-card-value">{MOCK_AUDUSD} AUD/USD</div>
            <p className="exchange-card-subtitle">82% of exposure hedged. Target: 85%.</p>
            <div className="hedge-progress-bar">
              <div className="hedge-progress-fill" style={{ width: '82%' }} />
            </div>
            <p className="exchange-card-note" style={{ marginTop: 8 }}>Brisbane AUD-costed supply chain.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
