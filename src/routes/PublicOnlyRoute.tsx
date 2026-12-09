import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

interface PublicOnlyRouteProps {
  children: ReactNode;
}

export function PublicOnlyRoute({ children }: PublicOnlyRouteProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="screen-center" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p className="muted-text">Cargando...</p>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/tasks" replace />;
  }

  return <>{children}</>;
}
