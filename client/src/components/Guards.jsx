import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

// Must be logged in
export function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <p className="section tag">Loading...</p>;
  if (!user) return <Navigate to="/signin" state={{ from: location.pathname }} replace />;
  return children;
}

// Must be logged in AND role = admin.
// (Real protection is on the server - isAdmin middleware. This only hides the pages.)
export function RequireAdmin({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <p className="section tag">Loading...</p>;
  if (!user) return <Navigate to="/signin" state={{ from: location.pathname }} replace />;
  if (user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}
