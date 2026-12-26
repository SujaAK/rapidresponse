import { API_URL } from '../config';
import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { LogIn, Loader, Shield, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fillDemoCreds = () => {
    setEmail('responder@rapidresponse.local');
    setPassword('ChangeMe123!');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      showToast('Enter both email and password', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(API_URL + '/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || 'Authentication rejected', 'error');
        return;
      }

      login(data.token, data.responder);
      showToast(`Duty Session Activated: ${data.responder.name}`, 'success', 2500);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      showToast('Failed to reach authentication gateway', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 24px',
    }}>
      <form onSubmit={handleSubmit} className="card-elevated" style={{
        width: '100%',
        maxWidth: 420,
        padding: '32px 28px',
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
      }}>
        {/* Terminal Header */}
        <div style={{ textAlign: 'center', marginBottom: 6 }}>
          <div style={{
            width: 44,
            height: 44,
            borderRadius: 8,
            background: '#131b2c',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 14px',
            color: '#38bdf8',
          }}>
            <Shield size={22} />
          </div>

          <span className="mono-tag" style={{
            color: '#38bdf8',
            fontSize: '0.72rem',
            background: 'rgba(56, 189, 248, 0.1)',
            padding: '2px 8px',
            borderRadius: 4,
          }}>
            RESTRICTED DISPATCH TERMINAL
          </span>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '10px 0 4px', color: '#f8fafc' }}>
            Responder Authentication
          </h1>
          <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0 }}>
            Sign in with your verified operational credentials.
          </p>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6 }}>
            Official Email
          </label>
          <input
            type="email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="responder@rapidresponse.local"
            autoComplete="email"
            required
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6 }}>
            Passcode
          </label>
          <input
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            autoComplete="current-password"
            required
          />
        </div>

        {/* Demo Credential Quick-Fill */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.06)',
          borderRadius: 6,
          padding: '8px 12px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.75rem',
        }}>
          <span style={{ color: '#64748b' }}>Testing with demo credentials?</span>
          <button
            type="button"
            onClick={fillDemoCreds}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#38bdf8',
              cursor: 'pointer',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <KeyRound size={12} /> Auto-fill
          </button>
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting} style={{ marginTop: 4 }}>
          {submitting ? <Loader size={16} className="animate-spin" /> : <LogIn size={16} />}
          {submitting ? 'Authenticating…' : 'Authenticate Session'}
        </button>

        <p style={{ fontSize: '0.78rem', color: '#64748b', textAlign: 'center', margin: '4px 0 0' }}>
          Citizen reporting emergency? <Link to="/report" style={{ color: '#f43f5e', textDecoration: 'none', fontWeight: 500 }}>Report incident here</Link>.
        </p>
      </form>
    </div>
  );
}
