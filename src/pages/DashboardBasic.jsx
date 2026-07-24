import { useState } from 'react'
import { Link } from 'react-router-dom'
import { TrendingUp, Zap, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function DashboardBasic() {
  const { user } = useAuth()
  const [apartments, setApartments] = useState(40)
  const [copperPerUnit, setCopperPerUnit] = useState(150)
  const tonnes = ((apartments * copperPerUnit) / 1000).toFixed(1)

  return (
    <div className="page animate-fade-in" style={{ padding: 'var(--page-pad)' }}>
      <div className="page-header">
        <p className="eyebrow">Basic Dashboard</p>
        <h1 className="page-title">Welcome, {user?.name || 'Developer'}</h1>
        <p className="page-subtitle">
          Free tier access — track the market and estimate your copper exposure.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginTop: '24px' }}>
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <TrendingUp size={20} color="var(--accent)" />
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600 }}>Market Overview</h3>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--copper, #c45e1c)', marginBottom: '4px' }}>
            $13,542<span style={{ fontSize: '1rem', fontWeight: 400 }}>/T</span>
          </div>
          <div style={{ color: 'var(--success)', fontSize: '0.875rem', fontWeight: 500, marginBottom: '12px' }}>
            +4.2% this week
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', margin: 0 }}>
            LME Copper spot price (AUD). Live feed available on Professional plan.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Zap size={20} color="var(--accent)" />
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600 }}>Quick Calculator</h3>
          </div>
          <label style={{ display: 'block', fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
            Apartments
          </label>
          <input
            type="number"
            className="form-input"
            value={apartments}
            min={5}
            max={500}
            onChange={(e) => setApartments(Number(e.target.value))}
            style={{ marginBottom: '12px', width: '100%' }}
          />
          <label style={{ display: 'block', fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
            Copper per unit (kg)
          </label>
          <input
            type="number"
            className="form-input"
            value={copperPerUnit}
            min={50}
            max={300}
            step={10}
            onChange={(e) => setCopperPerUnit(Number(e.target.value))}
            style={{ marginBottom: '12px', width: '100%' }}
          />
          <div style={{
            background: 'var(--accent-muted)',
            borderLeft: '3px solid var(--accent)',
            padding: '12px',
            borderRadius: '0 6px 6px 0',
          }}>
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Estimated tonnage: </span>
            <strong style={{ color: 'var(--accent)' }}>{tonnes} T</strong>
          </div>
        </div>

        <div className="glass-card" style={{
          padding: '24px',
          background: 'linear-gradient(135deg, var(--accent-muted), var(--bg))',
          border: '1px solid var(--accent)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}>
          <div>
            <span style={{
              fontSize: '0.625rem',
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'var(--bg)',
              background: 'var(--accent)',
              padding: '2px 8px',
              borderRadius: '4px',
              display: 'inline-block',
              marginBottom: '12px',
            }}>
              PRO
            </span>
            <h3 style={{ margin: '0 0 8px', fontSize: '1rem', fontWeight: 600 }}>Upgrade to Professional</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '0 0 16px' }}>
              Unlock the full hedging forecaster, live LME warehouse inventory pulse, calendar spread monitors, and project portfolio management.
            </p>
          </div>
          <Link to="/pricing" className="navbar-cta" style={{ display: 'inline-flex', width: 'fit-content', textDecoration: 'none' }}>
            <ArrowRight size={14} style={{ marginRight: '6px' }} />
            View plans
          </Link>
        </div>
      </div>

      <div style={{ marginTop: '32px' }}>
        <div className="glass-card" style={{ padding: '24px' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: '1rem', fontWeight: 600 }}>Recent market summary</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            {[
              { label: 'LME Copper (AUD)', value: '$13,542/T', trend: '+4.2%', up: true },
              { label: 'AUD/USD', value: '0.6482', trend: '-0.3%', up: false },
              { label: 'Brisbane Construction Index', value: '112.4', trend: '+1.8%', up: true },
            ].map((item) => (
              <div key={item.label}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>{item.label}</div>
                <div style={{ fontSize: '1.125rem', fontWeight: 600 }}>{item.value}</div>
                <div style={{ fontSize: '0.8125rem', color: item.up ? 'var(--success)' : 'var(--danger)' }}>
                  {item.trend} {item.up ? '\u2191' : '\u2193'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ marginTop: '32px', background: 'var(--accent-muted)', borderLeft: '4px solid var(--accent)', padding: '24px', borderRadius: '0 8px 8px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.125rem' }}>Ready to hedge with confidence?</h3>
            <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.875rem' }}>
              Upgrade to Professional for $490/mo and access the full forecaster engine, live inventory monitor, and portfolio lock tracking.
            </p>
          </div>
          <Link to="/pricing" className="navbar-cta" style={{ textDecoration: 'none', whiteSpace: 'nowrap' }}>
            Go Pro <ArrowRight size={14} style={{ marginLeft: '4px' }} />
          </Link>
        </div>
      </div>
    </div>
  )
}
