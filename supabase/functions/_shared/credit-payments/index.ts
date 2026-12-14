export type { CreditPaymentStatus, CreditCheckoutSession, PaymentProviderConfig, PayTechIpnPayload } from './types.ts';
export {
  createBictorysCheckout,
  readBictorysConfig,
  readBictorysEnv,
} from './bictorys-provider.ts';

/** Prestataire crédits : Bictorys, bac à sable. */
export const CREDIT_PAYMENT_PROVIDERS = ['bictorys'] as const;
export type CreditPaymentProviderId = (typeof CREDIT_PAYMENT_PROVIDERS)[number];

export function isCreditPaymentProvider(id: string): id is CreditPaymentProviderId {
  return (CREDIT_PAYMENT_PROVIDERS as readonly string[]).includes(id);
}
