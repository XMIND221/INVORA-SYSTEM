import { supabase } from '@/lib/supabase';

export type PartnerWithdrawalRow = {
  id: string;
  amountFcfa: number;
  status: string;
  requestedAt: string;
  processedAt?: string | null;
};

export async function fetchPartnerWithdrawals(
  partnerId: string,
): Promise<PartnerWithdrawalRow[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('list_partner_withdrawals', { p_partner_id: partnerId });

  if (error) throw error;
  const payload = data as unknown;
  const rows = Array.isArray(payload)
    ? payload
    : payload && typeof payload === 'object' && Array.isArray((payload as { rows?: unknown }).rows)
      ? (payload as { rows: unknown[] }).rows
      : [];
  return rows.map((raw) => {
    const row = raw as Record<string, unknown>;
    return {
      id: String(row.id ?? ''),
      amountFcfa: Number(row.amountFcfa ?? row.amount_fcfa ?? 0),
      status: String(row.status ?? 'pending'),
      requestedAt: String(row.requestedAt ?? row.requested_at ?? ''),
      processedAt:
        row.processedAt != null
          ? String(row.processedAt)
          : row.processed_at != null
            ? String(row.processed_at)
            : null,
    };
  });
}

export async function createPartnerWithdrawalRequest(
  partnerId: string,
  amountFcfa: number,
): Promise<string> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('create_partner_withdrawal_request', {
    p_partner_id: partnerId,
    p_amount_fcfa: amountFcfa,
  });

  if (error) throw error;
  return String(data ?? '');
}
