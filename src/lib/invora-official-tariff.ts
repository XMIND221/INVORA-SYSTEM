/** Grille officielle INVORA — lecture seule (admin). Source métier alignée mobile. */

export const OFFICIAL_CREDIT_TIERS = [
  { min: 1, max: 15, unitFcfa: 950 },
  { min: 16, max: 30, unitFcfa: 900 },
  { min: 31, max: 99, unitFcfa: 850 },
  { min: 100, max: 150, unitFcfa: 750 },
  { min: 151, max: 300, unitFcfa: 650 },
  { min: 301, max: 500, unitFcfa: 550 },
  { min: 501, max: null as number | null, unitFcfa: 525 },
] as const;

export const OFFICIAL_SCANNER_SEATS = {
  security: { fcfa: 1000, credits: 1, label: 'Sécurité (événement)' },
  falcon: { fcfa: 2000, credits: 1, label: 'FALCON (établissement)' },
} as const;

export const OFFICIAL_VENDRE_PACK = {
  monthlyFcfa: 0,
  visitorFeeRate: 0.1,
  venueCommissionRate: 0.04,
  /** Ancien partenaire-billet : 0. Parrainage = crédits seulement. */
  partnerTicketFcfa: 0,
  /** Frais PayTech sur la marge INVORA, jamais sur le net lieu. */
  paytechBorneBy: 'invora' as const,
} as const;
