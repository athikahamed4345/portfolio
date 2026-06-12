import { Component } from 'react'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="page fade-in">
          <div className="card" style={{ marginTop: 40, marginLeft: 'auto', marginRight: 'auto', maxWidth: 600 }}>
            <div className="card-pad col g16" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
              <div className="t-h2">Something went wrong</div>
              <div className="t-body muted" style={{ marginTop: 8 }}>
                {this.state.error?.message || 'An unexpected error occurred'}
              </div>
              <div style={{ marginTop: 16, padding: 12, background: 'var(--surface-3)', borderRadius: 'var(--r)', textAlign: 'left', maxHeight: 200, overflowY: 'auto', fontSize: 11 }}>
                <code className="mono" style={{ whiteSpace: 'pre-wrap' }}>
                  {this.state.error?.stack || this.state.error?.toString()}
                </code>
              </div>
              <button
                className="btn btn-pri"
                style={{ marginTop: 16 }}
                onClick={() => window.location.reload()}
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
