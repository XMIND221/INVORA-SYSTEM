/**
 * Miroir client de la grille VENDRE (PDF).
 * Le serveur (calculate_vendre_pricing_quote) reste la source de vérité au checkout.
 */

export const VENDRE_VISITOR_FEE_RATE = 0.1;
/** Le lieu conserve 100 % du prix. INVORA ne prélève plus 4 %. */
export const VENDRE_VENUE_COMMISSION_RATE = 0;
/** Présence établissement : 0 F. INVORA se rémunère sur les transactions. */
export const PROFESSIONAL_PACK_FCFA = 0;
/** Plus de coupe partenaire sur le billet — Parrainage = crédits. */
export const VENDRE_PARTNER_TICKET_FCFA = 0;

export function visitorFeeFcfa(priceFcfa: number): number {
  if (!Number.isFinite(priceFcfa) || priceFcfa <= 0) return 0;
  return Math.round((priceFcfa * 10) / 100);
}

export function visitorTotalFcfa(priceFcfa: number): number {
  if (!Number.isFinite(priceFcfa) || priceFcfa <= 0) return 0;
  return priceFcfa + visitorFeeFcfa(priceFcfa);
}

export function venueCommissionFcfa(priceFcfa: number): number {
  if (!Number.isFinite(priceFcfa) || priceFcfa <= 0) return 0;
  return Math.round(priceFcfa * VENDRE_VENUE_COMMISSION_RATE);
}

export function venueNetFcfa(priceFcfa: number): number {
  if (!Number.isFinite(priceFcfa) || priceFcfa <= 0) return 0;
  return priceFcfa - venueCommissionFcfa(priceFcfa);
}

export function invoraGrossFcfa(priceFcfa: number): number {
  return visitorFeeFcfa(priceFcfa) + venueCommissionFcfa(priceFcfa);
}

export type VendreUnitBreakdown = {
  priceFcfa: number;
  visitorFeeFcfa: number;
  visitorTotalFcfa: number;
  venueCommissionFcfa: number;
  venueNetFcfa: number;
  invoraGrossFcfa: number;
};

export function breakdownVendreUnit(priceFcfa: number): VendreUnitBreakdown {
  const price = Math.max(0, Math.floor(priceFcfa));
  return {
    priceFcfa: price,
    visitorFeeFcfa: visitorFeeFcfa(price),
    visitorTotalFcfa: visitorTotalFcfa(price),
    venueCommissionFcfa: venueCommissionFcfa(price),
    venueNetFcfa: venueNetFcfa(price),
    invoraGrossFcfa: invoraGrossFcfa(price),
  };
}
