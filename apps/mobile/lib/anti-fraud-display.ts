import type { ScannerDisplayStatus } from '@invora-types/scanner';

/** Statuts anti-fraude affichés à l'utilisateur. */
export type FraudDisplayStatus = 'valid' | 'used' | 'blocked' | 'cancelled';

export const FRAUD_STATUS_LABEL: Record<FraudDisplayStatus, string> = {
  valid: 'Valide',
  used: 'Utilisé',
  blocked: 'Bloqué',
  cancelled: 'Annulé',
};

export const FRAUD_STATUS_HINT: Record<FraudDisplayStatus, string> = {
  valid: 'Accès autorisé — première utilisation.',
  used: 'QR déjà scanné — protection anti double entrée.',
  blocked: 'Accès suspendu — contactez l\'organisateur.',
  cancelled: 'Accès annulé ou remboursé.',
};

export function fraudStatusFromScanner(displayStatus: ScannerDisplayStatus): FraudDisplayStatus {
  if (displayStatus === 'VALID') return 'valid';
  if (displayStatus === 'USED') return 'used';
  if (displayStatus === 'BLOCKED') return 'blocked';
  if (displayStatus === 'CANCELLED' || displayStatus === 'REFUNDED') return 'cancelled';
  if (displayStatus === 'EXPIRED') return 'blocked';
  return 'blocked';
}

export const ANTI_FRAUD_RULES = [
  {
    id: 'double_scan',
    title: 'Double scan',
    description: 'Un QR ne peut être validé qu\'une seule fois par entrée.',
  },
  {
    id: 'qr_sharing',
    title: 'Partage de QR',
    description: 'Les QR nominatifs sont liés au titulaire enregistré.',
  },
  {
    id: 'multiple_claim',
    title: 'Récupération multiple',
    description: 'La réclamation d\'accès est liée à l\'appareil et au numéro.',
  },
  {
    id: 'duplication',
    title: 'Tentative de duplication',
    description: 'Les scans offline sont resynchronisés et dédupliqués.',
  },
] as const;
