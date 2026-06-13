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
  metadata?: { full_name?: string; primary_role?: UserRole },
) {
  return supabase.auth.signUp({
    email: email.trim(),
    password,
    options: metadata ? { data: metadata } : undefined,
  });
}

export async function signOut() {
  return supabase.auth.signOut();
}

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}
