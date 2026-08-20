import type {
  BalanceSummary,
  FinanceLedgerRow,
  FinanceReport,
  InviterPricingQuote,
  PayoutRequest,
  VendrePricingQuote,
} from '@/types/finance';
import { fixturePricingForPrice } from '@/integration/lovable/vendre-mock';

/** Fixtures offline — qty × unit(qty), comme inviter_total. existingCount ignoré. */
export function fixtureInviterQuote(quantity: number, existingCount: number): InviterPricingQuote {
  const qty = Math.max(0, Math.floor(quantity));
  const unit = unitForQuantity(qty);
  const total = qty * unit;
  return {
    quantity: qty,
    existingCount,
    totalFcfa: total,
    unitPriceFcfa: unit,
    averageUnitFcfa: unit,
    tierLabel: tierLabelForQuantity(qty),
    nextTierHint: nextHintForQuantity(qty),
    currency: 'XOF',
  };
}

function unitForQuantity(qty: number): number {
  if (qty >= 501) return 300;
  if (qty >= 301) return 550;
  if (qty >= 151) return 650;
  if (qty >= 100) return 750;
  if (qty >= 31) return 850;
  if (qty >= 16) return 900;
  return 950;
}

function tierLabelForQuantity(qty: number): string {
  if (qty >= 501) return '501+';
  if (qty >= 301) return '301–500';
  if (qty >= 151) return '151–300';
  if (qty >= 100) return '100–150';
  if (qty >= 31) return '31–99';
  if (qty >= 16) return '16–30';
  return '1–15';
}

function nextHintForQuantity(qty: number): string | null {
  const th =
    qty < 16 ? 16 : qty < 31 ? 31 : qty < 100 ? 100 : qty < 151 ? 151 : qty < 301 ? 301 : qty < 501 ? 501 : null;
  if (!th) return null;
  return `Encore ${th - qty} accès pour débloquer ${unitForQuantity(th)} FCFA.`;
}

export function fixtureVendreQuote(priceFcfa: number, quantity = 1): VendrePricingQuote {
  const p = fixturePricingForPrice(priceFcfa);
  return {
    priceFcfa: p.priceFcfa,
    quantity,
    clientTotalFcfa: p.totalFcfa * quantity,
    commissionFcfa: p.commissionFcfa * quantity,
    organizerNetFcfa: p.organizerNetFcfa * quantity,
    commissionPerTicketFcfa: p.commissionFcfa,
    currency: p.currency,
  };
}

export const MOCK_ORGANIZER_BALANCE: BalanceSummary = {
  availableFcfa: 1_240_000,
  pendingFcfa: 84_050,
  withdrawnFcfa: 3_200_000,
  currency: 'XOF',
};

export const MOCK_ORGANIZER_LEDGER: FinanceLedgerRow[] = [
  {
    at: '2026-01-12T10:00:00Z',
    reference: 'TX-SHOW-212',
    universe: 'vendre',
    grossFcfa: 250_000,
    invoraCommissionFcfa: 10_000,
    partnerCommissionFcfa: 600,
    organizerNetFcfa: 239_400,
    status: 'paid',
  },
  {
    at: '2026-01-10T09:00:00Z',
    reference: 'TX-OBS-INV',
    universe: 'inviter',
    grossFcfa: 47_500,
    invoraCommissionFcfa: 47_500,
    organizerNetFcfa: 0,
    status: 'paid',
  },
];

export const MOCK_ORGANIZER_PAYOUTS: PayoutRequest[] = [
  { id: 'op-1', amountFcfa: 500_000, status: 'paid', requestedAt: '2026-01-05T08:00:00Z' },
  { id: 'op-2', amountFcfa: 84_050, status: 'pending', requestedAt: '2026-01-14T11:00:00Z' },
];

export const MOCK_FINANCE_REPORT_ORGANIZER: FinanceReport = {
  scope: 'organizer',
  rows: MOCK_ORGANIZER_LEDGER,
  exportReady: true,
};
