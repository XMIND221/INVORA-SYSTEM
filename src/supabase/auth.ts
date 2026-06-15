import { logSupabaseAuthError } from '@/lib/auth-errors';
import type { UserRole } from '@/types/roles';
import { supabase } from './client';

export async function signInWithEmail(email: string, password: string) {
  const result = await supabase.auth.signInWithPassword({ email, password });
  if (result.error) {
    logSupabaseAuthError('signInWithPassword', result.error);
  }
  return result;
}

export async function signUpWithEmail(
  email: string,
  password: string,
  metadata?: { full_name?: string; primary_role?: UserRole },
) {
  const result = await supabase.auth.signUp({
    email,
    password,
    options: metadata ? { data: metadata } : undefined,
  });
  if (result.error) {
    logSupabaseAuthError('signUp', result.error);
  } else {
    console.info('[INVORA Auth] signUp OK — email de confirmation peut être envoyé par Supabase');
  }
  return result;
}

export async function signOut() {
  return supabase.auth.signOut();
}

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  return data.user;
}

export function onAuthStateChange(
  callback: Parameters<typeof supabase.auth.onAuthStateChange>[0],
) {
  return supabase.auth.onAuthStateChange(callback);
}
