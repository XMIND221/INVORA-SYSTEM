import { supabase } from '@/supabase/client';
import type {
  BalanceSummary,
  FinanceLedgerRow,
  FinanceReport,
  InviterPricingQuote,
  PayoutRequest,
  VendrePricingQuote,
} from '@/types/finance';

/** Calculs financiers — RPC backend uniquement (aligné mobile Phase 0.5) */

export async function fetchInviterPricingQuote(
  quantity: number,
  existingCount: number,
): Promise<InviterPricingQuote> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('calculate_inviter_pricing_quote', {
    p_quantity: quantity,
    p_existing_count: existingCount,
  });

  if (error) throw error;
  if (!data || typeof data !== 'object') throw new Error('quote_empty');

  const row = data as Record<string, unknown>;
  return {
    quantity: Number(row.quantity ?? quantity),
    existingCount: Number(row.existingCount ?? existingCount),
    totalFcfa: Number(row.totalFcfa ?? 0),
    unitPriceFcfa: Number(row.unitPriceFcfa ?? 0),
    averageUnitFcfa: row.averageUnitFcfa != null ? Number(row.averageUnitFcfa) : undefined,
    tierLabel: String(row.tierLabel ?? ''),
    nextTierHint: row.nextTierHint != null ? String(row.nextTierHint) : null,
    currency: String(row.currency ?? 'XOF'),
  };
}

export async function fetchVendrePricingQuote(
  priceFcfa: number,
  quantity = 1,
): Promise<VendrePricingQuote> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('calculate_vendre_pricing_quote', {
    p_price_fcfa: priceFcfa,
    p_quantity: quantity,
  });

  if (error) throw error;
  if (!data || typeof data !== 'object') throw new Error('quote_empty');

  const row = data as Record<string, unknown>;
  return {
    priceFcfa: Number(row.priceFcfa ?? priceFcfa),
    quantity: Number(row.quantity ?? quantity),
    clientTotalFcfa: Number(row.clientTotalFcfa ?? 0),
    commissionFcfa: Number(row.commissionFcfa ?? 0),
    organizerNetFcfa: Number(row.organizerNetFcfa ?? 0),
    commissionPerTicketFcfa: Number(row.commissionPerTicketFcfa ?? 0),
    currency: String(row.currency ?? 'XOF'),
  };
}

export async function fetchOrganizerBalance(): Promise<BalanceSummary> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_organizer_balance_summary', {});

  if (error) throw error;
  if (!data || typeof data !== 'object') throw new Error('balance_empty');

  const row = data as Record<string, unknown>;
  return {
    availableFcfa: Number(row.availableFcfa ?? 0),
    pendingFcfa: Number(row.pendingFcfa ?? 0),
    withdrawnFcfa: Number(row.withdrawnFcfa ?? 0),
    currency: String(row.currency ?? 'XOF'),
  };
}

export async function fetchFinanceReport(
  scope: 'organizer' | 'partner' | 'invora',
  eventId?: string,
): Promise<FinanceReport> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_finance_report', { p_scope: scope, p_event_id: eventId ?? null });

  if (error) throw error;
  if (!data || typeof data !== 'object') throw new Error('report_empty');

  const row = data as unknown as { scope: string; rows: FinanceReport['rows']; exportReady: boolean };
  return {
    scope,
    rows: row.rows ?? [],
    exportReady: Boolean(row.exportReady),
  };
}

export async function requestOrganizerPayout(amountFcfa: number): Promise<PayoutRequest> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('create_organizer_payout_request', { p_amount_fcfa: amountFcfa });

  if (error) throw error;
  if (!data) throw new Error('payout_empty');

  return {
    id: String(data),
    amountFcfa,
    status: 'pending',
    requestedAt: new Date().toISOString(),
  };
}

export async function fetchOrganizerLedger(limit = 50): Promise<FinanceLedgerRow[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_financial_ledger', { p_scope: 'organizer', p_limit: limit, p_offset: 0 });

  if (error) throw error;
  const payload = (data ?? {}) as { rows?: Record<string, unknown>[] };
  return (Array.isArray(payload.rows) ? payload.rows : []).map((raw) => ({
    at: String(raw.createdAt ?? raw.created_at ?? raw.at ?? new Date().toISOString()),
    reference: raw.reference != null ? String(raw.reference) : undefined,
    universe: raw.universe != null ? String(raw.universe) : undefined,
    grossFcfa: raw.grossFcfa != null ? Number(raw.grossFcfa) : raw.gross_fcfa != null ? Number(raw.gross_fcfa) : undefined,
    invoraCommissionFcfa:
      raw.invoraCommissionFcfa != null
        ? Number(raw.invoraCommissionFcfa)
        : raw.invora_commission_fcfa != null
          ? Number(raw.invora_commission_fcfa)
          : undefined,
    organizerNetFcfa:
      raw.organizerNetFcfa != null
        ? Number(raw.organizerNetFcfa)
        : raw.organizer_net_fcfa != null
          ? Number(raw.organizer_net_fcfa)
          : raw.amountFcfa != null
            ? Number(raw.amountFcfa)
            : undefined,
    status: raw.status != null ? String(raw.status) : undefined,
  }));
}

export async function fetchOrganizerPayouts(limit = 50): Promise<PayoutRequest[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('list_organizer_payout_requests', { p_limit: limit, p_offset: 0 });

  if (error) throw error;
  const payload = (data ?? {}) as { rows?: Record<string, unknown>[] };
  return (Array.isArray(payload.rows) ? payload.rows : []).map((raw) => ({
    id: String(raw.id ?? ''),
    amountFcfa: Number(raw.amountFcfa ?? raw.amount_fcfa ?? 0),
    status: String(raw.status ?? 'pending') as PayoutRequest['status'],
    requestedAt: String(raw.requestedAt ?? raw.requested_at ?? ''),
  }));
}

export type ProfessionalPlan = {
  code: string;
  label: string;
  monthlyPriceFcfa: number;
  commissionRate: number;
};

export type OrganizerSalesSummary = {
  planCode: string;
  planLabel: string;
  monthlyPriceFcfa: number;
  commissionRate: number;
  periodFrom: string;
  periodTo: string;
  ticketCount: number;
  billetCount: number;
  passCount: number;
  grossSalesFcfa: number;
  ticketPriceTotalFcfa: number;
  visitorFeeTotalFcfa: number;
  invoraCommissionTotalFcfa: number;
  paytechFeeTotalFcfa: number;
  paytechFeeMissingCount: number;
  netAmountFcfa: number;
  refundedCount: number;
  refundedAmountFcfa: number;
  currency: string;
};

/** Résumé des ventes du professionnel (30 derniers jours par défaut) — RPC backend uniquement. */
export async function fetchOrganizerSalesSummary(
  from?: string,
  to?: string,
): Promise<OrganizerSalesSummary> {
  const { data, error } = await (
    supabase.rpc as (
      fn: string,
      args: Record<string, string | undefined>,
    ) => ReturnType<typeof supabase.rpc>
  )('get_organizer_sales_summary', { p_from: from, p_to: to });

  if (error) throw error;
  const row = (data ?? {}) as Record<string, unknown>;
  return {
    planCode: String(row.planCode ?? 'pro'),
    planLabel: String(row.planLabel ?? 'Pack professionnel'),
    monthlyPriceFcfa: Number(row.monthlyPriceFcfa ?? 0),
    commissionRate: Number(row.commissionRate ?? 0),
    periodFrom: String(row.periodFrom ?? ''),
    periodTo: String(row.periodTo ?? ''),
    ticketCount: Number(row.ticketCount ?? 0),
    billetCount: Number(row.billetCount ?? 0),
    passCount: Number(row.passCount ?? 0),
    grossSalesFcfa: Number(row.grossSalesFcfa ?? 0),
    ticketPriceTotalFcfa: Number(row.ticketPriceTotalFcfa ?? 0),
    visitorFeeTotalFcfa: Number(row.visitorFeeTotalFcfa ?? 0),
    invoraCommissionTotalFcfa: Number(row.invoraCommissionTotalFcfa ?? 0),
    paytechFeeTotalFcfa: Number(row.paytechFeeTotalFcfa ?? 0),
    paytechFeeMissingCount: Number(row.paytechFeeMissingCount ?? 0),
    netAmountFcfa: Number(row.netAmountFcfa ?? 0),
    refundedCount: Number(row.refundedCount ?? 0),
    refundedAmountFcfa: Number(row.refundedAmountFcfa ?? 0),
    currency: String(row.currency ?? 'XOF'),
  };
}

/** Enregistre le pack professionnel unique — le taux n'est jamais fourni par le client. */
export async function setOrganizerProfessionalPlan(planCode: 'pro' = 'pro'): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, string>) => ReturnType<typeof supabase.rpc>
  )('set_organizer_professional_plan', { p_plan_code: planCode });
  if (error) throw error;
}

export type AdminFinanceDay = {
  day: string;
  volume: number;
  grossFcfa: number;
  commissionFcfa: number;
  venueFcfa: number;
  paytechFcfa: number;
};

export type AdminFinanceOverview = {
  periodFrom: string;
  periodTo: string;
  volume: number;
  grossFcfa: number;
  visitorFeeFcfa: number;
  commissionFcfa: number;
  paytechFeeFcfa: number;
  netInvoraRevenueFcfa: number;
  amountDueProfessionalsFcfa: number;
  refundedCount: number;
  refundedFcfa: number;
  pendingCount: number;
  failedCount: number;
  currency: string;
  series?: AdminFinanceDay[];
};

export type AdminFinanceFilters = {
  from?: string;
  to?: string;
  organizerId?: string;
  status?: 'paid' | 'refunded';
};

/** Admin uniquement — assert_permission('admin.global') vérifié côté serveur. */
export async function fetchAdminFinanceOverview(
  filters: AdminFinanceFilters = {},
): Promise<AdminFinanceOverview> {
  const { data, error } = await (
    supabase.rpc as (
      fn: string,
      args: Record<string, string | undefined>,
    ) => ReturnType<typeof supabase.rpc>
  )('get_admin_finance_overview', {
    p_from: filters.from,
    p_to: filters.to,
    p_organizer_id: filters.organizerId,
    p_status: filters.status,
  });

  if (error) throw error;
  const row = (data ?? {}) as Record<string, unknown>;
  return {
    periodFrom: String(row.periodFrom ?? ''),
    periodTo: String(row.periodTo ?? ''),
    volume: Number(row.volume ?? 0),
    grossFcfa: Number(row.grossFcfa ?? 0),
    visitorFeeFcfa: Number(row.visitorFeeFcfa ?? 0),
    commissionFcfa: Number(row.commissionFcfa ?? 0),
    paytechFeeFcfa: Number(row.paytechFeeFcfa ?? 0),
    netInvoraRevenueFcfa: Number(row.netInvoraRevenueFcfa ?? 0),
    amountDueProfessionalsFcfa: Number(row.amountDueProfessionalsFcfa ?? 0),
    refundedCount: Number(row.refundedCount ?? 0),
    refundedFcfa: Number(row.refundedFcfa ?? 0),
    pendingCount: Number(row.pendingCount ?? 0),
    failedCount: Number(row.failedCount ?? 0),
    currency: String(row.currency ?? 'XOF'),
    series: Array.isArray(row.series)
      ? (row.series as Record<string, unknown>[]).map((s) => ({
          day: String(s.day ?? ''),
          volume: Number(s.volume ?? 0),
          grossFcfa: Number(s.grossFcfa ?? 0),
          commissionFcfa: Number(s.commissionFcfa ?? 0),
          venueFcfa: Number(s.venueFcfa ?? 0),
          paytechFcfa: Number(s.paytechFcfa ?? 0),
        }))
      : [],
  };
}

export type OrganizerFinanceFilterOption = { organizerId: string; label: string };

export async function fetchOrganizersForFinanceFilter(): Promise<OrganizerFinanceFilterOption[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, never>) => ReturnType<typeof supabase.rpc>
  )('list_organizers_for_admin_finance_filter', {});
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map((row) => ({
    organizerId: String(row.organizer_id ?? row.organizerId),
    label: String(row.label ?? ''),
  }));
}

export type OrganizerSubscriptionStatus = 'active' | 'past_due' | 'cancelled' | 'expired' | 'inactive';

/** Admin uniquement — ne supprime jamais l'abonnement, change seulement son statut. */
export async function setOrganizerSubscriptionStatus(
  organizerId: string,
  status: OrganizerSubscriptionStatus,
): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, string>) => ReturnType<typeof supabase.rpc>
  )('set_organizer_subscription_status', { p_organizer_id: organizerId, p_status: status });
  if (error) throw error;
}

export type AdminTransactionRow = {
  settlementId: string;
  transactionId: string;
  paymentId: string | null;
  referenceCode: string | null;
  buyerName: string | null;
  organizerId: string;
  establishmentName: string | null;
  eventId: string;
  eventTitle: string;
  ticketTypeName: string | null;
  productKind: string | null;
  quantity: number;
  ticketPriceFcfa: number;
  visitorFeeFcfa: number;
  grossFcfa: number;
  invoraCommissionFcfa: number;
  paytechFeeFcfa: number | null;
  venueAmountFcfa: number | null;
  paymentStatus: string;
  frozenAt: string;
};

export type AdminTransactionFilters = {
  from?: string;
  to?: string;
  organizerId?: string;
  eventId?: string;
  status?: 'paid' | 'refunded';
  minAmountFcfa?: number;
  maxAmountFcfa?: number;
};

/** Admin uniquement — section "Transactions". Source unique : finance_settlements. */
export async function fetchTransactionsAdmin(
  filters: AdminTransactionFilters = {},
  limit = 50,
  offset = 0,
): Promise<AdminTransactionRow[]> {
  const { data, error } = await (
    supabase.rpc as (
      fn: string,
      args: Record<string, string | number | undefined>,
    ) => ReturnType<typeof supabase.rpc>
  )('list_transactions_admin', {
    p_from: filters.from,
    p_to: filters.to,
    p_organizer_id: filters.organizerId,
    p_event_id: filters.eventId,
    p_status: filters.status,
    p_min_amount_fcfa: filters.minAmountFcfa,
    p_max_amount_fcfa: filters.maxAmountFcfa,
    p_limit: limit,
    p_offset: offset,
  });
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map((row) => ({
    settlementId: String(row.settlement_id),
    transactionId: String(row.transaction_id),
    paymentId: row.payment_id != null ? String(row.payment_id) : null,
    referenceCode: (row.reference_code as string | null) ?? null,
    buyerName: (row.buyer_name as string | null) ?? null,
    organizerId: String(row.organizer_id),
    establishmentName: (row.establishment_name as string | null) ?? null,
    eventId: String(row.event_id),
    eventTitle: String(row.event_title ?? ''),
    ticketTypeName: (row.ticket_type_name as string | null) ?? null,
    productKind: (row.product_kind as string | null) ?? null,
    quantity: Number(row.quantity ?? 1),
    ticketPriceFcfa: Number(row.ticket_price_fcfa ?? 0),
    visitorFeeFcfa: Number(row.visitor_fee_fcfa ?? 0),
    grossFcfa: Number(row.gross_fcfa ?? 0),
    invoraCommissionFcfa: Number(row.invora_commission_fcfa ?? 0),
    paytechFeeFcfa: row.paytech_fee_fcfa == null ? null : Number(row.paytech_fee_fcfa),
    venueAmountFcfa: row.venue_amount_fcfa == null ? null : Number(row.venue_amount_fcfa),
    paymentStatus: String(row.payment_status ?? ''),
    frozenAt: String(row.frozen_at ?? ''),
  }));
}

export type AdminRefundRow = {
  refundId: string;
  transactionId: string;
  eventTitle: string;
  establishmentName: string | null;
  amountFcfa: number;
  reason: string | null;
  isPartial: boolean;
  status: string;
  requestedByName: string | null;
  createdAt: string;
};

/** Admin uniquement — section "Remboursements". Réutilise la table refunds telle quelle. */
export async function fetchRefundsAdmin(limit = 50, offset = 0): Promise<AdminRefundRow[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, number>) => ReturnType<typeof supabase.rpc>
  )('list_refunds_admin', { p_limit: limit, p_offset: offset });
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map((row) => ({
    refundId: String(row.refund_id),
    transactionId: String(row.transaction_id),
    eventTitle: String(row.event_title ?? ''),
    establishmentName: (row.establishment_name as string | null) ?? null,
    amountFcfa: Number(row.amount_fcfa ?? 0),
    reason: (row.reason as string | null) ?? null,
    isPartial: Boolean(row.is_partial),
    status: String(row.status ?? ''),
    requestedByName: (row.requested_by_name as string | null) ?? null,
    createdAt: String(row.created_at ?? ''),
  }));
}

export const financeService = {
  inviterQuote: fetchInviterPricingQuote,
  vendreQuote: fetchVendrePricingQuote,
  organizerBalance: fetchOrganizerBalance,
  organizerLedger: fetchOrganizerLedger,
  organizerPayouts: fetchOrganizerPayouts,
  report: fetchFinanceReport,
  requestPayout: requestOrganizerPayout,
  salesSummary: fetchOrganizerSalesSummary,
  setProfessionalPlan: setOrganizerProfessionalPlan,
  adminOverview: fetchAdminFinanceOverview,
  adminOrganizerFilterOptions: fetchOrganizersForFinanceFilter,
  setSubscriptionStatus: setOrganizerSubscriptionStatus,
  adminTransactions: fetchTransactionsAdmin,
  adminRefunds: fetchRefundsAdmin,
};

export type AdminPayoutRow = {
  kind: 'organizer' | 'partner';
  id: string;
  amountFcfa: number;
  status: string;
  requestedAt: string;
  displayName?: string;
};

export async function fetchPendingPayoutsAdmin(): Promise<AdminPayoutRow[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('list_pending_payouts_admin', { p_scope: 'all' });

  if (error) throw error;
  const payload = (data ?? {}) as {
    organizer?: Record<string, unknown>[];
    partner?: Record<string, unknown>[];
  };
  const org = (payload.organizer ?? []).map((r) => ({
    kind: 'organizer' as const,
    id: String(r.id),
    amountFcfa: Number(r.amountFcfa ?? 0),
    status: String(r.status ?? 'pending'),
    requestedAt: String(r.requestedAt ?? ''),
    displayName: r.organizerName != null ? String(r.organizerName) : undefined,
  }));
  const partner = (payload.partner ?? []).map((r) => ({
    kind: 'partner' as const,
    id: String(r.id),
    amountFcfa: Number(r.amountFcfa ?? 0),
    status: String(r.status ?? 'pending'),
    requestedAt: String(r.requestedAt ?? ''),
    displayName: r.partnerName != null ? String(r.partnerName) : undefined,
  }));
  return [...org, ...partner];
}

export async function reviewOrganizerPayout(
  requestId: string,
  action: 'approve' | 'reject',
  note?: string,
): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('review_organizer_payout', {
    p_request_id: requestId,
    p_action: action,
    p_note: note ?? null,
  });
  if (error) throw error;
}

export async function markOrganizerPayoutPaid(requestId: string, providerRef?: string): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('mark_organizer_payout_paid', {
    p_request_id: requestId,
    p_provider_ref: providerRef ?? null,
  });
  if (error) throw error;
}

export async function reviewPartnerWithdrawal(
  requestId: string,
  action: 'approve' | 'reject',
  note?: string,
): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('review_partner_withdrawal', {
    p_request_id: requestId,
    p_action: action,
    p_note: note ?? null,
  });
  if (error) throw error;
}

export async function markPartnerWithdrawalPaid(requestId: string, providerRef?: string): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('mark_partner_withdrawal_paid', {
    p_request_id: requestId,
    p_provider_ref: providerRef ?? null,
  });
  if (error) throw error;
}
