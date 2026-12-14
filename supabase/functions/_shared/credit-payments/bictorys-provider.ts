import type { CreditCheckoutSession, PaymentProviderConfig } from './types.ts';

const TEST_BASE = 'https://api.test.bictorys.com';
const PROD_BASE = 'https://api.bictorys.com';

export type BictorysChargeNotice = {
  id: string;
  status: string;
  amount: number;
  currency: string;
  paymentReference: string;
  merchantReference: string;
};

function isRedirectUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * 'test' = bac à sable (api.test.bictorys.com), 'prod' = encaissement réel (api.bictorys.com).
 * Toute autre valeur bloque l'encaissement : pas de bascule silencieuse.
 */
export function readBictorysEnv(): 'test' | 'prod' {
  const raw = Deno.env.get('BICTORYS_ENV')?.trim();
  if (raw === 'test' || raw === 'prod') return raw;
  throw new Error(
    `BICTORYS_ENV doit valoir 'test' ou 'prod' (valeur actuelle : ${JSON.stringify(raw ?? null)}).`,
  );
}

function chargeApiKey(): string {
  const publicKey = Deno.env.get('BICTORYS_PUBLIC_KEY')?.trim() ?? '';
  const secretKey = Deno.env.get('BICTORYS_SECRET_KEY')?.trim() ?? '';
  return publicKey || secretKey;
}

export function readBictorysConfig(channel: 'credits' | 'tickets'): PaymentProviderConfig {
  const env = readBictorysEnv();
  const supabaseUrl = (Deno.env.get('SUPABASE_URL') ?? '').replace(/\/$/, '');
  const webhookName = channel === 'tickets' ? 'payments-bictorys-ticket-webhook' : 'payments-bictorys-webhook';
  const returnName = channel === 'tickets' ? 'ticket-payment-return' : 'credit-payment-return';

  return {
    apiKey: chargeApiKey(),
    apiSecret: Deno.env.get('BICTORYS_WEBHOOK_SECRET')?.trim() ?? '',
    env,
    baseUrl: Deno.env.get('BICTORYS_API_BASE_URL')?.trim() || (env === 'prod' ? PROD_BASE : TEST_BASE),
    webhookUrl: supabaseUrl ? `${supabaseUrl}/functions/v1/${webhookName}` : '',
    successUrl: supabaseUrl ? `${supabaseUrl}/functions/v1/${returnName}?mode=success` : '',
    cancelUrl: supabaseUrl ? `${supabaseUrl}/functions/v1/${returnName}?mode=cancel` : '',
  };
}

export async function createBictorysCheckout(input: {
  config: PaymentProviderConfig;
  refCommand: string;
  amountFcfa: number;
  successUrl: string;
  cancelUrl: string;
}): Promise<CreditCheckoutSession> {
  const amount = Math.round(input.amountFcfa);
  if (!Number.isInteger(amount) || amount < 100) {
    throw new Error('bictorys_amount_below_minimum');
  }
  if (!input.config.apiKey) throw new Error('bictorys_credentials_missing');
  if (!isRedirectUrl(input.successUrl) || !isRedirectUrl(input.cancelUrl)) {
    throw new Error('bictorys_redirect_url_invalid');
  }

  const res = await fetch(`${input.config.baseUrl.replace(/\/$/, '')}/pay/v1/charges`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'X-Api-Key': input.config.apiKey,
    },
    body: JSON.stringify({
      amount,
      currency: 'XOF',
      country: 'SN',
      paymentReference: input.refCommand,
      merchantReference: input.refCommand,
      successRedirectUrl: input.successUrl,
      errorRedirectUrl: input.cancelUrl,
    }),
  });

  const json = (await res.json().catch(() => ({}))) as {
    transactionId?: string;
    redirectUrl?: string;
    link?: string;
    message?: string;
  };

  if (!res.ok) {
    throw new Error(json.message || 'bictorys_checkout_failed');
  }

  const checkoutUrl = json.redirectUrl || json.link;
  const token = json.transactionId;
  if (!checkoutUrl || !token) throw new Error('bictorys_checkout_incomplete');

  return { checkoutUrl, providerToken: token, refCommand: input.refCommand };
}

function timingSafeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const left = enc.encode(a);
  const right = enc.encode(b);
  const length = Math.max(left.length, right.length);
  let diff = left.length === right.length ? 0 : 1;
  for (let i = 0; i < length; i++) {
    diff |= (left[i] ?? 0) ^ (right[i] ?? 0);
  }
  return diff === 0;
}

export function verifyBictorysWebhook(headerSecret: string | null, expected: string): boolean {
  if (!expected || !headerSecret) return false;
  return timingSafeEqual(headerSecret, expected);
}

export function parseBictorysNotice(raw: string): BictorysChargeNotice | null {
  try {
    const body = JSON.parse(raw) as Record<string, unknown>;
    const paymentReference = String(body.paymentReference ?? body.merchantReference ?? '');
    const amount = Number(body.amount);
    if (!paymentReference || !Number.isFinite(amount)) return null;
    return {
      id: String(body.id ?? ''),
      status: String(body.status ?? ''),
      amount: Math.round(amount),
      currency: String(body.currency ?? ''),
      paymentReference,
      merchantReference: String(body.merchantReference ?? paymentReference),
    };
  } catch {
    return null;
  }
}

/** Le moteur crédits n'encaisse que sur sale_complete. */
export function bictorysCreditEventType(status: string): string {
  if (status === 'succeeded') return 'sale_complete';
  if (status === 'failed' || status === 'cancelled' || status === 'reversed') return 'sale_failed';
  return status || 'unknown';
}

/** Le moteur billets encaisse sur payment.succeeded. */
export function bictorysTicketEventType(status: string): string {
  if (status === 'succeeded' || status === 'authorized') return 'payment.succeeded';
  if (status === 'failed' || status === 'cancelled' || status === 'reversed') return 'payment.failed';
  return status || 'unknown';
}

export function ticketAttemptIdFromReference(reference: string): string {
  if (reference.startsWith('ticket_web_')) return reference.slice('ticket_web_'.length);
  if (reference.startsWith('ticket_')) return reference.slice('ticket_'.length);
  return '';
}
