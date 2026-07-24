import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import './index.css'
import './styles/shared.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <ErrorBoundary>
      <AuthProvider>
        <App />
        </AuthProvider>
    </ErrorBoundary>
    </HashRouter>
  </StrictMode>,
)
