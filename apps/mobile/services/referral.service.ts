import { supabase } from '@/lib/supabase';
import { formatNetworkError } from '@/lib/format-network-error';
import { getSupabaseMessage, isRpcMissing } from '@/lib/supabase-errors';
import { formatReferralError, type ReferralCategory } from '@/lib/referral';

export type ReferralQuote = {
  quantity: number;
  unitPriceFcfa: number;
  catalogFcfa: number;
  discountBps: number;
  discountFcfa: number;
  paidFcfa: number;
  commissionFcfa: number;
  partnerId: string | null;
  partnerCode: string | null;
  locked: boolean;
};

export type ReferralApplicationPayload = {
  category: ReferralCategory;
  activityName: string;
  activityCity: string;
  activityPhone: string;
  activityEmail: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  proofNote?: string;
  payoutMethod?: string;
  payoutContact?: string;
};

function asRecord(data: unknown): Record<string, unknown> | null {
  return data && typeof data === 'object' ? (data as Record<string, unknown>) : null;
}

export async function quoteReferralCreditPurchase(
  quantity: number,
  referralCode?: string,
): Promise<ReferralQuote | null> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('quote_referral_credit_purchase', {
    p_quantity: quantity,
    p_referral_code: referralCode?.trim() || null,
  });
  if (error) {
    if (isRpcMissing(error)) return null;
    throw new Error(formatNetworkError(getSupabaseMessage(error)));
  }
  const row = asRecord(data);
  if (!row) return null;
  return {
    quantity: Number(row.quantity ?? quantity),
    unitPriceFcfa: Number(row.unitPriceFcfa ?? 0),
    catalogFcfa: Number(row.catalogFcfa ?? 0),
    discountBps: Number(row.discountBps ?? 0),
    discountFcfa: Number(row.discountFcfa ?? 0),
    paidFcfa: Number(row.paidFcfa ?? 0),
    commissionFcfa: Number(row.commissionFcfa ?? 0),
    partnerId: row.partnerId ? String(row.partnerId) : null,
    partnerCode: row.partnerCode ? String(row.partnerCode) : null,
    locked: row.locked === true,
  };
}

export async function submitReferralApplication(payload: ReferralApplicationPayload): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('submit_referral_application', {
    p_category: payload.category,
    p_activity_name: payload.activityName,
    p_activity_city: payload.activityCity,
    p_activity_phone: payload.activityPhone,
    p_activity_email: payload.activityEmail,
    p_first_name: payload.firstName,
    p_last_name: payload.lastName,
    p_phone: payload.phone,
    p_email: payload.email,
    p_proof_note: payload.proofNote ?? null,
    p_payout_method: payload.payoutMethod ?? null,
    p_payout_contact: payload.payoutContact ?? null,
  });
  if (error) {
    throw new Error(formatReferralError(formatNetworkError(getSupabaseMessage(error))));
  }
}

export async function getMyReferralApplication(): Promise<Record<string, unknown> | null> {
  const { data, error } = await (
    supabase.rpc as (fn: string) => ReturnType<typeof supabase.rpc>
  )('get_my_referral_application');
  if (error) {
    if (isRpcMissing(error)) return null;
    throw new Error(formatNetworkError(getSupabaseMessage(error)));
  }
  return asRecord(data);
}

export async function getMyReferralDashboard(): Promise<Record<string, unknown> | null> {
  const { data, error } = await (
    supabase.rpc as (fn: string) => ReturnType<typeof supabase.rpc>
  )('get_my_referral_dashboard');
  if (error) {
    if (isRpcMissing(error)) return null;
    throw new Error(formatNetworkError(getSupabaseMessage(error)));
  }
  return asRecord(data);
}

export async function requestReferralWithdrawal(amountFcfa: number): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('referral_request_withdrawal', { p_amount_fcfa: amountFcfa });
  if (error) throw new Error(formatNetworkError(getSupabaseMessage(error)));
}

export type ReferralPublicOffer = {
  valid: boolean;
  code?: string;
  activityName?: string;
  category?: string;
  discountFromPct?: number;
  discountToPct?: number;
};

export async function getPublicReferralOffer(code: string): Promise<ReferralPublicOffer> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_public_referral_offer', { p_code: code });
  if (error) {
    if (isRpcMissing(error)) return { valid: false };
    throw new Error(formatNetworkError(getSupabaseMessage(error)));
  }
  const row = asRecord(data);
  if (!row) return { valid: false };
  return {
    valid: row.valid === true,
    code: row.code ? String(row.code) : undefined,
    activityName: row.activityName ? String(row.activityName) : undefined,
    category: row.category ? String(row.category) : undefined,
    discountFromPct: Number(row.discountFromPct ?? 5),
    discountToPct: Number(row.discountToPct ?? 10),
  };
}

export async function acceptReferralCode(code: string): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('accept_referral_code', { p_code: code });
  if (error && !isRpcMissing(error)) {
    const msg = getSupabaseMessage(error).toLowerCase();
    if (msg.includes('own_code')) return;
    throw new Error(formatNetworkError(getSupabaseMessage(error)));
  }
}

export async function recordReferralClick(code: string): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('record_referral_click', { p_code: code });
  if (error && !isRpcMissing(error)) {
    throw new Error(formatNetworkError(getSupabaseMessage(error)));
  }
}
