import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { ADMIN_ROUTES } from '@/lib/constants';
import {
  formatAuthErrorForUser,
  logSupabaseAuthError,
} from '@/lib/auth-errors';
import { tryAcquireAuthSubmitLock, releaseAuthSubmitLock } from '@/lib/auth-submit-guard';
import { signInWithEmail } from '@/supabase/auth';
import { useAuth } from '@/hooks/useAuth';
import { useSuperAdminAccess } from '@/hooks/usePlatformAdmin';
import { logPlatformAdminLogin, fetchSuperAdminPermissions } from '@/services/platform-admin.service';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const from = (location.state as { from?: string } | null)?.from ?? ADMIN_ROUTES.dashboard;
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { isSuperAdmin, isLoading: permLoading } = useSuperAdminAccess();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loginLogged, setLoginLogged] = useState(false);

  useEffect(() => {
    if (isAuthenticated && isSuperAdmin && !loginLogged) {
      void logPlatformAdminLogin().finally(() => setLoginLogged(true));
    }
  }, [isAuthenticated, isSuperAdmin, loginLogged]);

  if (!authLoading && !permLoading && isAuthenticated && isSuperAdmin) {
    return <Navigate to={from} replace />;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !tryAcquireAuthSubmitLock()) return;
    setBusy(true);
    setError(null);
    try {
      const { error: signInError, data } = await signInWithEmail(email.trim(), password);
      if (signInError) {
        logSupabaseAuthError('admin-login', signInError);
        setError(formatAuthErrorForUser(signInError, 'signin'));
        return;
      }
      const uid = data.user?.id;
      if (uid) {
        await queryClient.fetchQuery({
          queryKey: ['super-admin-permissions', uid],
          queryFn: fetchSuperAdminPermissions,
        });
      } else {
        await queryClient.invalidateQueries({ queryKey: ['super-admin-permissions'] });
      }
      navigate(from, { replace: true });
    } finally {
      releaseAuthSubmitLock();
      setBusy(false);
    }
  }

  return (
    <div className="admin-shell flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <img src="/brand/invora-typo-nuit.png" alt="INVORA" className="block w-auto mb-3" style={{ height: 14 }} />
          <h1 className="admin-title">Administration</h1>
          <p className="mt-3 text-sm text-[var(--admin-muted)]">
            Accès réservé — permission admin.global
          </p>
        </div>

        {isAuthenticated && !isSuperAdmin && !permLoading ? (
          <div className="admin-card mb-4 p-4 text-sm text-rose-300">
            Vous êtes connecté, mais ce compte n&apos;a pas la permission admin.global.
          </div>
        ) : null}

        <form onSubmit={(e) => void handleSubmit(e)} className="admin-card p-6">
          <label className="block text-sm text-[var(--admin-muted)]">
            Email
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="admin-input mt-1.5"
            />
          </label>

          <label className="mt-4 block text-sm text-[var(--admin-muted)]">
            Mot de passe
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="admin-input mt-1.5"
            />
          </label>

          {error ? <p className="mt-4 text-sm text-rose-400">{error}</p> : null}

          <button type="submit" disabled={busy} className="admin-btn-primary mt-6 w-full">
            {busy ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Connexion…
              </>
            ) : (
              'Se connecter'
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[var(--admin-muted)]">
          <Link to="/" className="underline underline-offset-2">
            Retour au site
          </Link>
        </p>
      </div>
    </div>
  );
}
