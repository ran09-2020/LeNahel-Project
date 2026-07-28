import { Navigate, useLocation } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { isDevPreview } from '@/lib/devPreview';
import type { ReactNode } from 'react';

interface PackageRouteProps {
  children: ReactNode;
}

export function PackageRoute({ children }: PackageRouteProps) {
  const { user, loading, userPackage } = useAuth();
  const location = useLocation();

  // In dev preview mode, skip authentication entirely
  if (isDevPreview()) {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#e0e5ec] to-[#f5f5f5] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/70 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg animate-pulse">
            <i className="fa-solid fa-hat-wizard text-white text-2xl" />
          </div>
          <p className="text-text-muted">טוען נתוני חבילה...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // Admin bypass
  if (user.email?.toLowerCase() === 'raanan.arbel@gmail.com') {
    return <>{children}</>;
  }

  // Block users without any package
  if (!userPackage || userPackage === 'none') {
    if (location.pathname !== '/no-package') {
      return <Navigate to="/no-package" replace />;
    }
    return <>{children}</>;
  }

  // Handle specific package routing
  const path = location.pathname;

  if (userPackage === 'knisa') {
    // If they have only knisa, but try to access root or shotef, force them to knisa
    if (path === '/' || path.includes('nihul-shotef')) {
      return <Navigate to="/menu/knisa-latafkit" replace />;
    }
  }

  if (userPackage === 'shotef') {
    // If they have only shotef, but try to access root or knisa, force them to shotef
    // TEMPORARILY DISABLED FOR TESTING KNISA
    // if (path === '/' || path.includes('knisa-latafkit')) {
    //   return <Navigate to="/menu/nihul-shotef" replace />;
    // }
  }

  // If they have 'hybrid', they can access everything

  return <>{children}</>;
}
