import { API_URL } from '../config';
import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const AuthContext = createContext(null);
const STORAGE_KEY = 'rr_responder_token';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEY));
  const [responder, setResponder] = useState(null);
  const [checking, setChecking] = useState(true);

  // On load, verify any stored token is still valid (not expired/revoked)
  // rather than trusting its mere presence — a stale token in localStorage
  // shouldn't make the UI believe the user is logged in.
  useEffect(() => {
    if (!token) {
      setChecking(false);
      return;
    }
    fetch(API_URL + '/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        if (!res.ok) throw new Error('Session expired');
        return res.json();
      })
      .then((data) => setResponder(data))
      .catch(() => {
        localStorage.removeItem(STORAGE_KEY);
        setToken(null);
        setResponder(null);
      })
      .finally(() => setChecking(false));
  }, [token]);

  const login = useCallback((newToken, responderData) => {
    localStorage.setItem(STORAGE_KEY, newToken);
    setToken(newToken);
    setResponder(responderData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setToken(null);
    setResponder(null);
  }, []);

  return (
    <AuthContext.Provider value={{ token, responder, isAuthenticated: !!token, checking, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
