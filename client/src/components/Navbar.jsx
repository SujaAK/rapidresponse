import { Link, useLocation } from 'react-router-dom';
import { Shield, Menu, X, ArrowUpRight, Radio, LogIn } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { pathname } = useLocation();
  const { isAuthenticated, responder, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <nav style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      background: 'rgba(9, 13, 22, 0.85)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.07)',
      transition: 'background-color 0.2s ease',
    }}>
      <div style={{
        maxWidth: 1200,
        margin: '0 auto',
        padding: '0 24px',
        height: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        {/* Brand / Logo */}
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            textDecoration: 'none',
            color: 'inherit',
          }}
        >
          <div style={{
            width: 34,
            height: 34,
            borderRadius: 8,
            background: 'linear-gradient(135deg, #1e293b, #0f172a)',
            border: '1px solid rgba(244, 63, 94, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 10px rgba(244, 63, 94, 0.2)',
          }}>
            <Shield size={18} color="#f43f5e" />
          </div>
          <span style={{
            fontSize: '1.05rem',
            fontWeight: 700,
            letterSpacing: '-0.02em',
            color: '#f8fafc',
          }}>
            Rapid<span style={{ color: '#f43f5e' }}>Response</span>
          </span>
        </Link>

        {/* Center Desktop Links */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }} className="desktop-nav">
          <Link
            to="/"
            style={{
              padding: '6px 14px',
              borderRadius: 6,
              fontSize: '0.85rem',
              fontWeight: 500,
              textDecoration: 'none',
              transition: 'all 0.15s ease',
              color: pathname === '/' ? '#f8fafc' : '#94a3b8',
              background: pathname === '/' ? 'rgba(255, 255, 255, 0.06)' : 'transparent',
            }}
          >
            Home
          </Link>

          <Link
            to="/track"
            style={{
              padding: '6px 14px',
              borderRadius: 6,
              fontSize: '0.85rem',
              fontWeight: 500,
              textDecoration: 'none',
              transition: 'all 0.15s ease',
              color: pathname === '/track' ? '#f8fafc' : '#94a3b8',
              background: pathname === '/track' ? 'rgba(255, 255, 255, 0.06)' : 'transparent',
            }}
          >
            Track Status
          </Link>

          <Link
            to="/dashboard"
            style={{
              padding: '6px 14px',
              borderRadius: 6,
              fontSize: '0.85rem',
              fontWeight: 500,
              textDecoration: 'none',
              transition: 'all 0.15s ease',
              color: pathname === '/dashboard' ? '#f8fafc' : '#94a3b8',
              background: pathname === '/dashboard' ? 'rgba(255, 255, 255, 0.06)' : 'transparent',
            }}
          >
            Responder Console
          </Link>
        </div>

        {/* Right CTA Area */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }} className="desktop-nav">
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                {responder?.name}
              </span>
              <button
                onClick={logout}
                className="btn btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.78rem' }}
              >
                Log Out
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="btn btn-secondary"
              style={{ padding: '7px 14px', fontSize: '0.82rem', gap: 6 }}
            >
              <LogIn size={13} /> Sign In
            </Link>
          )}

          <Link
            to="/report"
            className="btn btn-primary"
            style={{ padding: '7px 16px', fontSize: '0.82rem', gap: 6 }}
          >
            Report Emergency <ArrowUpRight size={14} />
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setOpen(!open)}
          className="mobile-toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          style={{
            display: 'none',
            background: 'transparent',
            border: 'none',
            color: '#f8fafc',
            cursor: 'pointer',
            padding: 4,
          }}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div style={{
          padding: '16px 24px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          background: '#090d16',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}>
          <Link
            to="/"
            onClick={() => setOpen(false)}
            style={{ padding: '10px 14px', borderRadius: 6, fontSize: '0.9rem', color: '#f8fafc', textDecoration: 'none' }}
          >
            Home
          </Link>
          <Link
            to="/track"
            onClick={() => setOpen(false)}
            style={{ padding: '10px 14px', borderRadius: 6, fontSize: '0.9rem', color: '#f8fafc', textDecoration: 'none' }}
          >
            Track Status
          </Link>
          <Link
            to="/dashboard"
            onClick={() => setOpen(false)}
            style={{ padding: '10px 14px', borderRadius: 6, fontSize: '0.9rem', color: '#f8fafc', textDecoration: 'none' }}
          >
            Responder Console
          </Link>
          <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '4px 0' }} />
          <Link
            to="/report"
            onClick={() => setOpen(false)}
            className="btn btn-primary"
            style={{ padding: '10px', fontSize: '0.9rem' }}
          >
            Report Emergency Now
          </Link>
          {!isAuthenticated && (
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="btn btn-secondary"
              style={{ padding: '10px', fontSize: '0.9rem' }}
            >
              Sign In as Responder
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
