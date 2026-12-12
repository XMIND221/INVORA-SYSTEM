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
  valid: 'Accepté',
  duplicate: 'Déjà scanné',
  invalid: 'Refusé',
  denied: 'Refusé',
  rejected_scan: 'Refusé',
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

export type Severity = 'critical' | 'high' | 'medium' | 'low';

export const SEVERITY: Record<Severity, { label: string; color: string; bg: string; ring: string; weight: number }> = {
  critical: { label: 'Critique', color: '#fca5a5', bg: 'rgba(248,113,113,0.14)', ring: '#f87171', weight: 4 },
  high: { label: 'Élevée', color: '#fdba74', bg: 'rgba(251,146,60,0.14)', ring: '#fb923c', weight: 3 },
  medium: { label: 'Moyenne', color: '#fcd34d', bg: 'rgba(251,191,36,0.12)', ring: '#fbbf24', weight: 2 },
  low: { label: 'Faible', color: '#93c5fd', bg: 'rgba(96,165,250,0.12)', ring: '#60a5fa', weight: 1 },
};

export const FRAUD_CATEGORY_LABEL: Record<string, string> = {
  comptes: 'Comptes',
  invitations: 'Invitations',
  acces: 'Entrées',
  paiements: 'Paiements',
  credits: 'Crédits',
  parrainage: 'Parrainage',
  securite: 'Sécurité',
};

export function riskLevel(score: number): { label: string; color: string } {
  if (score >= 70) return { label: 'Risque élevé', color: '#f87171' };
  if (score >= 40) return { label: 'Risque modéré', color: '#fbbf24' };
  if (score > 0) return { label: 'Risque faible', color: '#60a5fa' };
  return { label: 'Aucun risque détecté', color: '#34d399' };
}

/** « il y a 5 min », « il y a 2 h », « hier »… */
export function timeAgo(iso: string | null | undefined): string {
  if (!iso) return '—';
  const diff = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diff)) return '—';
  const s = Math.max(0, Math.round(diff / 1000));
  if (s < 45) return 'à l’instant';
  const m = Math.round(s / 60);
  if (m < 60) return `il y a ${String(m)} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `il y a ${String(h)} h`;
  const d = Math.round(h / 24);
  if (d === 1) return 'hier';
  if (d < 30) return `il y a ${String(d)} j`;
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(new Date(iso));
}
