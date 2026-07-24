import { useState } from 'react'
import { Routes, Route, Outlet } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import AppSidebar from './components/AppSidebar'
import AppTopBar from './components/AppTopBar'
import LandingPage from './pages/LandingPage'
import DashboardBasic from './pages/DashboardBasic'
import DashboardPro from './pages/DashboardPro'
import DashboardEnterprise from './pages/DashboardEnterprise'
import DashboardStaff from './pages/DashboardStaff'
import Forecaster from './pages/Forecaster'
import Pricing from './pages/Pricing'
import Login from './pages/Login'
import Register from './pages/Register'
import Inventory from './pages/Inventory'
import DocsLmeForwardCurve from './pages/DocsLmeForwardCurve'
import NotFound from './pages/NotFound'
import { useAuth } from './context/AuthContext'
import './App.css'

function DashboardRouter() {
  const { user } = useAuth()
  const plan = user?.plan || 'basic'

  switch (plan) {
    case 'staff':
      return <DashboardStaff />
    case 'enterprise':
      return <DashboardEnterprise />
    case 'professional':
      return <DashboardPro />
    default:
      return <DashboardBasic />
  }
}

function ProtectedRoute({ children, minPlan }) {
  const { user, isAuthenticated } = useAuth()
  if (!isAuthenticated) {
    return <Login />
  }
  const tiers = { basic: 0, starter: 0, professional: 1, enterprise: 2, staff: 99 }
  if ((tiers[user?.plan] ?? 0) < (tiers[minPlan] ?? 0)) {
    return (
      <div className="upgrade-wall">
        <h2>Upgrade required</h2>
        <p>This feature is available on the {minPlan} tier and above.</p>
        <a href="#/pricing" className="navbar-cta">View Plans</a>
      </div>
    )
  }
  return children
}

function MarketingLayout() {
  return (
    <div className="app-shell app-shell--marketing">
      <Navbar variant="dark" />
      <main className="app-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const closeSidebar = () => setSidebarOpen(false)

  return (
    <div className="app-shell app-shell--workspace">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'visible' : ''}`}
        onClick={closeSidebar}
        aria-hidden="true"
      />
      <AppSidebar open={sidebarOpen} onNavigate={closeSidebar} />
      <div className="app-frame">
        <AppTopBar onMenuToggle={() => setSidebarOpen((v) => !v)} />
        <main className="app-main app-main--workspace">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route element={<MarketingLayout />}>
        <Route index element={<LandingPage />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
      </Route>
      <Route element={<AppLayout />}>
        <Route path="dashboard" element={<DashboardRouter />} />
        <Route
          path="forecaster"
          element={
            <ProtectedRoute minPlan="professional">
              <Forecaster />
            </ProtectedRoute>
          }
        />
        <Route
          path="inventory"
          element={
            <ProtectedRoute minPlan="professional">
              <Inventory />
            </ProtectedRoute>
          }
        />
        <Route
          path="docs/lme-forward-curve"
          element={
            <ProtectedRoute minPlan="professional">
              <DocsLmeForwardCurve />
            </ProtectedRoute>
          }
        />
        <Route path="pricing" element={<Pricing />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App
