import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { Spin } from 'antd';
import { useUser, useHasRole, useIsLoggedIn } from '../hooks/userHooks';
import PageNotAllowed403 from '../pages/PageNotAllowed403';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRoles?: number[];
  requireAuth?: boolean;
}

const ProtectedRoute = ({ 
  children, 
  requiredRoles, 
  requireAuth = true 
}: ProtectedRouteProps) => {
  const { loading } = useUser();
  const isLoggedIn = useIsLoggedIn();
  const hasRequiredRole = useHasRole(requiredRoles || []);

  // Show loading state while verifying authentication
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  // If authentication is required and user is not logged in, redirect to login
  if (requireAuth && !isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  // If user is logged in but doesn't have required roles, show not allowed page
  if (isLoggedIn && requiredRoles && !hasRequiredRole) {
    return <PageNotAllowed403 />;
  }

  // If all conditions are met, render the children
  return <>{children}</>;
};

export default ProtectedRoute;