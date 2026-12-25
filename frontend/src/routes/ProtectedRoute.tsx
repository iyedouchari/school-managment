import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import type { NavRole } from '@/features/auth/types';

interface ProtectedRouteProps {
  allowedRoles?: NavRole[];
  children: ReactNode;
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoadingSession, navRole } = useAuth();

  if (isLoadingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-surface-container-low dark:bg-dark-surface text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-body-md">
        Vérification de la session en cours…
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(navRole)) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
