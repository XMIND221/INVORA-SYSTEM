import { supabase } from '@/lib/supabase';
import { formatNetworkError } from '@/lib/format-network-error';
import { getSupabaseMessage, isRpcMissing } from '@/lib/supabase-errors';
import type { InvoraCreditBalance } from '@/lib/invora-credits';

export type CreditPack = {
  id: string;
  credits: number;
  priceFcfa: number;
  label: string;
  description: string | null;
  sortOrder: number;
};

export type CreditPurchaseRecord = {
  id: string;
  credits: number;
  amountFcfa: number;
  currency: string;
  status: string;
  providerId: string;
  refCommand: string;
  paidAt: string | null;
  createdAt: string;
  packLabel: string | null;
  paymentMethod: string | null;
};

export type PaytechCreditAdminDashboard = {
  paymentsToday: number;
  paymentsMonth: number;
  revenueTodayFcfa: number;
  revenueMonthFcfa: number;
  successfulMonth: number;
  failedMonth: number;
  creditsSoldToday: number;
  creditsSoldMonth: number;
  currency: string;
};

export type CreditLedgerEntry = {
  id: string;
  txType: string;
  credits: number;
  balanceAfter: number;
  createdAt: string;
};

export type CreditPurchaseInitResult = {
  paymentTransactionId: string;
  checkoutUrl: string;
  refCommand: string;
  credits: number;
  amountFcfa: number;
  currency: string;
};

function mapPack(row: Record<string, unknown>): CreditPack {
  return {
    id: String(row.id),
    credits: Number(row.credits),
    priceFcfa: Number(row.price_fcfa),
    label: String(row.label),
    description: row.description != null ? String(row.description) : null,
    sortOrder: Number(row.sort_order ?? 0),
  };
}

export async function listCreditPacks(): Promise<CreditPack[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string) => ReturnType<typeof supabase.rpc>
  )('list_credit_packs');

  if (error) {
    if (isRpcMissing(error)) return [];
    throw new Error(getSupabaseMessage(error));
  }

  if (!Array.isArray(data)) return [];
  return (data as Record<string, unknown>[]).map(mapPack);
}

export async function fetchCreditWalletSummary(): Promise<InvoraCreditBalance | null> {
  const { data, error } = await (
    supabase.rpc as (fn: string) => ReturnType<typeof supabase.rpc>
  )('get_credit_wallet_summary');

  if (error) {
    if (isRpcMissing(error)) return null;
    throw new Error(getSupabaseMessage(error));
  }

  if (!data || typeof data !== 'object') return null;
  const row = data as Record<string, unknown>;
  return {
    purchased: Number(row.purchased ?? 0),
    used: Number(row.used ?? 0),
    reserved: Number(row.reserved ?? 0),
    remaining: Number(row.remaining ?? 0),
    canClaimTestCredits: row.canClaimTestCredits === true,
  };
}

export type TestCreditClaimResult = {
  credits: number;
  balanceAfter: number;
};

/** Recharge QA — RPC claim_test_credits (comptes test uniquement). */
export async function claimTestCredits(quantity: number): Promise<TestCreditClaimResult> {
  const credits = Math.max(1, Math.min(500, Math.floor(quantity)));
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('claim_test_credits', { p_credits: credits });

  if (error) throw new Error(formatNetworkError(getSupabaseMessage(error)));
  if (!data || typeof data !== 'object') {
    throw new Error('Recharge test indisponible.');
  }
  const row = data as Record<string, unknown>;
  if (row.ok !== true) {
    throw new Error(formatNetworkError(String(row.error ?? 'credit_purchase_failed')));
  }
  return {
    credits: Number(row.credits ?? credits),
    balanceAfter: Number(row.balanceAfter ?? 0),
  };
}

export async function listCreditPurchaseHistory(limit = 20): Promise<CreditPurchaseRecord[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('list_credit_purchase_history', { p_limit: limit });

  if (error) {
    if (isRpcMissing(error)) return [];
    throw new Error(getSupabaseMessage(error));
  }

  if (!Array.isArray(data)) return [];
  return (data as Record<string, unknown>[]).map((row) => ({
    id: String(row.id),
    credits: Number(row.credits),
    amountFcfa: Number(row.amount_fcfa),
    currency: String(row.currency ?? 'XOF'),
    status: String(row.status),
    providerId: String(row.provider_id),
    refCommand: String(row.ref_command),
    paidAt: row.paid_at ? String(row.paid_at) : null,
    createdAt: String(row.created_at),
    packLabel: row.pack_label ? String(row.pack_label) : null,
    paymentMethod: row.payment_method ? String(row.payment_method) : null,
  }));
}

export async function fetchPaytechCreditAdminDashboard(): Promise<PaytechCreditAdminDashboard | null> {
  const { data, error } = await (
    supabase.rpc as (fn: string) => ReturnType<typeof supabase.rpc>
  )('get_paytech_credit_admin_dashboard');

  if (error) {
    if (isRpcMissing(error)) return null;
    throw new Error(getSupabaseMessage(error));
  }

  if (!data || typeof data !== 'object') return null;
  const row = data as Record<string, unknown>;
  return {
    paymentsToday: Number(row.paymentsToday ?? 0),
    paymentsMonth: Number(row.paymentsMonth ?? 0),
    revenueTodayFcfa: Number(row.revenueTodayFcfa ?? 0),
    revenueMonthFcfa: Number(row.revenueMonthFcfa ?? 0),
    successfulMonth: Number(row.successfulMonth ?? 0),
    failedMonth: Number(row.failedMonth ?? 0),
    creditsSoldToday: Number(row.creditsSoldToday ?? 0),
    creditsSoldMonth: Number(row.creditsSoldMonth ?? 0),
    currency: String(row.currency ?? 'XOF'),
  };
}

export async function listCreditTransactions(limit = 10): Promise<CreditLedgerEntry[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('list_credit_transactions', { p_limit: limit });

  if (error) {
    if (isRpcMissing(error)) return [];
    throw new Error(getSupabaseMessage(error));
  }

  if (!Array.isArray(data)) return [];
  return (data as Record<string, unknown>[]).map((row) => ({
    id: String(row.id),
    txType: String(row.tx_type),
    credits: Number(row.credits),
    balanceAfter: Number(row.balance_after),
    createdAt: String(row.created_at),
  }));
}

export async function initiateCreditPurchase(
  packId: string,
  referralCode?: string,
): Promise<CreditPurchaseInitResult> {
  return initiateCreditCheckout({ packId, referralCode });
}

/** Achat libre : quantité totale de crédits (1 crédit = 1 accès). */
export async function initiateCreditPurchaseByQuantity(
  quantity: number,
  referralCode?: string,
): Promise<CreditPurchaseInitResult> {
  return initiateCreditCheckout({ quantity, referralCode });
}

async function initiateCreditCheckout(body: {
  packId?: string;
  quantity?: number;
  referralCode?: string;
}): Promise<CreditPurchaseInitResult> {
  try {
    const { data, error } = await supabase.functions.invoke('credit-purchase-initiate', {
      body,
    });

    if (error) {
      throw new Error(formatNetworkError(error.message || 'credit_purchase_failed'));
    }
    if (!data?.checkoutUrl) {
      throw new Error(formatNetworkError(String(data?.error ?? 'credit_purchase_failed')));
    }

    return {
      paymentTransactionId: String(data.paymentTransactionId),
      checkoutUrl: String(data.checkoutUrl),
      refCommand: String(data.refCommand),
      credits: Number(data.credits),
      amountFcfa: Number(data.amountFcfa),
      currency: String(data.currency ?? 'XOF'),
    };
  } catch (err) {
    if (err instanceof Error) {
      throw new Error(formatNetworkError(err.message));
    }
    throw new Error(formatNetworkError('Network request failed'));
  }
}

export async function getCreditPurchaseStatus(paymentTransactionId: string): Promise<{
  id: string;
  status: string;
  credits: number;
  amountFcfa: number;
  paidAt: string | null;
}> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_credit_purchase_status', { p_payment_transaction_id: paymentTransactionId });

  if (error) throw new Error(formatNetworkError(getSupabaseMessage(error)));
  if (!data || typeof data !== 'object') {
    throw new Error('Statut de paiement indisponible.');
  }
  const row = data as Record<string, unknown>;
  return {
    id: String(row.id),
    status: String(row.status),
    credits: Number(row.credits),
    amountFcfa: Number(row.amountFcfa),
    paidAt: row.paidAt ? String(row.paidAt) : null,
  };
}
