import { getPostgrestCode, getSupabaseMessage } from '@/lib/supabase-errors';

export type ErrorContext =
  | 'wallet'
  | 'events'
  | 'scanner'
  | 'finance'
  | 'partner'
  | 'permissions'
  | 'payment'
  | 'generic';

function looksTechnical(msg: string): boolean {
  return (
    /pgrst|postgrest|sqlstate|stack trace|at Object\.|postgres|supabase\.co|ECONN|ENOTFOUND|jwt|service_role|Bearer /i.test(
      msg,
    ) || msg.length > 220
  );
}

export const ACCESS_DENIED_MESSAGE = "Vous n'avez pas accès à cette fonctionnalité.";

/** Message utilisateur — jamais de dump PostgREST technique. */
export function formatUserError(error: unknown, context: ErrorContext = 'generic'): string {
  const code = getPostgrestCode(error);
  const msg = getSupabaseMessage(error).toLowerCase();

  if (code === 'PGRST202' || msg.includes('could not find the function')) {
    switch (context) {
      case 'wallet':
        return 'Impossible de charger votre Wallet. Réessayez.';
      case 'scanner':
        return 'Impossible de charger le scanner. Réessayez.';
      case 'finance':
        return 'Impossible de charger les données financières. Réessayez.';
      case 'partner':
        return 'Impossible de charger les partenaires. Réessayez.';
      case 'events':
        return 'Publication indisponible — migrations Supabase cloud requises. Sur le PC : npm run supabase:migrate:all';
      default:
        return 'Impossible de charger les données. Réessayez.';
    }
  }

  if (code === 'PGRST301' || msg.includes('jwt expired') || msg.includes('invalid jwt')) {
    return 'Session expirée. Reconnectez-vous.';
  }

  if (
    msg.includes('failed to fetch') ||
    msg.includes('network request failed') ||
    msg.includes('network error') ||
    msg.includes('fetch')
  ) {
    return 'Connexion impossible. Vérifiez votre réseau.';
  }

  if (
    msg.includes('access_denied') ||
    msg.includes('access denied') ||
    code === '42501' ||
    msg.includes('permission denied') ||
    msg.includes('forbidden') ||
    msg.includes('403')
  ) {
    return ACCESS_DENIED_MESSAGE;
  }

  if (msg.includes('no_scanner_event')) {
    return 'Aucune expérience scannable pour ce compte.';
  }

  if (msg.includes('scanner_code_invalid')) {
    return 'Code scanner invalide.';
  }
  if (msg.includes('scanner_code_expired')) {
    return 'Code scanner expiré.';
  }
  if (msg.includes('scanner_code_exhausted')) {
    return 'Code scanner épuisé.';
  }
  if (msg.includes('scanner_code_tampered')) {
    return 'Code scanner refusé — demandez un nouveau code.';
  }
  if (msg.includes('scanner_session_invalid')) {
    return 'Session scanner expirée.';
  }

  if (msg.includes('unauthorized')) {
    return 'Session expirée. Reconnectez-vous.';
  }

  if (context === 'scanner' && msg.includes('validation')) {
    return 'Impossible de valider cet accès. Réessayez.';
  }

  if (looksTechnical(msg)) {
    return 'Une erreur est survenue. Veuillez réessayer dans quelques instants.';
  }

  switch (context) {
    case 'wallet':
      return 'Impossible de charger votre Wallet. Réessayez.';
    case 'events':
      return 'Impossible de charger vos expériences. Réessayez.';
    case 'scanner':
      return 'Impossible de valider cet accès. Réessayez.';
    case 'finance':
    case 'payment':
      return 'Impossible de traiter ce paiement. Réessayez dans quelques instants.';
    case 'partner':
      return 'Impossible de charger les partenaires. Réessayez.';
    case 'permissions':
      return ACCESS_DENIED_MESSAGE;
    default:
      return 'Une erreur est survenue. Veuillez réessayer dans quelques instants.';
  }
}

/** Opérations financières (retrait, paiement) — message unique sans détail technique. */
export function formatFinanceOperationError(_error?: unknown): string {
  return 'Impossible de traiter cette opération financière. Réessayez ultérieurement.';
}

export function isOfflineError(error: unknown): boolean {
  const msg = getSupabaseMessage(error).toLowerCase();
  return (
    msg.includes('failed to fetch') ||
    msg.includes('network request failed') ||
    msg.includes('network error')
  );
}
