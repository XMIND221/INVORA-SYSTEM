import { paymentsMockEnabled, paymentsSimulateEnabled } from '@/lib/payments-env';
import { supabase } from '@/supabase/client';
import {
  mockConfirmPayment,
  mockInitiateCheckout,
  mockListProviders,
  mockReconcile,
} from '@/integration/lovable/payment-mock';
import type {
  CheckoutInitResult,
  PaymentConfirmResult,
  PaymentProvider,
  ReconciliationResult,
  RefundRequest,
} from '@/types/payments';

/** Miroir grille INVITER PDF — mock uniquement. */
function mockInviterTotal(quantity: number): number {
  const qty = Math.max(0, Math.floor(quantity));
  if (qty === 0) return 0;
  let unit = 862;
  if (qty <= 15) unit = 950;
  else if (qty <= 30) unit = 900;
  else if (qty <= 99) unit = 875;
  else if (qty <= 150) unit = 870;
  else if (qty <= 300) unit = 865;
  else if (qty <= 500) unit = 863;
  return qty * unit;
}

function mapProvider(row: {
  id: string;
  display_name: string;
  provider_type: string;
  is_active: boolean;
  phase: number;
}): PaymentProvider {
  return {
    id: row.id,
    displayName: row.display_name,
    providerType: row.provider_type as PaymentProvider['providerType'],
    isActive: row.is_active,
    phase: row.phase as 1 | 2,
  };
}

export async function listPaymentProviders(phase = 1): Promise<PaymentProvider[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('list_payment_providers', { p_phase: phase });

  if (!error && Array.isArray(data) && data.length > 0) {
    return (data as { id: string; display_name: string; provider_type: string; is_active: boolean; phase: number }[]).map(
      mapProvider,
    );
  }
  if (paymentsMockEnabled()) {
    return mockListProviders();
  }
  return [];
}

export async function initiateInviterCheckout(
  eventId: string,
  quantity: number,
  providerId: string,
): Promise<CheckoutInitResult | { error: string }> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('create_inviter_checkout', {
    p_event_id: eventId,
    p_quantity: quantity,
    p_provider_id: providerId,
  });

  if (!error && data && typeof data === 'object') {
    const row = data as Record<string, unknown>;
    return {
      transactionId: String(row.transactionId),
      paymentAttemptId: String(row.paymentAttemptId),
      amountFcfa: Number(row.amountFcfa),
      currency: String(row.currency ?? 'XOF'),
      checkoutUrl: String(row.checkoutUrl),
      expiresAt: row.expiresAt ? String(row.expiresAt) : undefined,
      quote: row.quote as Record<string, unknown> | undefined,
    };
  }

  if (paymentsMockEnabled()) {
    return mockInitiateCheckout({ universe: 'inviter', amountFcfa: mockInviterTotal(quantity), providerId });
  }
  return { error: error?.message ?? 'checkout_failed' };
}

const VENDRE_CHECKOUT_ERRORS: Record<string, string> = {
  missing_fields: 'Informations manquantes pour finaliser l’achat.',
  invalid_quantity: 'Quantité invalide.',
  invalid_lines: 'Panier invalide.',
  invalid_phone: 'Numéro de téléphone invalide.',
  checkout_rate_limited: 'Trop de tentatives — réessayez dans quelques minutes.',
  rate_limited: 'Trop de tentatives — réessayez dans quelques minutes.',
  event_not_found: 'Événement introuvable.',
  venue_not_published: 'Cet établissement n’est plus publié.',
  venue_not_authorized: 'Cet établissement n’est plus autorisé à vendre.',
  ticket_type_unavailable: 'Cette offre n’est plus disponible.',
  insufficient_stock: 'Stock insuffisant pour la quantité demandée.',
  checkout_already_opening: 'Un paiement est déjà ouvert pour cette commande.',
  checkout_failed: 'Le paiement n’a pas pu démarrer.',
};

function friendlyVendreCheckoutError(message: string): string {
  const known = Object.keys(VENDRE_CHECKOUT_ERRORS).find((key) => message.includes(key));
  return known ? VENDRE_CHECKOUT_ERRORS[known] : message;
}

function webCheckoutDeviceId(): string {
  if (typeof window === 'undefined') return 'server';
  let id = localStorage.getItem('invora_claim_device_id');
  if (!id) {
    id = `web-${crypto.randomUUID().slice(0, 12)}`;
    localStorage.setItem('invora_claim_device_id', id);
  }
  return id;
}

async function readEdgeError(error: { message: string; context?: unknown }, data: unknown): Promise<string> {
  if (data && typeof data === 'object' && 'error' in data && typeof (data as { error?: unknown }).error === 'string') {
    return String((data as { error: string }).error);
  }
  const response = (error as { context?: { json?: () => Promise<unknown> } }).context;
  if (response && typeof response.json === 'function') {
    try {
      const body = (await response.json()) as { error?: unknown };
      if (typeof body?.error === 'string' && body.error) return body.error;
    } catch {
      /* le corps a déjà été lu */
    }
  }
  return error.message || 'checkout_failed';
}

export async function initiateVendreCheckout(input: {
  eventId: string;
  ticketTypeId: string;
  quantity: number;
  buyerName: string;
  buyerPhone: string;
  buyerEmail?: string;
  providerId: string;
}): Promise<CheckoutInitResult | { error: string }> {
  const seats = Math.max(1, Math.trunc(Number(input.quantity) || 1));
  const { data, error } = await supabase.functions.invoke('ticket-purchase-initiate-web', {
    body: {
      eventId: input.eventId,
      lines: [{ ticketTypeId: input.ticketTypeId, seats }],
      buyerName: input.buyerName,
      buyerPhone: input.buyerPhone,
      buyerEmail: input.buyerEmail,
      deviceId: webCheckoutDeviceId(),
      returnBaseUrl: typeof window !== 'undefined' ? window.location.origin : undefined,
    },
  });

  if (error || !data || (typeof data === 'object' && data.error && !data.transactionId)) {
    const raw = error ? await readEdgeError(error, data) : String(data?.error ?? 'checkout_failed');
    if (paymentsMockEnabled()) return { error: 'checkout_requires_live_quote' };
    return { error: friendlyVendreCheckoutError(raw) };
  }

  const row = data as Record<string, unknown>;
  return {
    transactionId: String(row.transactionId ?? ''),
    paymentAttemptId: row.paymentAttemptId != null ? String(row.paymentAttemptId) : '',
    amountFcfa: Number(row.amountFcfa ?? 0),
    currency: String(row.currency ?? 'XOF'),
    checkoutUrl: row.checkoutUrl != null ? String(row.checkoutUrl) : '',
    free: Boolean(row.free),
  };
}

/** Simulation dev : déclenche webhook → confirmation backend */
export async function simulateProviderConfirmation(
  paymentAttemptId: string,
  providerId: string,
  amountFcfa: number,
): Promise<PaymentConfirmResult | { error: string }> {
  if (paymentsMockEnabled()) {
    const mock = mockConfirmPayment(paymentAttemptId);
    if (mock) return mock;
  }

  if (!paymentsSimulateEnabled()) {
    return { error: 'payment_simulation_disabled' };
  }

  const { data, error } = await supabase.functions.invoke('payment-simulate-confirm', {
    body: { paymentAttemptId, providerId, amountFcfa },
  });
  if (!error && data?.result) return data.result as PaymentConfirmResult;

  return { error: error?.message ?? 'confirm_failed' };
}

export async function createPaymentSession(
  paymentAttemptId: string,
  providerId: string,
): Promise<{ checkoutUrl: string; providerRef?: string } | { error: string }> {
  const { data, error } = await supabase.functions.invoke('payment-create-session', {
    body: { paymentAttemptId, providerId },
  });
  if (error) return { error: error.message };
  if (!data?.checkoutUrl) return { error: 'checkout_session_failed' };
  return {
    checkoutUrl: String(data.checkoutUrl),
    providerRef: data.providerRef ? String(data.providerRef) : undefined,
  };
}

export async function reconcilePayment(paymentAttemptId: string): Promise<ReconciliationResult | null> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('reconcile_payment_attempt', { p_payment_attempt_id: paymentAttemptId });

  if (!error && data && typeof data === 'object') {
    const row = data as Record<string, unknown>;
    const tokens = row.ticketTokens as ReconciliationResult['ticketTokens'];
    return {
      paymentAttemptId: String(row.paymentAttemptId),
      transactionId: row.transactionId ? String(row.transactionId) : undefined,
      expectedFcfa: Number(row.expectedFcfa),
      receivedFcfa: Number(row.receivedFcfa),
      deltaFcfa: Number(row.deltaFcfa),
      attemptStatus: row.attemptStatus as ReconciliationResult['attemptStatus'],
      paymentStatus: String(row.paymentStatus),
      provider: String(row.provider),
      providerRef: row.providerRef ? String(row.providerRef) : undefined,
      reconciled: Boolean(row.reconciled),
      primaryTicketToken: row.primaryTicketToken ? String(row.primaryTicketToken) : undefined,
      ticketTokens: Array.isArray(tokens) ? tokens : undefined,
    };
  }
  if (paymentsMockEnabled()) {
    return mockReconcile(paymentAttemptId);
  }
  return null;
}

export async function requestRefund(req: RefundRequest): Promise<string | { error: string }> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('create_payment_refund', {
    p_payment_id: req.paymentId,
    p_amount_fcfa: req.amountFcfa,
    p_reason: req.reason ?? null,
    p_is_partial: req.isPartial ?? false,
  });

  if (!error && data) return String(data);
  return { error: error?.message ?? 'refund_failed' };
}
