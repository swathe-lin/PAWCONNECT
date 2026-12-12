import { Navigate } from 'react-router-dom';
import { useAuth, getDashboardPath } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const currentRole = String(user?.role || '').toUpperCase();
    const normalizedAllowed = allowedRoles.map((r) => String(r).toUpperCase());
    if (!normalizedAllowed.includes(currentRole)) {
      return <Navigate to={getDashboardPath(currentRole)} replace />;
    }
  }

  return children;
}