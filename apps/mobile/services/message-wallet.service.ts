import { formatNetworkError } from '@/lib/format-network-error';
import { supabase } from '@/lib/supabase';
import { getSupabaseMessage } from '@/lib/supabase-errors';

/** Messages WhatsApp « Prévenir les invités » : 1 message = 1 invité prévenu une fois. */

export type MessagePack = { code: string; messages: number; amountFcfa: number };

export type MessageWalletEntry = {
  id: string;
  delta: number;
  balanceAfter: number;
  reason: 'purchase' | 'broadcast' | 'refund_undelivered' | 'admin_adjust';
  note: string | null;
  at: string;
};

export type MessageWallet = {
  balance: number;
  packs: MessagePack[];
  history: MessageWalletEntry[];
};

export type BroadcastTemplate = 'time_change' | 'place_change' | 'cancellation' | 'starting_soon' | 'info';
export type BroadcastAudience = 'all' | 'not_arrived';

export type BroadcastHistoryItem = {
  id: string;
  template: BroadcastTemplate;
  message: string;
  audience: BroadcastAudience;
  queued: number;
  delivered: number;
  failed: number;
  cost: number;
  free: boolean;
  at: string;
};

export type BroadcastPreview = {
  eventId: string;
  eventTitle: string;
  audience: BroadcastAudience;
  recipients: number;
  withoutPhone: number;
  balance: number;
  cancellationFree: boolean;
  history: BroadcastHistoryItem[];
};

export type BroadcastResult = {
  broadcastId: string;
  queued: number;
  withoutPhone: number;
  cost: number;
  free: boolean;
  balance: number;
  message: string;
};

type Rpc = (fn: string, args?: Record<string, unknown>) => ReturnType<typeof supabase.rpc>;
const rpc: Rpc = (fn, args) => (supabase.rpc as unknown as Rpc).call(supabase, fn, args);

const ERRORS: Record<string, string> = {
  insufficient_message_balance: 'Solde de messages insuffisant. Achetez un pack pour prévenir tout le monde.',
  no_recipients: 'Aucun invité avec un numéro WhatsApp pour cet envoi.',
  too_many_broadcasts: 'Limite atteinte : 10 envois par événement sur 24 h.',
  links_not_allowed: 'Les liens ne sont pas autorisés dans le message libre.',
  message_required: 'Écrivez le contenu du message.',
  not_event_owner: 'Seul l’organisateur de l’événement peut prévenir les invités.',
  event_not_found: 'Événement introuvable.',
  too_many_attempts: 'Trop de tentatives d’achat. Réessayez dans une heure.',
  unknown_message_pack: 'Ce pack n’existe pas.',
};

function friendly(raw: string): string {
  if (/could not find the function|schema cache/i.test(raw)) {
    return 'Les messages WhatsApp ne sont pas encore activés sur INVORA. Réessayez plus tard.';
  }
  const key = Object.keys(ERRORS).find((k) => raw.includes(k));
  return key ? ERRORS[key] ?? raw : formatNetworkError(raw);
}

async function call<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await rpc(fn, args);
  if (error) throw new Error(friendly(getSupabaseMessage(error)));
  return data as T;
}

export function getMyMessageWallet(): Promise<MessageWallet> {
  return call<MessageWallet>('get_my_message_wallet');
}

export function previewEventBroadcast(eventId: string, audience: BroadcastAudience): Promise<BroadcastPreview> {
  return call<BroadcastPreview>('preview_event_broadcast', { p_event_id: eventId, p_audience: audience });
}

export async function sendEventBroadcast(input: {
  eventId: string;
  template: BroadcastTemplate;
  params: Record<string, string>;
  audience: BroadcastAudience;
}): Promise<BroadcastResult> {
  // Débit + mise en file + envoi immédiat côté serveur (fonction « event-broadcast-send »).
  const invoke = async (body: Record<string, unknown>) => {
    const { data, error } = await supabase.functions.invoke('event-broadcast-send', { body });
    let raw = '';
    if (error) {
      const ctx = (error as { context?: Response }).context;
      const payload = ctx ? ((await ctx.json().catch(() => null)) as { error?: string } | null) : null;
      raw = payload?.error ?? error.message ?? 'send_failed';
    }
    if (raw) throw new Error(friendly(raw));
    return (data ?? {}) as BroadcastResult & { pending?: number; sent?: number; failed?: number };
  };
  const first = await invoke({
    eventId: input.eventId,
    template: input.template,
    params: input.params,
    audience: input.audience,
  });
  // Gros envois : on continue tant qu'il en reste et que ça avance.
  let pending = Number(first.pending ?? 0);
  for (let i = 0; i < 20 && pending > 0; i += 1) {
    const next = await invoke({ broadcastId: first.broadcastId });
    if (Number(next.sent ?? 0) + Number(next.failed ?? 0) === 0) break;
    pending = Number(next.pending ?? 0);
  }
  return first;
}

export type MessagePackCheckout = {
  paymentTransactionId: string;
  checkoutUrl: string | null;
  amountFcfa: number;
  messages: number;
};

/** Ouvre le paiement d'un pack (fonction serveur « message-pack-initiate »). */
export async function initiateMessagePackPurchase(packCode: string): Promise<MessagePackCheckout> {
  const { data, error } = await supabase.functions.invoke('message-pack-initiate', { body: { packCode } });
  if (error) throw new Error(friendly(error.message || 'message_pack_failed'));
  const row = (data ?? {}) as Record<string, unknown>;
  if (row.error && !row.paymentTransactionId) throw new Error(friendly(String(row.error)));
  return {
    paymentTransactionId: String(row.paymentTransactionId ?? ''),
    checkoutUrl: row.checkoutUrl ? String(row.checkoutUrl) : null,
    amountFcfa: Number(row.amountFcfa ?? 0),
    messages: Number(row.messages ?? 0),
  };
}

export async function getPaymentStatus(paymentTransactionId: string): Promise<string> {
  const row = await call<Record<string, unknown>>('get_credit_purchase_status', {
    p_payment_transaction_id: paymentTransactionId,
  });
  return String(row.status ?? '');
}

export const BROADCAST_TEMPLATES: {
  id: BroadcastTemplate;
  label: string;
  field: string | null;
  placeholder: string;
  maxLength: number;
  hint: string;
}[] = [
  { id: 'starting_soon', label: 'Ça commence bientôt', field: 'delay', placeholder: '1 heure', maxLength: 40, hint: '« Ça commence dans 1 heure. À tout de suite ! »' },
  { id: 'time_change', label: 'Changement d’horaire', field: 'when', placeholder: 'samedi 20 décembre à 21 h', maxLength: 80, hint: '« Changement d’horaire : l’événement aura lieu samedi 20 décembre à 21 h. »' },
  { id: 'place_change', label: 'Changement de lieu', field: 'place', placeholder: 'Hôtel Terrou-Bi, salle Baobab', maxLength: 200, hint: '« Changement de lieu : rendez-vous à … »' },
  { id: 'cancellation', label: 'Annulation', field: 'reason', placeholder: 'Raison (facultatif)', maxLength: 200, hint: '« L’événement est annulé. » Gratuit une fois par événement.' },
  { id: 'info', label: 'Message libre', field: 'text', placeholder: 'Votre message (sans lien)', maxLength: 300, hint: 'Courte information, 300 caractères, sans lien.' },
];
