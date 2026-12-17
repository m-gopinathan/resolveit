import { Navigate, Outlet } from 'react-router-dom';
import { LoadingSpinner } from '../components/common';
import { useAuth } from '../hooks/useAuth';

export function PublicRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner fullPage label="Loading..." />;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
