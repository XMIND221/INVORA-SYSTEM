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
