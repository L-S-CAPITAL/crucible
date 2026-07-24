import { Link } from 'react-router-dom'
import { Home, Activity } from 'lucide-react'
import './NotFound.css'

export default function NotFound() {
  return (
    <div className="not-found-page animate-fade-in">
      <p className="not-found-code">404</p>
      <h2>Page not found</h2>
      <p>The page you're looking for doesn't exist or has been moved.</p>
      <div className="not-found-links">
        <Link to="/" className="navbar-cta as-button"><Home size={14} /> Home</Link>
        <Link to="/dashboard" className="btn-secondary"><Activity size={14} /> Dashboard</Link>
      </div>
    </div>
  )
}
