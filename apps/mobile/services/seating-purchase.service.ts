import { formatNetworkError } from '@/lib/format-network-error';
import { supabase } from '@/lib/supabase';
import { getSupabaseMessage } from '@/lib/supabase-errors';

export type SeatingPurchaseInitResult = {
  paymentTransactionId: string;
  checkoutUrl: string | null;
  refCommand: string;
  amountFcfa: number;
  currency: string;
  alreadyPaid: boolean;
};

/** Initie le paiement PayTech 10 000 FCFA du plan de salle (un événement). */
export async function initiateSeatingPlanPurchase(eventId: string): Promise<SeatingPurchaseInitResult> {
  try {
    const { data, error } = await supabase.functions.invoke('seating-purchase-initiate', {
      body: { eventId },
    });

    if (error) {
      throw new Error(formatNetworkError(error.message || 'seating_purchase_failed'));
    }
    if (data?.error && !data?.paymentTransactionId) {
      throw new Error(formatNetworkError(String(data.error)));
    }

    return {
      paymentTransactionId: String(data.paymentTransactionId ?? ''),
      checkoutUrl: data.checkoutUrl ? String(data.checkoutUrl) : null,
      refCommand: String(data.refCommand ?? ''),
      amountFcfa: Number(data.amountFcfa ?? 0),
      currency: String(data.currency ?? 'XOF'),
      alreadyPaid: Boolean(data.alreadyPaid),
    };
  } catch (err) {
    if (err instanceof Error) throw new Error(formatNetworkError(err.message));
    throw new Error(formatNetworkError('Network request failed'));
  }
}

export async function getSeatingPurchaseStatus(paymentTransactionId: string): Promise<{
  id: string;
  status: string;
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
    amountFcfa: Number(row.amountFcfa),
    paidAt: row.paidAt ? String(row.paidAt) : null,
  };
}
