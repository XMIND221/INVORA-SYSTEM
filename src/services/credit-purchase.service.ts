import { supabase } from '@/supabase/client';

export type CreditPack = {
  id: string;
  credits: number;
  priceFcfa: number;
  label: string;
  description: string | null;
  sortOrder: number;
};

export type InvoraCreditBalance = {
  purchased: number;
  used: number;
  remaining: number;
  canClaimTestCredits?: boolean;
};

export type CreditPurchaseRecord = {
  id: string;
  credits: number;
  amountFcfa: number;
  currency: string;
  status: string;
  refCommand: string;
  paidAt: string | null;
  createdAt: string;
  packLabel: string | null;
  paymentMethod: string | null;
};

export type CreditLedgerEntry = {
  id: string;
  txType: string;
  credits: number;
  balanceAfter: number;
  createdAt: string;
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
  if (error) throw new Error(error.message);
  if (!Array.isArray(data)) return [];
  return (data as Record<string, unknown>[]).map(mapPack);
}

export async function fetchCreditWalletSummary(): Promise<InvoraCreditBalance | null> {
  const { data, error } = await (
    supabase.rpc as (fn: string) => ReturnType<typeof supabase.rpc>
  )('get_credit_wallet_summary');
  if (error) return null;
  if (!data || typeof data !== 'object') return null;
  const row = data as Record<string, unknown>;
  return {
    purchased: Number(row.purchased ?? 0),
    used: Number(row.used ?? 0),
    remaining: Number(row.remaining ?? 0),
    canClaimTestCredits: row.canClaimTestCredits === true,
  };
}

export async function claimTestCredits(quantity: number): Promise<{
  credits: number;
  balanceAfter: number;
}> {
  const credits = Math.max(1, Math.min(500, Math.floor(quantity)));
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('claim_test_credits', { p_credits: credits });
  if (error) throw new Error(error.message);
  if (!data || typeof data !== 'object') throw new Error('Recharge test indisponible.');
  const row = data as Record<string, unknown>;
  if (row.ok !== true) throw new Error(String(row.error ?? 'credit_purchase_failed'));
  return {
    credits: Number(row.credits ?? credits),
    balanceAfter: Number(row.balanceAfter ?? 0),
  };
}

export async function listCreditTransactions(limit = 20): Promise<CreditLedgerEntry[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('list_credit_transactions', { p_limit: limit });
  if (error) return [];
  if (!Array.isArray(data)) return [];
  return (data as Record<string, unknown>[]).map((row) => ({
    id: String(row.id),
    txType: String(row.tx_type),
    credits: Number(row.credits),
    balanceAfter: Number(row.balance_after),
    createdAt: String(row.created_at),
  }));
}

export async function listCreditPurchaseHistory(limit = 20): Promise<CreditPurchaseRecord[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('list_credit_purchase_history', { p_limit: limit });
  if (error) throw new Error(error.message);
  if (!Array.isArray(data)) return [];
  return (data as Record<string, unknown>[]).map((row) => ({
    id: String(row.id),
    credits: Number(row.credits),
    amountFcfa: Number(row.amount_fcfa),
    currency: String(row.currency ?? 'XOF'),
    status: String(row.status),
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
  if (error) return null;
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

export async function initiateCreditPurchase(
  packId: string,
  referralCode?: string,
): Promise<{
  paymentTransactionId: string;
  checkoutUrl: string;
  credits: number;
  amountFcfa: number;
}> {
  const { data, error } = await supabase.functions.invoke('credit-purchase-initiate', {
    body: { packId, referralCode: referralCode?.trim() || undefined },
  });
  if (error) throw new Error(error.message);
  if (!data?.checkoutUrl) throw new Error(String(data?.error ?? 'credit_purchase_failed'));
  return {
    paymentTransactionId: String(data.paymentTransactionId),
    checkoutUrl: String(data.checkoutUrl),
    credits: Number(data.credits),
    amountFcfa: Number(data.amountFcfa),
  };
}

export async function getCreditPurchaseStatus(paymentTransactionId: string) {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_credit_purchase_status', { p_payment_transaction_id: paymentTransactionId });
  if (error) throw new Error(error.message);
  const row = data as Record<string, unknown>;
  return {
    status: String(row.status),
    credits: Number(row.credits),
  };
}

export function formatFcfa(amount: number): string {
  return `${Math.round(amount).toLocaleString('fr-FR')} FCFA`;
}

export function formatPaymentMethodLabel(method: string | null | undefined): string {
  if (!method?.trim()) return 'Bictorys';
  const normalized = method.trim().toLowerCase();
  if (normalized.includes('wave')) return 'Wave';
  if (normalized.includes('orange') || normalized.includes('om')) return 'Orange Money';
  if (normalized.includes('card') || normalized.includes('carte') || normalized.includes('visa')) {
    return 'Carte bancaire';
  }
  if (normalized === 'paytech' || normalized === 'bictorys') return 'Bictorys';
  return method.trim();
}
