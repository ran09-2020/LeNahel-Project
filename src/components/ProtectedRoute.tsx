import { Navigate } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { isDevPreview } from '@/lib/devPreview';
import type { ReactNode } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, loading } = useAuth();

  // In dev preview mode, skip authentication entirely
  if (isDevPreview()) {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div data-ev-id="ev_a223da122f" className="min-h-screen bg-gradient-to-br from-[#e0e5ec] to-[#f5f5f5] flex items-center justify-center">
        <div data-ev-id="ev_668fc1cd30" className="text-center">
          <div data-ev-id="ev_30573f3d1d" className="w-16 h-16 bg-gradient-to-br from-primary to-primary/70 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg animate-pulse">
            <i data-ev-id="ev_73431c1e4c" className="fa-solid fa-hat-wizard text-white text-2xl" />
          </div>
          <p data-ev-id="ev_70d320bb5e" className="text-text-muted">טוען...</p>
        </div>
      </div>);

  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return <>{children}</>;
}