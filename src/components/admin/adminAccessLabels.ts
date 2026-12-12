type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

const LABELS: Record<string, { label: string; tone: Tone }> = {
  // Pass d'accès
  active: { label: 'Actifs', tone: 'success' },
  issued: { label: 'Émis', tone: 'info' },
  checked_in: { label: 'Entrés', tone: 'info' },
  revoked: { label: 'Révoqués', tone: 'danger' },
  expired: { label: 'Expirés', tone: 'neutral' },
  cancelled: { label: 'Annulés', tone: 'neutral' },
  billet: { label: 'Billets', tone: 'info' },
  invitation: { label: 'Invitations', tone: 'success' },
  // Invitations
  created: { label: 'Créées', tone: 'neutral' },
  distributed: { label: 'Distribuées', tone: 'info' },
  sent: { label: 'Envoyées', tone: 'info' },
  claimed: { label: 'Récupérées', tone: 'success' },
  scanned: { label: 'Scannées', tone: 'success' },
  declined: { label: 'Refusées', tone: 'danger' },
  // Billets
  pending: { label: 'En attente de paiement', tone: 'warning' },
  valid: { label: 'Valides', tone: 'success' },
  used: { label: 'Utilisés', tone: 'info' },
  refunded: { label: 'Remboursés', tone: 'neutral' },
  // Scans
  duplicate: { label: 'Déjà scannés', tone: 'warning' },
  invalid: { label: 'Refusés', tone: 'danger' },
  // Gravité des alertes
  low: { label: 'Faible', tone: 'neutral' },
  medium: { label: 'Moyenne', tone: 'warning' },
  high: { label: 'Élevée', tone: 'danger' },
  critical: { label: 'Critique', tone: 'danger' },
};

export function accessLabel(key: string): { label: string; tone: Tone } {
  return LABELS[key.toLowerCase()] ?? { label: key, tone: 'neutral' };
}

/** Transforme un comptage par statut en lignes triées pour AdminCountRows. */
export function toCountRows(map: Record<string, number>, overrides?: Record<string, string>) {
  return Object.entries(map)
    .sort((a, b) => b[1] - a[1])
    .map(([k, value]) => {
      const l = accessLabel(k);
      return { label: overrides?.[k] ?? l.label, value, tone: l.tone };
    });
}

const STATUS_FR: Record<string, string> = {
  active: 'Actif',
  suspended: 'Suspendu',
  deleted: 'Supprimé',
  pending: 'En attente',
  processing: 'En cours',
  completed: 'Réussi',
  succeeded: 'Réussi',
  success: 'Réussi',
  paid: 'Payé',
  failed: 'Échoué',
  cancelled: 'Annulé',
  canceled: 'Annulé',
  refunded: 'Remboursé',
  expired: 'Expiré',
  approved: 'Validé',
  rejected: 'Rejeté',
  sent: 'Envoyé',
  delivered: 'Distribué',
  otp: 'Code OTP',
  invitation: 'Invitation',
  notification: 'Notification',
  purchase: 'Achat',
  consumption: 'Consommation',
  adjustment: 'Ajustement',
  refund: 'Remboursement',
  bonus: 'Bonus',
  grant: 'Attribution',
};

/** Libellé français d'un statut technique (repli : la valeur brute). */
export function statusFr(value: string | null | undefined): string {
  if (!value) return '—';
  return STATUS_FR[value.toLowerCase()] ?? value;
}
