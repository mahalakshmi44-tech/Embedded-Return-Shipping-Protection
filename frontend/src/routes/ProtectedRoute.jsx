import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LoadingState } from '../components/StateViews';

export function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingState message="Checking authentication..." />;
  }

  if (!isAuthenticated) {
    const target = requiredRole === 'ADMIN' ? '/admin/login' : '/login';
    return <Navigate to={target} state={{ from: location.pathname }} replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return (
      <div className="card" style={{ maxWidth: 520, margin: '2rem auto', padding: '2rem', textAlign: 'center' }}>
        <h2 style={{ marginTop: 0, color: 'var(--danger)' }}>Access Denied</h2>
        <p style={{ color: 'var(--text-muted)' }}>
          Your account role ({user?.role}) does not have permission to view this page.
        </p>
      </div>
    );
  }

  return children;
}
