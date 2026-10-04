import { Link } from 'react-router-dom';
import { AlertTriangle, Home, Radio } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div style={{
      flex: 1,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 24px',
      textAlign: 'center',
    }}>
      <div className="glass-card animate-fade-in-up" style={{
        maxWidth: 480,
        width: '100%',
        padding: '48px 32px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 20,
      }}>
        <div style={{
          width: 72,
          height: 72,
          borderRadius: 20,
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 30px rgba(239, 68, 68, 0.2)',
        }}>
          <AlertTriangle size={36} color="#ef4444" />
        </div>

        <div>
          <span style={{
            fontSize: '0.8rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.15em',
            color: '#ef4444',
            background: 'rgba(239, 68, 68, 0.15)',
            padding: '4px 12px',
            borderRadius: 999,
          }}>
            404 Error
          </span>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: 12, marginBottom: 8 }}>
            Signal Lost in Sector
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.95rem', lineHeight: 1.6 }}>
            The emergency dispatch coordinates you requested do not exist or have been relocated.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 12, width: '100%', marginTop: 8 }}>
          <Link to="/" className="btn btn-secondary" style={{ flex: 1, padding: '12px' }}>
            <Home size={16} /> Home
          </Link>
          <Link to="/report" className="btn btn-primary" style={{ flex: 1, padding: '12px' }}>
            <Radio size={16} /> Report Emergency
          </Link>
        </div>
      </div>
    </div>
  );
}
