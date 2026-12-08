import { NavLink, Link } from 'react-router-dom'
import {
  LayoutGrid,
  LineChart,
  CircleDollarSign,
  ArrowUpRight,
  Hexagon,
  Package,
  BookOpen,
  Calculator,
  LogIn,
  LogOut,
  Shield,
  Globe,
  ShieldAlert,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import './AppSidebar.css'

function NavItems({ tier, onNavigate }) {
  const items = [
    { to: '/estimator', label: 'Cost estimator', icon: Calculator },
    { to: '/dashboard', label: 'Portfolio', icon: LayoutGrid },
  ]

  if (tier >= 1) {
    items.push(
      { to: '/forecaster', label: 'Forecaster', icon: LineChart },
      { to: '/inventory', label: 'Inventory', icon: Package },
      { to: '/docs/lme-forward-curve', label: 'LME Docs', icon: BookOpen },
    )
  }

  if (tier >= 2) {
    items.push({ to: '/pricing', label: 'Enterprise', icon: Globe })
  }

  if (tier >= 99) {
    items.push({ to: '/pricing', label: 'Staff Tools', icon: ShieldAlert })
  }

  items.push({ to: '/pricing', label: 'Pricing', icon: CircleDollarSign })

  return (
    <nav className="sidebar-nav" aria-label="Workspace">
      <span className="sidebar-section-label">
        {tier >= 99 ? 'Staff Workspace' : tier >= 2 ? 'Enterprise' : tier >= 1 ? 'Professional' : 'Basic'}
      </span>
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to + label}
          to={to}
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onNavigate}
        >
          <Icon size={16} strokeWidth={1.5} />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'CR'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

const TIER_BADGES = {
  basic: { label: 'Basic', color: '#6e6e6e' },
  starter: { label: 'Starter', color: '#6e6e6e' },
  professional: { label: 'Pro', color: 'var(--accent)' },
  enterprise: { label: 'Enterprise', color: '#1a7f4b' },
  staff: { label: 'Staff', color: 'var(--danger)' },
}

export default function AppSidebar({ open = false, onNavigate }) {
  const { user, isAuthenticated, logout } = useAuth()
  const tier = user?.plan || 'basic'
  const tierLevels = { basic: 0, starter: 0, professional: 1, enterprise: 2, staff: 99 }
  const tierNum = tierLevels[tier] ?? 0
  const badge = TIER_BADGES[tier] || TIER_BADGES.basic

  return (
    <aside className={`app-sidebar ${open ? 'open' : ''}`}>
      <div className="sidebar-header">
        <Link to="/" className="sidebar-brand" onClick={onNavigate}>
          <Hexagon size={16} strokeWidth={1.5} />
          <span>Crucible</span>
        </Link>
        <span className="sidebar-workspace">Brisbane Ops</span>
      </div>

      <NavItems tier={tierNum} onNavigate={onNavigate} />

      <div className="sidebar-footer">
        <Link to="/" className="sidebar-link sidebar-link--muted" onClick={onNavigate}>
          <ArrowUpRight size={16} strokeWidth={1.5} />
          crucible.dev
        </Link>
        {isAuthenticated ? (
          <>
            <div className="sidebar-user">
              <span className="sidebar-avatar">{initials(user?.name)}</span>
              <div>
                <span className="sidebar-user-name">{user?.name}</span>
                <span
                  className="sidebar-user-role"
                  style={{ color: badge.color }}
                >
                  <span
                    className="sidebar-tier-dot"
                    style={{
                      display: 'inline-block',
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      backgroundColor: badge.color,
                      marginRight: 4,
                    }}
                  />
                  {badge.label} plan
                </span>
              </div>
            </div>
            <button
              type="button"
              className="sidebar-link sidebar-link--muted as-button"
              onClick={() => {
                logout()
                onNavigate?.()
              }}
            >
              <LogOut size={16} strokeWidth={1.5} />
              Sign out
            </button>
          </>
        ) : (
          <Link to="/login" className="sidebar-link" onClick={onNavigate}>
            <LogIn size={16} strokeWidth={1.5} />
            Log in / Register
          </Link>
        )}
      </div>
    </aside>
  )
}
