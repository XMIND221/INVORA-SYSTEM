import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import {
  allowPayTechWebhookSkipVerify,
  payTechAmountFcfa,
  payTechProviderEventId,
  readPayTechConfig,
  verifyPayTechIpn,
} from '../_shared/credit-payments/paytech-provider.ts';

/**
 * Webhook PayTech — chemin produit : /api/payments/paytech/webhook
 * Déployé Supabase : /functions/v1/payments-paytech-webhook
 * (proxy Vite en local vers ce endpoint)
 */
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok');
  }

  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const rawBody = await req.text();
  const contentType = req.headers.get('content-type') ?? 'application/x-www-form-urlencoded';
  const config = readPayTechConfig();

  const skipVerify = allowPayTechWebhookSkipVerify(config.env);
  const { valid, payload } = await verifyPayTechIpn(rawBody, contentType, config);

  if (!skipVerify && !valid) {
    return new Response('Forbidden', { status: 403 });
  }

  const eventType = payload.type_event ?? 'unknown';
  const refCommand = payload.ref_command ?? '';
  const providerToken = payload.token ?? null;
  const amountFcfa = payTechAmountFcfa(payload);
  const providerEventId = payTechProviderEventId(payload);

  if (!refCommand) {
    return new Response('ref_command_required', { status: 400 });
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  );

  try {
    const allowTestAmount = config.env === 'test';

    const { data, error } = await supabase.rpc('process_paytech_credit_webhook', {
      p_provider_event_id: providerEventId,
      p_event_type: eventType,
      p_ref_command: refCommand,
      p_provider_token: providerToken,
      p_amount_fcfa: amountFcfa,
      p_payload: payload as Record<string, unknown>,
      p_allow_test_amount: allowTestAmount,
    });

    if (error) throw error;

    return new Response('OK', { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'webhook_failed';
    console.error('[payments-paytech-webhook]', message);
    return new Response(message, { status: 500 });
  }
});
