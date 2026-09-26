export const REFERRAL_CATEGORY_LABEL: Record<string, string> = {
  traiteur: 'Traiteur',
  restaurant: 'Restaurant',
  agence_event: 'Agence événementielle',
  photographe: 'Photographe événementiel',
  animateur: 'Animateur événementiel',
  hotel: 'Hôtel',
  salle: 'Salle de réception',
  conference: 'Centre de conférence',
  coworking: 'Coworking (salles event)',
  agence_voyage: 'Agence de voyage',
  agence_tourisme: 'Agence de tourisme',
  guide: 'Guide touristique',
};

export const REFERRAL_TIER_LABEL: Record<string, string> = {
  partenaire: 'Partenaire',
  ambassadeur: 'Ambassadeur',
  ambassadeur_pro: 'Ambassadeur Pro',
  elite: 'Ambassadeur Elite',
};

export const REFERRAL_PAYOUT_LABEL: Record<string, string> = {
  mobile_money: 'Mobile money',
  bank_transfer: 'Virement bancaire',
  other: 'Autre',
};

export const REFERRAL_APP_STATUS_LABEL: Record<string, string> = {
  pending: 'En attente',
  approved: 'Approuvé',
  rejected: 'Refusé',
  suspended: 'Suspendu',
};

export const REFERRAL_WD_STATUS_LABEL: Record<string, string> = {
  requested: 'Demandé',
  reviewing: 'En revue',
  paid: 'Payé',
  rejected: 'Refusé',
};

export const REFERRAL_COMM_STATUS_LABEL: Record<string, string> = {
  pending: 'En attente',
  available: 'Disponible',
  blocked: 'Bloquée',
  cancelled: 'Annulée',
};

export function referralStatusTone(
  status: string,
): 'neutral' | 'success' | 'warning' | 'danger' {
  if (status === 'approved' || status === 'paid' || status === 'available') return 'success';
  if (status === 'rejected' || status === 'blocked' || status === 'cancelled') return 'danger';
  if (status === 'pending' || status === 'requested' || status === 'reviewing') return 'warning';
  return 'neutral';
}
