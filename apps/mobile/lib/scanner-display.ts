import type { ScannerDenialReason, ScannerDisplayStatus } from '@invora-types/scanner';

export function formatDenialLabel(
  displayStatus: ScannerDisplayStatus,
  denialReason?: ScannerDenialReason,
  denialMessage?: string,
): string {
  if (denialMessage?.trim()) return denialMessage.trim();
  if (displayStatus === 'USED') return 'Déjà utilisé';
  if (displayStatus === 'EXPIRED') return 'Expiré';
  if (displayStatus === 'CANCELLED') return 'Annulé';
  if (displayStatus === 'BLOCKED') return 'Accès bloqué';
  if (displayStatus === 'REFUNDED') return 'Remboursé';
  if (displayStatus === 'UNKNOWN') return 'Introuvable';

  switch (denialReason) {
    case 'already_used':
      return 'Déjà utilisé';
    case 'expired':
      return 'Expiré';
    case 'cancelled':
      return 'Annulé';
    case 'suspended':
      return 'Accès bloqué';
    case 'invalid_qr':
      return 'Introuvable';
    case 'offline_queued':
      return 'En attente serveur';
    case 'event_ended':
      return 'Événement terminé';
    default:
      return 'Refusé';
  }
}

export function formatHistoryStatus(displayStatus?: string, status?: string): string {
  if (displayStatus === 'VALID' || status === 'validated') return 'Validé';
  if (displayStatus === 'USED') return 'Déjà utilisé';
  if (displayStatus === 'EXPIRED') return 'Expiré';
  if (displayStatus === 'CANCELLED') return 'Annulé';
  return 'Refusé';
}
