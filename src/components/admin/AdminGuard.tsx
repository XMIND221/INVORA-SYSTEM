import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Loader2, ShieldAlert } from 'lucide-react';
import { ADMIN_ROUTES } from '@/lib/constants';
import { useAuth } from '@/hooks/useAuth';
import { useSuperAdminAccess } from '@/hooks/usePlatformAdmin';

export function AdminGuard() {
  const location = useLocation();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { isSuperAdmin, isLoading: permLoading, isError } = useSuperAdminAccess();

  if (authLoading || permLoading) {
    return (
      <div className="admin-shell flex min-h-screen items-center justify-center">
        <Loader2 className="size-8 animate-spin text-[var(--admin-muted)]" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={ADMIN_ROUTES.login} replace state={{ from: location.pathname }} />;
  }

  if (!isSuperAdmin || isError) {
    return (
      <div className="admin-shell flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <ShieldAlert className="size-12 text-rose-400" />
        <p className="admin-eyebrow">Sécurité</p>
        <h1 className="admin-title text-2xl">Accès refusé</h1>
        <p className="max-w-md text-sm text-[var(--admin-muted)]">
          Cet espace est réservé à l&apos;équipe INVORA (permission{' '}
          <code className="text-[var(--admin-fg)]">admin.global</code>). Votre compte n&apos;a pas
          les autorisations requises.
        </p>
        <a href="/" className="admin-btn-ghost mt-2">
          Retour à l&apos;accueil
        </a>
      </div>
    );
  }

  return <Outlet />;
}
