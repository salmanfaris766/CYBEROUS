import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('CYBEROUS Application Crash Caught:', error, errorInfo);
  }

  handleReload = () => {
    localStorage.clear();
    window.location.href = '/login';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          id="error-boundary-screen"
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            backgroundColor: '#3d1620',
            color: '#FFFFFF',
            fontFamily: 'Inter, sans-serif',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              maxWidth: '480px',
              padding: '36px',
              borderRadius: '24px',
              background: 'rgba(68, 22, 33, 0.9)',
              border: '1px solid rgba(252, 143, 143, 0.3)',
              boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
            }}
          >
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🛡️</div>
            <h2
              style={{
                fontFamily: 'Space Grotesk, sans-serif',
                fontSize: '22px',
                fontWeight: 700,
                marginBottom: '10px',
                color: '#FC8F8F',
              }}
            >
              Session State Recovered
            </h2>
            <p style={{ fontSize: '13.5px', color: '#DFD9D8', marginBottom: '24px', lineHeight: '1.5' }}>
              The application encountered a transient interface exception. Click below to reset state and return to the secure sign-in portal.
            </p>
            <button
              onClick={this.handleReload}
              style={{
                padding: '12px 28px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #FC8F8F 0%, #B44446 100%)',
                color: '#FFFFFF',
                border: 'none',
                fontFamily: 'Space Grotesk, sans-serif',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
              }}
            >
              Reset &amp; Enter SecureBank
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
