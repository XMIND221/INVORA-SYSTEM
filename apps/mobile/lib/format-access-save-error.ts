import { getPostgrestCode, getSupabaseMessage, isRpcMissing } from '@/lib/supabase-errors';

/** Message lisible pour l'échec d'enregistrement capacités / badges. */
export function formatAccessSaveError(error: unknown): string {
  const msg = getSupabaseMessage(error);
  const code = getPostgrestCode(error);

  if (!msg && !code) return 'Enregistrement impossible. Réessayez.';

  if (isRpcMissing(error)) {
    return 'La fonction serveur de sauvegarde est absente. Une sauvegarde directe a été tentée — si l’erreur persiste, appliquez la migration Supabase 20250601000037.';
  }

  if (/forbidden|auth_required/i.test(msg)) {
    return 'Vous devez être l’organisateur de l’événement pour modifier cette configuration.';
  }

  if (code === '42501' || /permission denied/i.test(msg)) {
    return 'Permission refusée — vérifiez que vous êtes connecté en tant qu’organisateur.';
  }

  if (/failed to fetch|network request failed/i.test(msg)) {
    return 'Connexion impossible. Vérifiez votre réseau et réessayez.';
  }

  return msg || `Erreur ${code ?? 'inconnue'}. Réessayez.`;
}
