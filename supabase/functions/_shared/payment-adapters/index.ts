import type { PaymentAdapter } from './types.ts';
import { bictorysAdapter } from './bictorys.ts';
import { genericHmacAdapter } from './generic-hmac.ts';
import { waveAdapter } from './wave.ts';

const ADAPTERS: Record<string, PaymentAdapter> = {
  bictorys: bictorysAdapter,
  'generic-hmac': genericHmacAdapter,
  wave: waveAdapter,
  orange_money: {
    ...genericHmacAdapter,
    id: 'orange_money',
  },
  free_money: {
    ...genericHmacAdapter,
    id: 'free_money',
  },
};

export function resolvePaymentAdapter(providerId: string, adapterKey?: string): PaymentAdapter {
  const key = adapterKey ?? providerId;
  return ADAPTERS[key] ?? genericHmacAdapter;
}

export function paymentWebhookSecret(providerId: string): string | undefined {
  return (
    Deno.env.get(`PAYMENT_WEBHOOK_SECRET_${providerId}`)?.trim() ||
    (providerId === 'bictorys' ? Deno.env.get('BICTORYS_WEBHOOK_SECRET')?.trim() : '') ||
    Deno.env.get('PAYMENT_WEBHOOK_SECRET')?.trim()
  );
}

export function paymentApiKey(providerId: string): string | undefined {
  return (
    Deno.env.get(`PAYMENT_API_KEY_${providerId}`)?.trim() ||
    Deno.env.get('PAYMENT_API_KEY')?.trim()
  );
}
