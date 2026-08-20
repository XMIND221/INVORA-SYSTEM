import type { NormalizedWebhookEvent, PaymentAdapter } from './types.ts';

async function hmacSha256Hex(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}

export const genericHmacAdapter: PaymentAdapter = {
  id: 'generic-hmac',

  async createCheckoutSession(input, config, secrets) {
    const baseUrl = String(config.checkoutBaseUrl ?? Deno.env.get('PAYMENT_CHECKOUT_BASE_URL') ?? '');
    if (!baseUrl) {
      throw new Error('checkout_base_url_missing');
    }
    const providerRef = `gen_${input.paymentAttemptId.slice(0, 8)}_${crypto.randomUUID().slice(0, 8)}`;
    const url = new URL(baseUrl);
    url.searchParams.set('attemptId', input.paymentAttemptId);
    url.searchParams.set('providerRef', providerRef);
    url.searchParams.set('amount', String(input.amountFcfa));
    if (secrets.apiKey) url.searchParams.set('key', secrets.apiKey);
    return { checkoutUrl: url.toString(), providerRef };
  },

  async verifyWebhook(req, rawBody, secret) {
    if (!secret) return false;
    const header =
      req.headers.get('x-webhook-signature') ??
      req.headers.get('x-signature') ??
      '';
    if (!header) return false;
    const expected = await hmacSha256Hex(secret, rawBody);
    const normalized = header.replace(/^sha256=/i, '').trim();
    return timingSafeEqual(expected, normalized);
  },

  parseWebhookPayload(body, providerId): NormalizedWebhookEvent {
    const row = body as Record<string, unknown>;
    return {
      providerId,
      providerEventId: String(row.providerEventId ?? row.event_id ?? crypto.randomUUID()),
      eventType: String(row.eventType ?? row.event_type ?? 'payment.succeeded'),
      paymentAttemptId: String(row.paymentAttemptId ?? row.payment_attempt_id ?? ''),
      amountFcfa: Number(row.amountFcfa ?? row.amount_fcfa ?? 0),
      providerRef: String(row.providerRef ?? row.provider_ref ?? ''),
      payload: (row.payload as Record<string, unknown>) ?? row,
    };
  },
};
