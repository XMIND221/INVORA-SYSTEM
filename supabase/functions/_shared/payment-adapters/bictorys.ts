import {
  bictorysTicketEventType,
  createBictorysCheckout,
  parseBictorysNotice,
  readBictorysConfig,
  ticketAttemptIdFromReference,
  verifyBictorysWebhook,
} from '../credit-payments/bictorys-provider.ts';
import type { NormalizedWebhookEvent, PaymentAdapter } from './types.ts';

export const bictorysAdapter: PaymentAdapter = {
  id: 'bictorys',

  async createCheckoutSession(input) {
    const config = readBictorysConfig('tickets');
    const session = await createBictorysCheckout({
      config,
      refCommand: `ticket_${input.paymentAttemptId}`,
      amountFcfa: input.amountFcfa,
      successUrl: config.successUrl,
      cancelUrl: config.cancelUrl,
    });
    return { checkoutUrl: session.checkoutUrl, providerRef: session.providerToken };
  },

  async verifyWebhook(req, rawBody, secret) {
    const header = req.headers.get('x-secret-key');
    if (verifyBictorysWebhook(header, secret)) return true;
    const notice = parseBictorysNotice(rawBody);
    return notice != null && verifyBictorysWebhook(header, secret);
  },

  parseWebhookPayload(body, providerId): NormalizedWebhookEvent {
    const row = body as Record<string, unknown>;
    const reference = String(row.paymentReference ?? row.merchantReference ?? '');
    return {
      providerId,
      providerEventId: `bictorys:${String(row.id ?? '')}:${reference}`,
      eventType: bictorysTicketEventType(String(row.status ?? '')),
      paymentAttemptId: ticketAttemptIdFromReference(reference),
      amountFcfa: Number(row.amount ?? 0),
      providerRef: String(row.id ?? ''),
      payload: row,
    };
  },
};
