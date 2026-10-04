import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, checking } = useAuth();
  const location = useLocation();

  // Avoid a flash-redirect to /login while we're still verifying a stored
  // token on first load.
  if (checking) {
    return (
      <div style={{ padding: 48, textAlign: 'center', color: '#64748b' }}>
        Checking session…
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
