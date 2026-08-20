import { supabase } from '@/lib/supabase';
import type { InviterPricingQuote, PartnerCommissionQuote, VendrePricingQuote } from '@/types/finance';

export async function fetchInviterPricingQuote(
  quantity: number,
  existingCount = 0,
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
    visitorFeeFcfa: Number(row.visitorFeeFcfa ?? 0),
    visitorTotalFcfa: Number(row.visitorTotalFcfa ?? 0),
    venueCommissionFcfa: Number(row.venueCommissionFcfa ?? 0),
    venueNetFcfa: Number(row.venueNetFcfa ?? 0),
    invoraGrossFcfa: Number(row.invoraGrossFcfa ?? 0),
    invoraNetFcfa: row.invoraNetFcfa != null ? Number(row.invoraNetFcfa) : undefined,
    commissionFcfa: Number(row.commissionFcfa ?? 0),
    organizerNetFcfa: Number(row.organizerNetFcfa ?? 0),
    commissionPerTicketFcfa: Number(row.commissionPerTicketFcfa ?? 0),
    currency: String(row.currency ?? 'XOF'),
  };
}

export type FinanceReportRow = {
  at: string;
  reference?: string;
  universe?: string;
  grossFcfa?: number;
  invoraCommissionFcfa?: number;
  partnerCommissionFcfa?: number;
  organizerNetFcfa?: number;
  commissionFcfa?: number;
  status?: string;
};

export async function fetchFinanceReport(
  scope: 'organizer' | 'partner' | 'invora',
  eventId?: string,
): Promise<{ rows: FinanceReportRow[] }> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_finance_report', { p_scope: scope, p_event_id: eventId ?? null });

  if (error) throw error;
  const payload = (data ?? {}) as { rows?: Record<string, unknown>[] };
  const rows = (Array.isArray(payload.rows) ? payload.rows : []).map((raw) => ({
    at: String(raw.at ?? ''),
    reference: raw.reference != null ? String(raw.reference) : undefined,
    universe: raw.universe != null ? String(raw.universe) : undefined,
    grossFcfa: raw.gross_fcfa != null ? Number(raw.gross_fcfa) : undefined,
    invoraCommissionFcfa:
      raw.invora_commission_fcfa != null ? Number(raw.invora_commission_fcfa) : undefined,
    partnerCommissionFcfa:
      raw.partner_commission_fcfa != null ? Number(raw.partner_commission_fcfa) : undefined,
    organizerNetFcfa:
      raw.organizer_net_fcfa != null ? Number(raw.organizer_net_fcfa) : undefined,
    commissionFcfa: raw.commission_fcfa != null ? Number(raw.commission_fcfa) : undefined,
    status: raw.status != null ? String(raw.status) : undefined,
  }));
  return { rows };
}

export async function fetchOrganizerProfessionalPlan(): Promise<{
  code: string;
  monthlyPriceFcfa: number;
  commissionRate: number;
} | null> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  const uid = userData.user?.id;
  if (!uid) return null;

  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_organizer_plan', { p_organizer_id: uid });

  if (error) throw error;
  if (!data || typeof data !== 'object') return null;
  const row = data as Record<string, unknown>;
  return {
    code: String(row.code ?? 'pro'),
    monthlyPriceFcfa: Number(row.monthly_price_fcfa ?? 30000),
    commissionRate: Number(row.commission_rate ?? 0.04),
  };
}

export type OrganizerBalanceSummary = {
  availableFcfa: number;
  pendingFcfa: number;
  withdrawnFcfa: number;
  currency: string;
};

export async function fetchOrganizerBalanceSummary(
  organizerId?: string,
): Promise<OrganizerBalanceSummary> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_organizer_balance_summary', { p_organizer_id: organizerId ?? null });

  if (error) throw error;
  const row = (data ?? {}) as Record<string, unknown>;
  return {
    availableFcfa: Number(row.availableFcfa ?? row.available_fcfa ?? 0),
    pendingFcfa: Number(row.pendingFcfa ?? row.pending_fcfa ?? 0),
    withdrawnFcfa: Number(row.withdrawnFcfa ?? row.withdrawn_fcfa ?? 0),
    currency: String(row.currency ?? 'XOF'),
  };
}

export async function fetchPartnerCommissionQuote(
  universe: 'inviter' | 'vendre',
  metric: number,
): Promise<PartnerCommissionQuote> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('calculate_partner_commission', { p_universe: universe, p_metric: metric });

  if (error) throw error;
  const row = (Array.isArray(data) ? data[0] : data) as Record<string, unknown> | null;
  if (!row) throw new Error('commission_empty');

  return {
    universe,
    metric,
    commissionFcfa: Number(row.commission_fcfa ?? 0),
  };
}

export type OrganizerFinanceDashboard = {
  availableFcfa: number;
  pendingFcfa: number;
  withdrawnFcfa: number;
  revenueFcfa: number;
  invoraCommissionFcfa: number;
  partnerCommissionFcfa: number;
  settlementCount: number;
  vendreCount: number;
  inviterCount: number;
  currency: string;
};

export async function fetchOrganizerFinanceDashboard(
  organizerId?: string,
): Promise<OrganizerFinanceDashboard> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_organizer_finance_dashboard', { p_organizer_id: organizerId ?? null });

  if (error) throw error;
  const row = (data ?? {}) as Record<string, unknown>;
  const balance = (row.balance ?? {}) as Record<string, unknown>;
  const stats = (row.stats ?? {}) as Record<string, unknown>;

  return {
    availableFcfa: Number(balance.availableFcfa ?? balance.available_fcfa ?? 0),
    pendingFcfa: Number(balance.pendingFcfa ?? balance.pending_fcfa ?? 0),
    withdrawnFcfa: Number(balance.withdrawnFcfa ?? balance.withdrawn_fcfa ?? 0),
    revenueFcfa: Number(stats.revenueFcfa ?? stats.revenue_fcfa ?? 0),
    invoraCommissionFcfa: Number(stats.invoraCommissionFcfa ?? stats.invora_commission_fcfa ?? 0),
    partnerCommissionFcfa: Number(stats.partnerCommissionFcfa ?? stats.partner_commission_fcfa ?? 0),
    settlementCount: Number(stats.settlementCount ?? stats.settlement_count ?? 0),
    vendreCount: Number(stats.vendreCount ?? stats.vendre_count ?? 0),
    inviterCount: Number(stats.inviterCount ?? stats.inviter_count ?? 0),
    currency: String(row.currency ?? 'XOF'),
  };
}

export type PayoutRequestRow = {
  id: string;
  amountFcfa: number;
  status: string;
  requestedAt: string;
  processedAt?: string | null;
};

export async function fetchOrganizerPayoutRequests(
  limit = 50,
  offset = 0,
): Promise<{ rows: PayoutRequestRow[]; total: number }> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('list_organizer_payout_requests', { p_limit: limit, p_offset: offset });

  if (error) throw error;
  const payload = (data ?? {}) as { rows?: Record<string, unknown>[]; total?: number };
  const rows = (Array.isArray(payload.rows) ? payload.rows : []).map((raw) => ({
    id: String(raw.id ?? ''),
    amountFcfa: Number(raw.amountFcfa ?? raw.amount_fcfa ?? 0),
    status: String(raw.status ?? 'pending'),
    requestedAt: String(raw.requestedAt ?? raw.requested_at ?? ''),
    processedAt:
      raw.processedAt != null
        ? String(raw.processedAt)
        : raw.processed_at != null
          ? String(raw.processed_at)
          : null,
  }));
  return { rows, total: Number(payload.total ?? rows.length) };
}

export async function createOrganizerPayoutRequest(amountFcfa: number): Promise<string> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('create_organizer_payout_request', { p_amount_fcfa: amountFcfa });

  if (error) throw error;
  return String(data ?? '');
}

export type FinancialLedgerRow = {
  id: string;
  eventId?: string;
  transactionId?: string;
  amountFcfa: number;
  currency: string;
  entryType: string;
  source: string;
  destination: string;
  pricingVersion?: string;
  commissionVersion?: string;
  createdAt: string;
};

export async function fetchFinancialLedger(
  scope: 'organizer' | 'partner' = 'organizer',
  limit = 50,
  offset = 0,
): Promise<{ rows: FinancialLedgerRow[]; total: number }> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_financial_ledger', { p_scope: scope, p_limit: limit, p_offset: offset });

  if (error) throw error;
  const payload = (data ?? {}) as { rows?: Record<string, unknown>[]; total?: number };
  const rows = (Array.isArray(payload.rows) ? payload.rows : []).map((raw) => ({
    id: String(raw.id ?? ''),
    eventId: raw.eventId != null ? String(raw.eventId) : raw.event_id != null ? String(raw.event_id) : undefined,
    transactionId:
      raw.transactionId != null
        ? String(raw.transactionId)
        : raw.transaction_id != null
          ? String(raw.transaction_id)
          : undefined,
    amountFcfa: Number(raw.amountFcfa ?? raw.amount_fcfa ?? 0),
    currency: String(raw.currency ?? 'XOF'),
    entryType: String(raw.entryType ?? raw.entry_type ?? ''),
    source: String(raw.source ?? ''),
    destination: String(raw.destination ?? ''),
    pricingVersion:
      raw.pricingVersion != null
        ? String(raw.pricingVersion)
        : raw.pricing_version != null
          ? String(raw.pricing_version)
          : undefined,
    commissionVersion:
      raw.commissionVersion != null
        ? String(raw.commissionVersion)
        : raw.commission_version != null
          ? String(raw.commission_version)
          : undefined,
    createdAt: String(raw.createdAt ?? raw.created_at ?? ''),
  }));
  return { rows, total: Number(payload.total ?? rows.length) };
}
