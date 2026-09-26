import { getPostgrestCode, getSupabaseMessage, isRpcMissing } from '@/lib/supabase-errors';

/** Message lisible pour les opérations scanner (codes, activation, scan). */
export function formatScannerError(error: unknown): string {
  const msg = getSupabaseMessage(error);
  const code = getPostgrestCode(error);
  const lower = msg.toLowerCase();

  if (!msg && !code) return 'Opération scanner impossible. Réessayez.';

  if (isRpcMissing(error)) {
    return 'Le service scanner n\'est pas disponible sur ce serveur. Appliquez les migrations Supabase récentes.';
  }

  if (/unauthorized/i.test(msg)) {
    return 'Connectez-vous pour gérer le scanner.';
  }

  if (/forbidden/i.test(msg)) {
    return 'Vous n\'avez pas les droits pour gérer le scanner de cet événement.';
  }

  if (lower.includes('scanner_code_invalid') || lower.includes('invalid_params')) {
    return 'Code scanner invalide. Vérifiez le code reçu de l\'organisateur.';
  }

  if (lower.includes('security_seat_insufficient_credits')) {
    return 'Crédits insuffisants — 1 000 FCFA (1 crédit) sont requis par agent Sécurité. Rechargez dans Compte → Crédits.';
  }

  if (lower.includes('security_seat_required') || lower.includes('security_seat_already_paid')) {
    return 'Siège scanner Sécurité requis ou déjà facturé pour cet agent.';
  }

  if (lower.includes('security_device_already_bound')) {
    return 'Un appareil est déjà lié à cet agent. Révoquez-le avant d\'en lier un autre.';
  }

  if (lower.includes('security_member_bound_other_user')) {
    return 'Ce code est déjà lié à un autre compte INVORA.';
  }

  if (lower.includes('scanner_access_denied') || lower.includes('not_authenticated')) {
    return 'Accès scanner refusé. Entrez le code Jour J Sécurité et attendez la validation de l\'organisateur.';
  }

  if (lower.includes('scanner_code_not_security')) {
    return 'Ce code n\'est pas un code Sécurité Jour J.';
  }

  if (lower.includes('scanner_code_expired')) {
    return 'Ce code scanner a expiré. Demandez un nouveau code à l\'organisateur.';
  }

  if (lower.includes('scanner_code_exhausted')) {
    return 'Ce code a atteint le nombre maximum de connexions. Générez-en un nouveau.';
  }

  if (lower.includes('scanner_code_tampered')) {
    return 'Code scanner refusé — régénérez un code depuis le centre Jour J.';
  }

  if (lower.includes('scanner_session_invalid')) {
    return 'Session scanner expirée. Reconnectez-vous avec votre code.';
  }

  if (lower.includes('scanner_session_pending')) {
    return 'En attente de validation par l\'organisateur.';
  }

  if (lower.includes('scanner_session_not_pending')) {
    return 'Cette demande a déjà été traitée.';
  }

  if (lower.includes('scanner_share_incomplete')) {
    return 'Le serveur n\'a pas renvoyé de code scanner. Appliquez les migrations Supabase récentes puis réessayez.';
  }

  if (/gen_random_bytes|function digest|extensions\.digest/i.test(msg)) {
    return 'Erreur serveur scanner (migrations incomplètes). Contactez le support ou réappliquez les migrations Supabase.';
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
