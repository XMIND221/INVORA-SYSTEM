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

export const financeService = {
  inviterQuote: fetchInviterPricingQuote,
  vendreQuote: fetchVendrePricingQuote,
  organizerBalance: fetchOrganizerBalance,
  organizerLedger: fetchOrganizerLedger,
  organizerPayouts: fetchOrganizerPayouts,
  report: fetchFinanceReport,
  requestPayout: requestOrganizerPayout,
};
