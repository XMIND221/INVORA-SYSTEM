import type { CreditCheckoutSession } from './types.ts';

const SANDBOX_BASE = 'https://app.paydunya.com/sandbox-api/v1';
const LIVE_BASE = 'https://app.paydunya.com/api/v1';

const STORE = {
  name: 'INVORA',
  tagline: 'Accès numériques',
  postal_address: 'Yoff, Quartier Ouest Foire, villa n° 29, Dakar, Sénégal',
  phone: '+221777223755',
  website_url: 'https://invoravenue.com',
};

export type PayDunyaChannel = 'credits' | 'tickets';

export type PayDunyaConfig = {
  masterKey: string;
  privateKey: string;
  token: string;
  env: 'test' | 'prod';
  baseUrl: string;
  callbackUrl: string;
  returnUrl: string;
  cancelUrl: string;
};

export type PayDunyaNotice = {
  status: string;
  token: string;
  amountFcfa: number | null;
  hash: string;
  custom: Record<string, string>;
  raw: Record<string, unknown>;
};

function isHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function resolvePayDunyaEnv(): 'test' | 'prod' {
  const raw = Deno.env.get('PAYDUNYA_ENV')?.trim();
  if (raw !== 'test' && raw !== 'prod') {
    throw new Error(
      `Configuration invalide : PAYDUNYA_ENV doit valoir exactement 'test' ou 'prod' (valeur actuelle: ${JSON.stringify(raw ?? null)}).`,
    );
  }
  return raw;
}

function headers(config: PayDunyaConfig): HeadersInit {
  return {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'PAYDUNYA-MASTER-KEY': config.masterKey,
    'PAYDUNYA-PRIVATE-KEY': config.privateKey,
    'PAYDUNYA-TOKEN': config.token,
  };
}

/** paydunya seulement si PAYMENT_PROVIDER=paydunya. Sinon PayTech, y compris si la variable est absente. */
export function activePaymentProvider(): 'paytech' | 'paydunya' {
  const raw = (Deno.env.get('PAYMENT_PROVIDER') ?? 'paytech').trim().toLowerCase();
  if (raw === 'paydunya') return 'paydunya';
  if (raw === 'paytech') return 'paytech';
  throw new Error(`PAYMENT_PROVIDER invalide : ${raw}. Valeurs acceptées : paytech, paydunya.`);
}

export function readPayDunyaConfig(channel: PayDunyaChannel): PayDunyaConfig {
  const masterKey = Deno.env.get('PAYDUNYA_MASTER_KEY')?.trim() ?? '';
  const privateKey = Deno.env.get('PAYDUNYA_PRIVATE_KEY')?.trim() ?? '';
  const token = Deno.env.get('PAYDUNYA_TOKEN')?.trim() ?? '';
  const env = resolvePayDunyaEnv();
  const baseUrl =
    Deno.env.get('PAYDUNYA_API_BASE_URL')?.trim() || (env === 'prod' ? LIVE_BASE : SANDBOX_BASE);
  const supabaseUrl = (Deno.env.get('SUPABASE_URL') ?? '').replace(/\/$/, '');
  const callbackName = channel === 'tickets' ? 'payments-paydunya-ticket-webhook' : 'payments-paydunya-webhook';
  const returnName = channel === 'tickets' ? 'ticket-payment-return' : 'credit-payment-return';

  return {
    masterKey,
    privateKey,
    token,
    env,
    baseUrl,
    callbackUrl: supabaseUrl ? `${supabaseUrl}/functions/v1/${callbackName}` : '',
    returnUrl: supabaseUrl ? `${supabaseUrl}/functions/v1/${returnName}?mode=success` : '',
    cancelUrl: supabaseUrl ? `${supabaseUrl}/functions/v1/${returnName}?mode=cancel` : '',
  };
}

export async function createPayDunyaCheckout(input: {
  config: PayDunyaConfig;
  refCommand: string;
  itemName: string;
  amountFcfa: number;
  description: string;
  successUrl: string;
  cancelUrl: string;
  customData: Record<string, string>;
}): Promise<CreditCheckoutSession> {
  const { config } = input;
  if (!config.masterKey || !config.privateKey || !config.token) {
    throw new Error('paydunya_credentials_missing');
  }
  if (!config.callbackUrl || !isHttpUrl(input.successUrl) || !isHttpUrl(input.cancelUrl)) {
    throw new Error('paydunya_urls_missing');
  }

  const res = await fetch(`${config.baseUrl}/checkout-invoice/create`, {
    method: 'POST',
    headers: headers(config),
    body: JSON.stringify({
      invoice: {
        total_amount: input.amountFcfa,
        description: input.description,
      },
      store: STORE,
      custom_data: { ...input.customData, ref_command: input.refCommand, item_name: input.itemName },
      actions: {
        callback_url: config.callbackUrl,
        return_url: input.successUrl,
        cancel_url: input.cancelUrl,
      },
    }),
  });

  const json = (await res.json()) as {
    response_code?: string;
    response_text?: string;
    token?: string;
    description?: string;
  };

  const checkoutUrl = json.response_text?.startsWith('http') ? json.response_text : '';
  if (!res.ok || json.response_code !== '00' || !checkoutUrl || !json.token) {
    throw new Error(json.description || json.response_text || 'paydunya_checkout_failed');
  }

  return {
    checkoutUrl,
    providerToken: json.token,
    refCommand: input.refCommand,
  };
}

async function sha512Hex(value: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-512', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

function asStringMap(value: unknown): Record<string, string> {
  const source = asRecord(value);
  const out: Record<string, string> = {};
  for (const [key, item] of Object.entries(source)) {
    if (item == null) continue;
    out[key] = typeof item === 'string' ? item : JSON.stringify(item);
  }
  return out;
}

export function parsePayDunyaNotice(rawBody: string, contentType: string): PayDunyaNotice {
  let data: Record<string, unknown> = {};
  const ct = contentType.toLowerCase();
  if (ct.includes('application/json')) {
    const parsed = JSON.parse(rawBody) as Record<string, unknown>;
    data = asRecord(parsed.data ?? parsed);
  } else {
    const params = new URLSearchParams(rawBody);
    const packed = params.get('data');
    if (packed) {
      data = asRecord(JSON.parse(packed));
    }
  }

  const invoice = asRecord(data.invoice);
  const amountRaw = invoice.total_amount ?? data.total_amount;
  const amount = amountRaw == null || amountRaw === '' ? null : Number(amountRaw);
  return {
    status: String(data.status ?? '').toLowerCase(),
    token: String(invoice.token ?? data.token ?? ''),
    amountFcfa: amount != null && Number.isFinite(amount) ? Math.round(amount) : null,
    hash: String(data.hash ?? ''),
    custom: asStringMap(data.custom_data),
    raw: data,
  };
}

export async function payDunyaHashMatches(config: PayDunyaConfig, notice: PayDunyaNotice): Promise<boolean> {
  if (!config.masterKey || !notice.hash) return false;
  const expected = await sha512Hex(config.masterKey);
  return expected.toLowerCase() === notice.hash.trim().toLowerCase();
}

/** Confirme la facture chez PayDunya. Le crédit n’est jamais accordé sur la seule notification. */
export async function confirmPayDunyaInvoice(
  config: PayDunyaConfig,
  token: string,
): Promise<{ status: string; amountFcfa: number | null; custom: Record<string, string> }> {
  const res = await fetch(`${config.baseUrl}/checkout-invoice/confirm/${encodeURIComponent(token)}`, {
    method: 'GET',
    headers: headers(config),
  });
  const json = (await res.json()) as {
    response_code?: string;
    status?: string;
    invoice?: { total_amount?: number | string; token?: string };
    custom_data?: Record<string, unknown>;
  };
  if (!res.ok || json.response_code !== '00') {
    throw new Error('paydunya_confirm_failed');
  }
  const amountRaw = json.invoice?.total_amount;
  const amount = amountRaw == null || amountRaw === '' ? null : Number(amountRaw);
  return {
    status: String(json.status ?? '').toLowerCase(),
    amountFcfa: amount != null && Number.isFinite(amount) ? Math.round(amount) : null,
    custom: asStringMap(json.custom_data),
  };
}
