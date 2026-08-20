export type CheckoutSessionInput = {
  paymentAttemptId: string;
  providerId: string;
  amountFcfa: number;
  currency: string;
  metadata?: Record<string, unknown>;
};

export type NormalizedWebhookEvent = {
  providerId: string;
  providerEventId: string;
  eventType: string;
  paymentAttemptId: string;
  amountFcfa: number;
  providerRef: string;
  payload: Record<string, unknown>;
};

export interface PaymentAdapter {
  id: string;
  createCheckoutSession(
    input: CheckoutSessionInput,
    config: Record<string, unknown>,
    secrets: { apiKey?: string; webhookSecret?: string },
  ): Promise<{ checkoutUrl: string; providerRef: string }>;
  verifyWebhook(
    req: Request,
    rawBody: string,
    secret: string,
  ): Promise<boolean>;
  parseWebhookPayload(body: unknown, providerId: string): NormalizedWebhookEvent;
}
