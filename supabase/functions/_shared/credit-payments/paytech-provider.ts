import type { CreditCheckoutSession, PaymentProviderConfig, PayTechIpnPayload } from './types.ts';

const PAYTECH_API_BASE = 'https://paytech.sn/api';

function isPayTechRedirectUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function appendQueryParam(url: string, key: string, value: string): string {
  const parsed = new URL(url);
  parsed.searchParams.set(key, value);
  return parsed.toString();
}

function resolvePayTechRedirectUrls(supabaseUrl: string): { successUrl: string; cancelUrl: string } {
  const defaultSuccess = supabaseUrl
    ? `${supabaseUrl}/functions/v1/credit-payment-return?mode=success`
    : '';
  const defaultCancel = supabaseUrl
    ? `${supabaseUrl}/functions/v1/credit-payment-return?mode=cancel`
    : '';

  const successRaw = Deno.env.get('PAYTECH_SUCCESS_URL')?.trim() ?? '';
  const cancelRaw = Deno.env.get('PAYTECH_CANCEL_URL')?.trim() ?? '';

  return {
    successUrl: isPayTechRedirectUrl(successRaw) ? successRaw : defaultSuccess,
    cancelUrl: isPayTechRedirectUrl(cancelRaw) ? cancelRaw : defaultCancel,
  };
}

/**
 * SECURITY FIX (Phase 1B, critique #8) : l'ancienne logique retombait
 * silencieusement sur 'test' pour toute valeur ≠ 'prod' (absente, mal
 * orthographiée, vide), sans aucune alerte — un oubli de configuration en
 * production restait invisible. Désormais, seule une valeur strictement
 * 'test' ou 'prod' est acceptée ; toute autre valeur lève une erreur
 * explicite (l'Edge Function échoue avec un message clair au lieu de
 * démarrer en mode test sans le signaler).
 */
/** Jamais de bypass HMAC en production, même si PAYTECH_WEBHOOK_SKIP_VERIFY=true. */
export function allowPayTechWebhookSkipVerify(env: 'prod' | 'test'): boolean {
  if (env === 'prod') return false;
  return Deno.env.get('PAYTECH_WEBHOOK_SKIP_VERIFY') === 'true';
}

function resolvePayTechEnv(): 'prod' | 'test' {
  const raw = Deno.env.get('PAYTECH_ENV')?.trim();
  if (raw !== 'prod' && raw !== 'test') {
    throw new Error(
      `Configuration invalide : PAYTECH_ENV doit valoir exactement 'test' ou 'prod' (valeur actuelle: ${JSON.stringify(raw ?? null)}). Aucun mode par défaut silencieux n'est autorisé.`,
    );
  }
  return raw;
}

export function readPayTechConfig(): PaymentProviderConfig {
  const apiKey = Deno.env.get('PAYTECH_API_KEY')?.trim() ?? '';
  const apiSecret = Deno.env.get('PAYTECH_API_SECRET')?.trim() ?? '';
  const env = resolvePayTechEnv();
  const baseUrl = Deno.env.get('PAYTECH_API_BASE_URL')?.trim() || PAYTECH_API_BASE;

  const supabaseUrl = (Deno.env.get('SUPABASE_URL') ?? '').replace(/\/$/, '');
  const defaultWebhook = supabaseUrl
    ? `${supabaseUrl}/functions/v1/payments-paytech-webhook`
    : '';
  const redirects = resolvePayTechRedirectUrls(supabaseUrl);

  return {
    apiKey,
    apiSecret,
    env,
    baseUrl,
    webhookUrl: Deno.env.get('PAYTECH_WEBHOOK_URL')?.trim() || defaultWebhook,
    successUrl: redirects.successUrl,
    cancelUrl: redirects.cancelUrl,
  };
}

/** Mêmes identifiants PayTech (clé/secret/env/base URL) que readPayTechConfig,
 * mais webhook et pages de retour dédiés aux billets/pass — jamais les URLs
 * de retour crédits, pour ne pas mélanger les deux flux. Pas de nouvelle
 * variable d'environnement : dérivé de SUPABASE_URL, comme le fait déjà
 * readPayTechConfig quand PAYTECH_WEBHOOK_URL/PAYTECH_SUCCESS_URL/
 * PAYTECH_CANCEL_URL ne sont pas définies. */
export function readPayTechConfigForTickets(): PaymentProviderConfig {
  const apiKey = Deno.env.get('PAYTECH_API_KEY')?.trim() ?? '';
  const apiSecret = Deno.env.get('PAYTECH_API_SECRET')?.trim() ?? '';
  const env = resolvePayTechEnv();
  const baseUrl = Deno.env.get('PAYTECH_API_BASE_URL')?.trim() || PAYTECH_API_BASE;
  const supabaseUrl = (Deno.env.get('SUPABASE_URL') ?? '').replace(/\/$/, '');

  return {
    apiKey,
    apiSecret,
    env,
    baseUrl,
    webhookUrl: supabaseUrl ? `${supabaseUrl}/functions/v1/payments-paytech-ticket-webhook` : '',
    successUrl: supabaseUrl ? `${supabaseUrl}/functions/v1/ticket-payment-return?mode=success` : '',
    cancelUrl: supabaseUrl ? `${supabaseUrl}/functions/v1/ticket-payment-return?mode=cancel` : '',
  };
}

/** Session de checkout PayTech générique — le seul appel HTTP réel vers
 * PayTech. Utilisée à la fois par l'achat de crédits (ci-dessous, via
 * createPayTechCheckoutSession) et par l'achat de billets/pass (Phase 4,
 * ticket-purchase-initiate) : même mécanique d'authentification et de
 * requête, jamais dupliquée — seul ce qui change réellement (libellé,
 * ref_command, custom_field, URLs de retour) est paramétré par l'appelant. */
export async function createPayTechCheckoutSessionGeneric(input: {
  config: PaymentProviderConfig;
  refCommand: string;
  itemName: string;
  amountFcfa: number;
  commandName: string;
  successUrl: string;
  cancelUrl: string;
  customField: Record<string, unknown>;
}): Promise<CreditCheckoutSession> {
  const { config } = input;

  if (!config.apiKey || !config.apiSecret) {
    throw new Error('paytech_credentials_missing');
  }
  if (!config.webhookUrl) {
    throw new Error('paytech_webhook_url_missing');
  }
  if (!isPayTechRedirectUrl(input.successUrl)) {
    throw new Error('paytech_success_url_invalid');
  }
  if (!isPayTechRedirectUrl(input.cancelUrl)) {
    throw new Error('paytech_cancel_url_invalid');
  }

  const body = {
    item_name: input.itemName,
    item_price: input.amountFcfa,
    currency: 'XOF',
    ref_command: input.refCommand,
    command_name: input.commandName,
    env: config.env,
    ipn_url: config.webhookUrl,
    success_url: input.successUrl,
    cancel_url: input.cancelUrl,
    custom_field: JSON.stringify(input.customField),
  };

  const res = await fetch(`${config.baseUrl}/payment/request-payment`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      API_KEY: config.apiKey,
      API_SECRET: config.apiSecret,
    },
    body: JSON.stringify(body),
  });

  const json = (await res.json()) as {
    success?: number;
    token?: string;
    redirect_url?: string;
    redirectUrl?: string;
    message?: string;
  };

  if (!res.ok || json.success !== 1) {
    throw new Error(json.message ?? 'paytech_checkout_failed');
  }

  const checkoutUrl = json.redirect_url ?? json.redirectUrl;
  const token = json.token;

  if (!checkoutUrl || !token) {
    throw new Error('paytech_checkout_incomplete');
  }

  return {
    checkoutUrl,
    providerToken: token,
    refCommand: input.refCommand,
  };
}

export async function createPayTechCheckoutSession(input: {
  config: PaymentProviderConfig;
  refCommand: string;
  itemName: string;
  amountFcfa: number;
  credits: number;
  paymentTransactionId: string;
  userId: string;
  commandName?: string;
  purpose?: string;
}): Promise<CreditCheckoutSession> {
  return createPayTechCheckoutSessionGeneric({
    config: input.config,
    refCommand: input.refCommand,
    itemName: input.itemName,
    amountFcfa: input.amountFcfa,
    commandName: input.commandName ?? `Achat ${input.credits} crédits INVORA`,
    successUrl: appendQueryParam(input.config.successUrl, 'tx', input.paymentTransactionId),
    cancelUrl: appendQueryParam(input.config.cancelUrl, 'tx', input.paymentTransactionId),
    customField: {
      payment_transaction_id: input.paymentTransactionId,
      user_id: input.userId,
      credits: input.credits,
      purpose: input.purpose ?? 'invora_credit_purchase',
    },
  });
}

function parsePayload(rawBody: string, contentType: string): PayTechIpnPayload {
  const ct = contentType.toLowerCase();
  if (ct.includes('application/json')) {
    return JSON.parse(rawBody) as PayTechIpnPayload;
  }

  const params = new URLSearchParams(rawBody);
  const out: PayTechIpnPayload = {};
  for (const [key, value] of params.entries()) {
    (out as Record<string, string>)[key] = value;
  }
  return out;
}

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifyPayTechIpn(
  rawBody: string,
  contentType: string,
  config: PaymentProviderConfig,
): Promise<{ valid: boolean; payload: PayTechIpnPayload }> {
  const payload = parsePayload(rawBody, contentType);
  const { apiKey, apiSecret } = config;

  if (!apiKey || !apiSecret) {
    return { valid: false, payload };
  }

  if (payload.hmac_compute) {
    const price = payload.final_item_price ?? payload.item_price ?? '';
    const message = `${price}|${payload.ref_command ?? ''}|${apiKey}`;
    const expected = await hmacSha256Hex(apiSecret, message);
    return { valid: timingSafeEqual(expected, payload.hmac_compute), payload };
  }

  if (payload.api_key_sha256 && payload.api_secret_sha256) {
    const expectedKey = await sha256Hex(apiKey);
    const expectedSecret = await sha256Hex(apiSecret);
    const valid =
      timingSafeEqual(expectedKey, payload.api_key_sha256) &&
      timingSafeEqual(expectedSecret, payload.api_secret_sha256);
    return { valid, payload };
  }

  return { valid: false, payload };
}

export function payTechProviderEventId(payload: PayTechIpnPayload): string {
  const token = payload.token ?? 'no-token';
  const type = payload.type_event ?? 'unknown';
  const ref = payload.ref_command ?? 'no-ref';
  return `${type}:${token}:${ref}`;
}

export function payTechAmountFcfa(payload: PayTechIpnPayload): number | null {
  const raw = payload.final_item_price ?? payload.item_price;
  if (raw == null || raw === '') return null;
  const n = Number(raw);
  return Number.isFinite(n) ? Math.round(n) : null;
}
