import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import {
  paymentWebhookSecret,
  resolvePaymentAdapter,
} from '../_shared/payment-adapters/index.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type, x-webhook-signature, x-signature',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const url = new URL(req.url);
  const providerId =
    url.searchParams.get('providerId') ??
    req.headers.get('x-provider-id') ??
    '';

  if (!providerId) {
    return new Response(JSON.stringify({ error: 'provider_id_required' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const rawBody = await req.text();
  const secret = paymentWebhookSecret(providerId);

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  );

  const { data: providerRow } = await supabase
    .from('payment_providers')
    .select('id, config')
    .eq('id', providerId)
    .maybeSingle();

  const config = (providerRow?.config as Record<string, unknown>) ?? {};
  const adapterKey = String(config.adapter ?? providerId);
  const adapter = resolvePaymentAdapter(providerId, adapterKey);

  const bictorysEnv = (Deno.env.get('BICTORYS_ENV') ?? '').trim();
  const skipVerify =
    bictorysEnv === 'test' && Deno.env.get('PAYMENT_WEBHOOK_SKIP_VERIFY') === 'true';
  if (!skipVerify) {
    if (!secret) {
      return new Response(JSON.stringify({ error: 'webhook_secret_missing' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const valid = await adapter.verifyWebhook(req, rawBody, secret);
    if (!valid) {
      await supabase.rpc('log_payment_audit', {
        p_action: 'webhook_rejected',
        p_provider_id: providerId,
        p_metadata: { reason: 'invalid_signature' },
      });
      return new Response(JSON.stringify({ error: 'invalid_signature' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
  }

  try {
    const parsed = JSON.parse(rawBody) as unknown;
    const event = adapter.parseWebhookPayload(parsed, providerId);

    if (!event.paymentAttemptId) {
      return new Response(JSON.stringify({ error: 'missing_payment_attempt_id' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data, error } = await supabase.rpc('process_payment_webhook', {
      p_provider_id: event.providerId,
      p_provider_event_id: event.providerEventId,
      p_event_type: event.eventType,
      p_payment_attempt_id: event.paymentAttemptId,
      p_amount_fcfa: event.amountFcfa,
      p_provider_ref: event.providerRef,
      p_payload: event.payload,
    });

    if (error) throw error;

    return new Response(JSON.stringify({ result: data }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
