import { getPostgrestCode, getSupabaseMessage, isRpcMissing } from '@/lib/supabase-errors';

/** Message lisible pour l'échec d'enregistrement d'un membre équipe. */
export function formatTeamInviteError(error: unknown): string {
  const msg = getSupabaseMessage(error);
  const code = getPostgrestCode(error);

  if (!msg && !code) return 'Enregistrement impossible. Réessayez.';

  if (isRpcMissing(error)) {
    return 'Le service équipe n\'est pas disponible sur ce serveur. Appliquez les migrations Supabase récentes.';
  }

  if (/unauthorized/i.test(msg)) {
    return 'Connectez-vous pour enregistrer un membre d\'équipe.';
  }

  if (/forbidden/i.test(msg)) {
    return 'Vous n\'avez pas les droits pour gérer l\'équipe de cet événement.';
  }

  if (code === '23503' || /foreign key/i.test(msg)) {
    return 'Profil organisateur incomplet. Déconnectez-vous puis reconnectez-vous, ou contactez le support.';
  }

  if (code === '42501' || /permission denied/i.test(msg)) {
    return 'Permission refusée — vérifiez que vous êtes l\'organisateur de l\'événement.';
  }

  if (/failed to fetch|network request failed/i.test(msg)) {
    return 'Connexion impossible. Vérifiez votre réseau et réessayez.';
  }

  return msg || `Erreur ${code ?? 'inconnue'}. Réessayez.`;
}
