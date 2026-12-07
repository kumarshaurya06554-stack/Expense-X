import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            background: 'var(--bg-app)',
          }}
        >
          <div className="card" style={{ maxWidth: 440, width: '100%', textAlign: 'center', padding: 32 }}>
            <h2 className="card-title" style={{ marginBottom: 8 }}>
              Something went wrong
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 18 }}>
              {this.state.message}
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              Reload ExpenseX
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
