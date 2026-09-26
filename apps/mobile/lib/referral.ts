/** Parrainage Gagnant — catégories et labels UI. Les taux viennent du serveur. */

export const REFERRAL_CATEGORIES = [
  'traiteur',
  'restaurant',
  'agence_event',
  'photographe',
  'animateur',
  'hotel',
  'salle',
  'conference',
  'coworking',
  'agence_voyage',
  'agence_tourisme',
  'guide',
] as const;

export type ReferralCategory = (typeof REFERRAL_CATEGORIES)[number];

export const REFERRAL_CATEGORY_LABEL: Record<ReferralCategory, string> = {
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

export const REFERRAL_PROMISE =
  'Devenez partenaire INVORA gratuitement. Après validation, INVORA vous émet un code Parrainage officiel (INV-PAR). Vos clients le saisissent à l’achat de crédits : réduction 5 à 10 %, commission automatique. Plus le volume augmente, plus votre commission augmente.';

export const REFERRAL_CLIENT_PROMISE =
  'Saisissez le code Parrainage officiel INVORA (INV-PAR-••••-••••) à l’achat de crédits. Réduction de 5 à 10 % selon le volume. Le partenaire reste attribué 12 mois.';

export function formatReferralError(raw: string): string {
  const m = raw.toLowerCase();
  if (m.includes('not_authenticated') || m.includes('jwt')) {
    return 'Connectez-vous pour envoyer votre candidature.';
  }
  if (m.includes('invalid_activity')) {
    return 'Indiquez le nom de votre activité (au moins 2 caractères).';
  }
  if (m.includes('application_already_open')) {
    return 'Une candidature est déjà en cours ou déjà validée.';
  }
  if (m.includes('could not find the function') || m.includes('pgrst202')) {
    return 'Le service Parrainage n’est pas encore actif sur le serveur. Réessayez dans un instant.';
  }
  if (m.includes('invalid input value for enum')) {
    return 'Catégorie invalide — choisissez une catégorie dans la liste.';
  }
  if (m.includes('code_not_found') || m.includes('code_required')) {
    return 'Code Parrainage INVORA invalide ou inactif.';
  }
  return raw.trim() || 'Envoi impossible.';
}
