import { Navigate, Outlet } from 'react-router-dom';
import { useAuthContext } from '../hooks/useAuthContext';

interface Props {
  requireAdmin?: boolean;
  redirectTo?: string;
}

export default function ProtectedRoute({ requireAdmin = false, redirectTo = '/login' }: Props) {
  const { isAuthenticated, isAdmin } = useAuthContext();

  if (!isAuthenticated) return <Navigate to={redirectTo} replace />;
  if (requireAdmin && !isAdmin) return <Navigate to="/" replace />;

  return <Outlet />;
}
