import { env } from '@/lib/env';

/** Mock paiements autorisé uniquement en développement explicite. */
export function paymentsMockEnabled(): boolean {
  if (env.VITE_APP_ENV === 'production') return false;
  return import.meta.env.VITE_PAYMENTS_MOCK === 'true';
}

export function paymentsSimulateEnabled(): boolean {
  return paymentsMockEnabled() && env.VITE_APP_ENV === 'development';
}
