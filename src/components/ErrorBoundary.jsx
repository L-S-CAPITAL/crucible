import './ErrorBoundary.css'
import { Component } from 'react'

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <div className="error-boundary-card">
            <h1>Something went wrong</h1>
            <p>
              An unexpected error occurred. Try refreshing the page, or navigate back to safety.
            </p>
            {this.state.error && (
              <pre className="error-detail">{this.state.error.message}</pre>
            )}
            <div className="error-actions">
              <button
                type="button"
                className="navbar-cta"
                onClick={() => {
                  this.setState({ hasError: false, error: null })
                  window.location.hash = '#/'
                  window.location.reload()
                }}
              >
                Go to Home
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  this.setState({ hasError: false, error: null })
                }}
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
