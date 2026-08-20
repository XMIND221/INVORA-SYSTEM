export type { CreditPaymentStatus, CreditCheckoutSession, PaymentProviderConfig, PayTechIpnPayload } from './types.ts';
export {
  readPayTechConfig,
  createPayTechCheckoutSession,
  verifyPayTechIpn,
  payTechProviderEventId,
  payTechAmountFcfa,
} from './paytech-provider.ts';

/** Registry PSP crédits — extensible (Wave, Orange, …) ; V1 = PayTech uniquement. */
export const CREDIT_PAYMENT_PROVIDERS = ['paytech'] as const;
export type CreditPaymentProviderId = (typeof CREDIT_PAYMENT_PROVIDERS)[number];

export function isCreditPaymentProvider(id: string): id is CreditPaymentProviderId {
  return (CREDIT_PAYMENT_PROVIDERS as readonly string[]).includes(id);
}
