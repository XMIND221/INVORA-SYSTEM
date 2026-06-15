import type { AuthError } from '@supabase/supabase-js';

export type AuthErrorDetails = {
  code: string | undefined;
  message: string;
  status: number | undefined;
  name: string | undefined;
};

export function toAuthErrorDetails(error: unknown): AuthErrorDetails {
  if (error && typeof error === 'object' && 'message' in error) {
    const e = error as AuthError;
    return {
      code: e.code,
      message: e.message ?? 'unknown_error',
      status: e.status,
      name: e.name,
    };
  }
  return {
    code: undefined,
    message: error instanceof Error ? error.message : String(error),
    status: undefined,
    name: undefined,
  };
}

/** Log structuré pour diagnostiquer rate limit et autres erreurs Auth. */
export function logSupabaseAuthError(context: string, error: unknown): AuthErrorDetails {
  const details = toAuthErrorDetails(error);
  console.group(`[INVORA Auth] ${context}`);
  console.error('error.code:', details.code ?? '(none)');
  console.error('error.message:', details.message);
  console.error('error.status:', details.status ?? '(none)');
  console.error('error.name:', details.name ?? '(none)');
  console.error('raw:', error);
  console.groupEnd();
  return details;
}

const RATE_LIMIT_CODES = new Set([
  'over_email_send_rate_limit',
  'over_request_rate_limit',
  '429',
]);

export function isAuthEmailRateLimit(error: unknown): boolean {
  const { code, message, status } = toAuthErrorDetails(error);
  if (status === 429) return true;
  if (code && RATE_LIMIT_CODES.has(code)) return true;
  return /email rate limit|rate limit exceeded|too many requests/i.test(message);
}

export function formatAuthErrorForUser(error: unknown, action: 'signin' | 'signup'): string {
  const details = toAuthErrorDetails(error);

  if (isAuthEmailRateLimit(error)) {
    return action === 'signup'
      ? 'Limite d’envoi d’emails Supabase atteinte. Chaque inscription envoie un email de confirmation. Attendez 30–60 min ou désactivez « Confirm email » en dev (Dashboard → Authentication → Providers → Email).'
      : 'Trop de tentatives. Attendez quelques minutes avant de réessayer.';
  }

  if (/already registered|user already registered/i.test(details.message)) {
    return 'Cet email est déjà inscrit. Utilisez Connexion.';
  }

  if (/invalid login credentials/i.test(details.message)) {
    return action === 'signin'
      ? 'Email ou mot de passe incorrect. Si le compte n’existe pas encore : créez-le dans Supabase (Users → Add user → Auto Confirm) ou via l’onglet Inscription.'
      : 'Email ou mot de passe incorrect.';
  }

  if (/email not confirmed/i.test(details.message)) {
    return 'Email non confirmé. Cochez « Auto Confirm User » dans Supabase ou désactivez Confirm email (Providers → Email).';
  }

  return details.message;
}

const SIGNUP_COOLDOWN_MS = 90_000;
const SIGNUP_COOLDOWN_KEY = 'invora_signup_cooldown';

export function getSignupCooldownRemainingMs(email: string): number {
  if (typeof sessionStorage === 'undefined') return 0;
  try {
    const raw = sessionStorage.getItem(SIGNUP_COOLDOWN_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { email: string; until: number };
    if (parsed.email !== email.trim().toLowerCase()) return 0;
    return Math.max(0, parsed.until - Date.now());
  } catch {
    return 0;
  }
}

export function markSignupAttempt(email: string): void {
  if (typeof sessionStorage === 'undefined') return;
  sessionStorage.setItem(
    SIGNUP_COOLDOWN_KEY,
    JSON.stringify({
      email: email.trim().toLowerCase(),
      until: Date.now() + SIGNUP_COOLDOWN_MS,
    }),
  );
}
