/**
 * ErrorBoundary.jsx
 * Catches unhandled React errors and shows a recovery UI instead of a white screen.
 */
import { Component } from 'react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null, info: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary] Unhandled error:', error, info?.componentStack);
  }

  handleReload() {
    window.location.reload();
  }

  handleReset() {
    this.setState({ error: null, info: null });
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F5F7FA',
          padding: '2rem',
          fontFamily: "'Segoe UI', sans-serif",
        }}>
          <div style={{
            background: '#fff',
            borderRadius: 12,
            boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
            padding: '2.5rem 3rem',
            maxWidth: 480,
            textAlign: 'center',
          }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '1rem' }}>
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/>
              <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            <h2 style={{ color: '#0F3D5E', marginBottom: '0.5rem', fontSize: '1.2rem' }}>
              Произошла непредвиденная ошибка
            </h2>
            <p style={{ color: '#64748b', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
              {this.state.error?.message || 'Неизвестная ошибка'}
            </p>
            <p style={{ color: '#94a3b8', marginBottom: '1.5rem', fontSize: '0.8rem' }}>
              Данные пациентов сохранены в базе данных и не затронуты.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button
                onClick={() => this.handleReset()}
                style={{
                  padding: '0.6rem 1.4rem',
                  borderRadius: 8,
                  border: '1.5px solid #d1dde8',
                  background: '#fff',
                  color: '#334155',
                  cursor: 'pointer',
                  fontSize: '0.88rem',
                  fontFamily: 'inherit',
                }}
              >
                Попробовать снова
              </button>
              <button
                onClick={() => this.handleReload()}
                style={{
                  padding: '0.6rem 1.4rem',
                  borderRadius: 8,
                  border: 'none',
                  background: '#1FB6B2',
                  color: '#fff',
                  cursor: 'pointer',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  fontFamily: 'inherit',
                }}
              >
                Перезагрузить страницу
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
