export type InviterPricingQuote = {
  quantity: number;
  existingCount: number;
  totalFcfa: number;
  unitPriceFcfa: number;
  averageUnitFcfa?: number;
  tierLabel: string;
  nextTierHint?: string | null;
  currency: string;
};

export type VendrePricingQuote = {
  priceFcfa: number;
  quantity: number;
  clientTotalFcfa: number;
  visitorFeeFcfa?: number;
  visitorTotalFcfa?: number;
  venueCommissionFcfa?: number;
  venueNetFcfa?: number;
  invoraGrossFcfa?: number;
  /** Provisoire (= brut) tant que PayTech n'a pas communiqué ses frais. */
  invoraNetFcfa?: number;
  commissionFcfa: number;
  organizerNetFcfa: number;
  commissionPerTicketFcfa: number;
  currency: string;
};

export type PartnerCommissionQuote = {
  universe: 'inviter' | 'vendre';
  metric: number;
  commissionFcfa: number;
};
