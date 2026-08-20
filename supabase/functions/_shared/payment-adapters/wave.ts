import type { NormalizedWebhookEvent, PaymentAdapter } from './types.ts';
import { genericHmacAdapter } from './generic-hmac.ts';

/** Wave — délègue checkout à generic-hmac ; mapper webhook quand clés fournies. */
export const waveAdapter: PaymentAdapter = {
  id: 'wave',

  async createCheckoutSession(input, config, secrets) {
    const waveBase = String(config.waveCheckoutUrl ?? Deno.env.get('WAVE_CHECKOUT_BASE_URL') ?? '');
    if (waveBase) {
      const providerRef = `wave_${input.paymentAttemptId.slice(0, 8)}`;
      const url = new URL(waveBase);
      url.searchParams.set('client_reference', input.paymentAttemptId);
      url.searchParams.set('amount', String(input.amountFcfa));
      url.searchParams.set('currency', input.currency);
      return { checkoutUrl: url.toString(), providerRef };
    }
    return genericHmacAdapter.createCheckoutSession(input, config, secrets);
  },

  verifyWebhook: genericHmacAdapter.verifyWebhook,

  parseWebhookPayload(body, providerId): NormalizedWebhookEvent {
    const row = body as Record<string, unknown>;
    const data = (row.data as Record<string, unknown>) ?? row;
    return {
      providerId,
      providerEventId: String(data.id ?? row.id ?? crypto.randomUUID()),
      eventType: String(row.type ?? 'payment.succeeded'),
      paymentAttemptId: String(
        data.client_reference ?? data.payment_attempt_id ?? row.paymentAttemptId ?? '',
      ),
      amountFcfa: Number(data.amount ?? data.amount_fcfa ?? row.amountFcfa ?? 0),
      providerRef: String(data.transaction_id ?? data.provider_ref ?? row.providerRef ?? ''),
      payload: row as Record<string, unknown>,
    };
  },
};
