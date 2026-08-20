import { env } from '@/lib/env';
import { getSupabaseMessage } from '@/lib/supabase-errors';
import { supabase } from '@/lib/supabase';

export function formatPublishNetworkError(error: unknown): string {
  const msg = getSupabaseMessage(error).toLowerCase();
  if (
    msg.includes('network request failed') ||
    msg.includes('fetch failed') ||
    msg.includes('failed to fetch') ||
    msg.includes('network error')
  ) {
    return (
      'Connexion impossible au serveur INVORA. Vérifiez internet, redémarrez Expo après `npm run mobile:sync-env`, ' +
      'puis reconnectez-vous.'
    );
  }
  return getSupabaseMessage(error) || 'Publication impossible';
}

function assertSupabaseConfigured(): void {
  if (!env.supabaseUrl.trim()) {
    throw new Error(
      'Configuration Supabase manquante — à la racine : npm run mobile:sync-env puis redémarrez Expo.',
    );
  }
  if (!env.supabaseAnonKey.trim()) {
    throw new Error('Clé Supabase manquante — vérifiez EXPO_PUBLIC_SUPABASE_ANON_KEY dans apps/mobile/.env');
  }
}

/** Vérifie config + session JWT avant create_experience. */
export async function ensurePublishReady(): Promise<{ userId: string }> {
  assertSupabaseConfigured();

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) {
    throw new Error(formatPublishNetworkError(sessionError));
  }

  let session = sessionData.session;
  if (!session) {
    const { data: refreshed, error: refreshError } = await supabase.auth.refreshSession();
    if (refreshError) {
      throw new Error('Session expirée. Reconnectez-vous pour publier.');
    }
    session = refreshed.session;
  }

  const userId = session?.user?.id;
  if (!userId) {
    throw new Error('Session expirée. Reconnectez-vous pour publier.');
  }

  const { error: userError } = await supabase.auth.getUser();
  if (userError) {
    throw new Error(
      userError.message.toLowerCase().includes('jwt')
        ? 'Session expirée. Reconnectez-vous pour publier.'
        : formatPublishNetworkError(userError),
    );
  }

  return { userId };
}
