import type { UserRole } from '@invora-types/roles';
import { supabase } from '@/lib/supabase';

export { sendOtp, verifyOtp, parseAuthIdentifier } from '@/services/passwordless-auth.service';
export type { OtpChannel, AuthIdentifierKind } from '@/services/passwordless-auth.service';

export async function signInWithEmail(email: string, password: string) {
  return supabase.auth.signInWithPassword({ email: email.trim(), password });
}

export async function signUpWithEmail(
  email: string,
  password: string,
  metadata?: { full_name?: string; primary_role?: UserRole; password_set?: boolean },
) {
  return supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      emailRedirectTo: 'invora://',
      ...(metadata ? { data: metadata } : {}),
    },
  });
}

export async function signOut() {
  return supabase.auth.signOut();
}

function isInvalidRefreshTokenError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const message = 'message' in error ? String((error as { message?: unknown }).message ?? '') : '';
  const code = 'code' in error ? String((error as { code?: unknown }).code ?? '') : '';
  return (
    /invalid refresh token/i.test(message) ||
    /refresh token not found/i.test(message) ||
    code === 'refresh_token_not_found'
  );
}

/** Lit la session persistée. Si le refresh token local est mort (ex. reset MDP
 * Auth Admin), purge le storage local pour éviter une boucle d'erreurs console. */
export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    if (isInvalidRefreshTokenError(error)) {
      await supabase.auth.signOut({ scope: 'local' });
    }
    return null;
  }
  return data.session;
}
