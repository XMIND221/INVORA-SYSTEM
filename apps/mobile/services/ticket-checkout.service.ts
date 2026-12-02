import { supabase } from '@/lib/supabase';
import { getSupabaseMessage } from '@/lib/supabase-errors';
import { resolvePublishedVenueId } from '@/services/venue-discovery.service';

async function requirePublishedEventUuid(eventKey: string): Promise<string> {
  const id = await resolvePublishedVenueId(eventKey);
  if (!id) throw new Error('Établissement introuvable.');
  return id;
}

/** Devis réel — miroir exact de calculate_vendre_pricing_quote, qui recalcule
 * depuis price_cents et le plan professionnel réel de l'établissement (jamais
 * un montant envoyé par le mobile). Utilisé pour l'aperçu avant paiement ;
 * le paiement lui-même recalcule à nouveau côté serveur, indépendamment de
 * ce que cet écran a affiché. */
export type VendrePricingQuote = {
  priceFcfa: number;
  visitorFeeFcfa: number;
  totalPerTicketFcfa: number;
  quantity: number;
  clientTotalFcfa: number;
  currency: string;
};

export async function getVendrePricingQuote(
  priceFcfa: number,
  quantity: number,
  eventId: string,
): Promise<VendrePricingQuote> {
  const eventUuid = await requirePublishedEventUuid(eventId);
  const { data, error } = await supabase.rpc('calculate_vendre_pricing_quote', {
    p_price_fcfa: priceFcfa,
    p_quantity: quantity,
    p_event_id: eventUuid,
  });

  if (error) throw new Error(getSupabaseMessage(error));
  const row = data as Record<string, unknown>;
  return {
    priceFcfa: Number(row.priceFcfa ?? priceFcfa),
    visitorFeeFcfa: Number(row.visitorFeeFcfa ?? 0),
    totalPerTicketFcfa: Number(row.totalPerTicketFcfa ?? priceFcfa),
    quantity: Number(row.quantity ?? quantity),
    clientTotalFcfa: Number(row.clientTotalFcfa ?? 0),
    currency: String(row.currency ?? 'XOF'),
  };
}

export type TicketPurchaseInitResult = {
  paymentAttemptId: string | null;
  transactionId: string;
  checkoutUrl: string | null;
  amountFcfa: number;
  currency: string;
  /** true pour une offre à 0 FCFA — billet déjà émis, aucun paiement à faire. */
  free: boolean;
};

const CHECKOUT_ERROR_LABELS: Record<string, string> = {
  auth_required: 'Vous devez être connecté pour continuer.',
  missing_fields: 'Informations manquantes pour finaliser l’achat.',
  invalid_quantity: 'Quantité invalide.',
  invalid_lines: 'Panier invalide.',
  invalid_phone: 'Numéro de téléphone invalide.',
  checkout_rate_limited: 'Trop de tentatives — réessayez dans quelques minutes.',
  event_not_found: 'Établissement introuvable.',
  venue_not_published: "Cet établissement n'est plus publié.",
  venue_not_authorized: "Cet établissement n'est plus autorisé à vendre.",
  ticket_type_unavailable: 'Cette offre n’est plus disponible.',
  insufficient_stock: 'Stock insuffisant pour la quantité demandée.',
  checkout_already_opening: 'Un paiement est déjà ouvert pour cette commande.',
};

function toFriendlyCheckoutError(message: string): Error {
  const known = Object.keys(CHECKOUT_ERROR_LABELS).find((key) => message.includes(key));
  return new Error((known ? CHECKOUT_ERROR_LABELS[known] : message) || 'Achat impossible.');
}

/** Initie un achat réel — appelle ticket-purchase-initiate (Edge Function),
 * qui appelle initiate_vendre_checkout (contrôles serveur réels : offre
 * active, établissement publié/approuvé, stock, période de vente, prix et
 * commission recalculés depuis la base) puis crée une vraie session PayTech.
 * Rien de financier n'est décidé ici — uniquement transmis pour affichage. */
export async function initiateTicketPurchase(input: {
  eventId: string;
  ticketTypeId: string;
  quantity: number;
  lines?: { ticketTypeId: string; seats: number }[];
  buyerName: string;
  buyerPhone: string;
  buyerEmail?: string;
  deviceId?: string;
}): Promise<TicketPurchaseInitResult> {
  const eventUuid = await requirePublishedEventUuid(input.eventId);
  const { data, error } = await supabase.functions.invoke('ticket-purchase-initiate', {
    body: { ...input, eventId: eventUuid },
  });

  if (error) throw new Error(getSupabaseMessage(error));
  if (!data || (data.error && !data.transactionId)) {
    throw toFriendlyCheckoutError(String(data?.error ?? 'checkout_failed'));
  }

  return {
    paymentAttemptId: data.paymentAttemptId != null ? String(data.paymentAttemptId) : null,
    transactionId: String(data.transactionId),
    checkoutUrl: data.checkoutUrl != null ? String(data.checkoutUrl) : null,
    amountFcfa: Number(data.amountFcfa ?? 0),
    currency: String(data.currency ?? 'XOF'),
    free: Boolean(data.free),
  };
}

export type PaymentAttemptStatus = {
  paymentAttemptId: string;
  transactionId: string;
  attemptStatus: string;
  paymentStatus: string;
  reconciled: boolean;
  primaryTicketToken: string | null;
  /** Nombre de billets individuels émis pour la transaction. */
  ticketCount: number;
};

/** Relit le statut réel de la tentative de paiement — jamais un statut
 * déduit côté mobile. reconcile_payment_attempt compare ce qui était attendu
 * à ce qui a réellement été reçu et confirmé côté serveur. */
export async function getPaymentAttemptStatus(paymentAttemptId: string): Promise<PaymentAttemptStatus> {
  const { data, error } = await supabase.rpc('reconcile_payment_attempt', {
    p_payment_attempt_id: paymentAttemptId,
  });

  if (error) throw new Error(getSupabaseMessage(error));
  const row = data as Record<string, unknown>;
  const tokens = row.ticketTokens;
  const ticketCount = Array.isArray(tokens)
    ? tokens.length
    : row.primaryTicketToken
      ? 1
      : 0;
  return {
    paymentAttemptId: String(row.paymentAttemptId ?? paymentAttemptId),
    transactionId: String(row.transactionId ?? ''),
    attemptStatus: String(row.attemptStatus ?? 'pending'),
    paymentStatus: String(row.paymentStatus ?? 'none'),
    reconciled: Boolean(row.reconciled),
    primaryTicketToken: row.primaryTicketToken != null ? String(row.primaryTicketToken) : null,
    ticketCount,
  };
}

/** Rattache au compte connecté tout billet payé dont le téléphone/email
 * acheteur correspond à son profil — mécanisme existant (reconcile_user_tickets/
 * claim_ticket), jamais un nouveau wallet. Sans effet si rien à rattacher. */
export async function reconcileMyTickets(): Promise<number> {
  const { data, error } = await supabase.rpc('reconcile_user_tickets', {});
  if (error) throw new Error(getSupabaseMessage(error));
  return Number(data ?? 0);
}
