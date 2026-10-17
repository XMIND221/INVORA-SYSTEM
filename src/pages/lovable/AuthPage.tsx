import { useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { LOVABLE_ROUTES } from '@/lib/constants';
import {
  formatAuthErrorForUser,
  getSignupCooldownRemainingMs,
  isAuthEmailRateLimit,
  logSupabaseAuthError,
  markSignupAttempt,
} from '@/lib/auth-errors';
import { tryAcquireAuthSubmitLock, releaseAuthSubmitLock } from '@/lib/auth-submit-guard';
import { signInWithEmail, signUpWithEmail } from '@/supabase/auth';
import { useAuth } from '@/hooks/useAuth';

export default function AuthPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirectParam = params.get('redirect');
  const redirectTo =
    redirectParam &&
    redirectParam.startsWith('/') &&
    !redirectParam.startsWith('//') &&
    !redirectParam.includes('\\')
      ? redirectParam
      : LOVABLE_ROUTES.accueil;
  const { isAuthenticated, isLoading, profile } = useAuth();
  const submitLockRef = useRef(false);

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  if (!isLoading && isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (busy || submitLockRef.current) {
      console.warn('[INVORA Auth] handleSubmit bloqué — soumission déjà active');
      return;
    }

    if (!tryAcquireAuthSubmitLock()) {
      return;
    }

    const trimmedEmail = email.trim();
    submitLockRef.current = true;
    setBusy(true);
    setError(null);
    setInfo(null);

    try {
      if (mode === 'signup') {
        const cooldownMs = getSignupCooldownRemainingMs(trimmedEmail);
        if (cooldownMs > 0) {
          const sec = Math.ceil(cooldownMs / 1000);
          setError(
            `Veuillez attendre ${sec}s avant une nouvelle inscription (protection anti double-envoi).`,
          );
          return;
        }
      }

      if (mode === 'signin') {
        const { error: err } = await signInWithEmail(trimmedEmail, password);
        if (err) throw err;
        navigate(redirectTo, { replace: true });
        return;
      }

      const { data, error: err } = await signUpWithEmail(trimmedEmail, password, {
        full_name: fullName.trim() || undefined,
        primary_role: 'organisateur',
      });
      if (err) throw err;

      markSignupAttempt(trimmedEmail);

      const needsConfirm = data.user && !data.session;
      setInfo(
        needsConfirm
          ? 'Compte créé. Un email de confirmation a été demandé à Supabase — vérifiez votre boîte, puis connectez-vous.'
          : 'Compte créé. Vous pouvez vous connecter.',
      );
      setMode('signin');
    } catch (err) {
      logSupabaseAuthError(`AuthPage.${mode}`, err);
      setError(formatAuthErrorForUser(err, mode));
      if (isAuthEmailRateLimit(err)) {
        console.warn(
          '[INVORA Auth] Source probable: quota email Auth Supabase (chaque signUp avec "Confirm email" = 1 email).',
        );
      }
    } finally {
      submitLockRef.current = false;
      releaseAuthSubmitLock();
      setBusy(false);
    }
  }

  function switchMode(next: 'signin' | 'signup') {
    if (busy) return;
    setMode(next);
    setError(null);
    setInfo(null);
  }

  return (
    <main className="min-h-screen bg-background text-foreground px-6 py-12">
      <div className="mx-auto max-w-md">
        <Link to={LOVABLE_ROUTES.root} className="font-serif italic text-2xl">
          Invora
        </Link>
        <p className="eyebrow mt-8 mb-2">{mode === 'signin' ? 'Connexion' : 'Inscription'}</p>
        <h1 className="font-serif italic text-3xl mb-6">
          {mode === 'signin' ? 'Bon retour.' : 'Créer un compte.'}
        </h1>

        <div className="flex gap-2 mb-6">
          <button
            type="button"
            disabled={busy}
            onClick={() => switchMode('signin')}
            className={`flex-1 py-2 rounded-xl text-sm border disabled:opacity-40 ${
              mode === 'signin' ? 'bg-primary text-primary-foreground border-primary' : 'border-border'
            }`}
          >
            Connexion
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => switchMode('signup')}
            className={`flex-1 py-2 rounded-xl text-sm border disabled:opacity-40 ${
              mode === 'signup' ? 'bg-primary text-primary-foreground border-primary' : 'border-border'
            }`}
          >
            Inscription
          </button>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="space-y-4"
          aria-busy={busy}
          noValidate
        >
          {mode === 'signup' && (
            <>
              <label className="block text-sm">
                <span className="text-muted-foreground text-xs uppercase tracking-widest">Nom</span>
                <input
                  type="text"
                  disabled={busy}
                  value={fullName}
                  onChange={(ev) => setFullName(ev.target.value)}
                  className="mt-1 w-full px-4 py-3 rounded-xl bg-surface border border-border disabled:opacity-50"
                  autoComplete="name"
                />
              </label>
            </>
          )}

          <label className="block text-sm">
            <span className="text-muted-foreground text-xs uppercase tracking-widest">Email</span>
            <input
              type="email"
              required
              disabled={busy}
              value={email}
              onChange={(ev) => setEmail(ev.target.value)}
              className="mt-1 w-full px-4 py-3 rounded-xl bg-surface border border-border disabled:opacity-50"
              autoComplete="email"
            />
          </label>

          <label className="block text-sm">
            <span className="text-muted-foreground text-xs uppercase tracking-widest">Mot de passe</span>
            <input
              type="password"
              required
              minLength={8}
              disabled={busy}
              value={password}
              onChange={(ev) => setPassword(ev.target.value)}
              className="mt-1 w-full px-4 py-3 rounded-xl bg-surface border border-border disabled:opacity-50"
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            />
          </label>

          {error && <p className="text-sm text-destructive">{error}</p>}
          {info && <p className="text-sm text-[color:var(--color-success)]">{info}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-4 rounded-2xl bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50 disabled:pointer-events-none"
          >
            {busy ? 'Envoi en cours…' : mode === 'signin' ? 'Se connecter' : 'Créer le compte'}
          </button>
        </form>

        {import.meta.env.DEV && mode === 'signin' && (
          <p className="text-xs text-muted-foreground mt-6 p-3 border border-border rounded-xl">
            Compte test (après création dans Supabase) :{' '}
            <span className="font-mono text-[10px]">organisateur@invora.test</span> /{' '}
            <span className="font-mono text-[10px]">InvoraTest2026!</span>
          </p>
        )}

        <p className="text-xs text-muted-foreground text-center mt-8">
          <Link to={LOVABLE_ROUTES.accueil} className="underline underline-offset-2">
            Explorer le tableau de bord
          </Link>
        </p>
      </div>
    </main>
  );
}
