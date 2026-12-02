/** Grille officielle INVORA — lecture seule (admin). Source métier alignée mobile. */

export const OFFICIAL_CREDIT_TIERS = [
  { min: 1, max: 15, unitFcfa: 950 },
  { min: 16, max: 30, unitFcfa: 900 },
  { min: 31, max: 99, unitFcfa: 875 },
  { min: 100, max: 150, unitFcfa: 870 },
  { min: 151, max: 300, unitFcfa: 865 },
  { min: 301, max: 500, unitFcfa: 863 },
  { min: 501, max: null as number | null, unitFcfa: 862 },
] as const;

export const OFFICIAL_SCANNER_SEATS = {
  security: { fcfa: 1000, credits: 1, label: 'Sécurité (événement)' },
  falcon: { fcfa: 2000, credits: 1, label: 'FALCON (établissement)' },
} as const;

export const OFFICIAL_VENDRE_PACK = {
  monthlyFcfa: 0,
  visitorFeeRate: 0.1,
  /** Plus de commission sur le prix du billet. Le lieu conserve 100 %. */
  venueCommissionRate: 0,
  /** Ancien partenaire-billet : 0. Parrainage = crédits seulement. */
  partnerTicketFcfa: 0,
  /** Frais PayTech sur la marge INVORA, jamais sur le net lieu. */
  paytechBorneBy: 'invora' as const,
} as const;

/** Création rapide : une fois par commande, hors crédits. */
export const OFFICIAL_BRIEF_ORDER_FEE_FCFA = 2000;
