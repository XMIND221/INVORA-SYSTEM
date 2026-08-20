import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import {
  allowPayTechWebhookSkipVerify,
  payTechAmountFcfa,
  payTechProviderEventId,
  readPayTechConfigForTickets,
  verifyPayTechIpn,
} from '../_shared/credit-payments/paytech-provider.ts';

/** Webhook PayTech pour billets/pass — pendant de payments-paytech-webhook
 * (crédits), même vérification de signature IPN (verifyPayTechIpn, inchangée),
 * mais route vers process_payment_webhook (déjà réel, déjà idempotent via la
 * contrainte UNIQUE(provider_id, provider_event_id) sur webhook_events),
 * qui confirme la tentative de paiement (confirm_payment_attempt, verrouillée
 * FOR UPDATE, déjà idempotente) puis émet réellement le billet
 * (complete_ticket_payment). Aucun nouveau mécanisme de confirmation créé.
 *
 * custom_field (JSON, fixé par ticket-purchase-initiate) porte
 * payment_attempt_id — seule donnée nécessaire pour retrouver la tentative,
 * jamais un montant ou un statut fourni par le client. */
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok');
  }

  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const rawBody = await req.text();
  const contentType = req.headers.get('content-type') ?? 'application/x-www-form-urlencoded';
  const config = readPayTechConfigForTickets();

  const skipVerify = allowPayTechWebhookSkipVerify(config.env);
  const { valid, payload } = await verifyPayTechIpn(rawBody, contentType, config);

  if (!skipVerify && !valid) {
    return new Response('Forbidden', { status: 403 });
  }

  let paymentAttemptId = '';
  try {
    const custom = payload.custom_field ? (JSON.parse(payload.custom_field) as Record<string, unknown>) : {};
    paymentAttemptId = String(custom.payment_attempt_id ?? '');
  } catch {
    // custom_field absent/illisible — traité ci-dessous comme requête invalide.
  }

  if (!paymentAttemptId) {
    return new Response('payment_attempt_id_required', { status: 400 });
  }

  const eventType = payload.type_event === 'sale_complete' ? 'payment.succeeded' : (payload.type_event ?? 'unknown');
  const amountFcfa = payTechAmountFcfa(payload);
  const providerEventId = payTechProviderEventId(payload);

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  );

  try {
    // Parité credits webhook : tolérance IPN 100–150 F uniquement en PAYTECH_ENV=test.
    // Production (env=prod) → false → égalité stricte confirm_payment_attempt.
    const allowTestAmount = config.env === 'test';

    const { data, error } = await supabase.rpc('process_payment_webhook', {
      p_provider_id: 'paytech',
      p_provider_event_id: providerEventId,
      p_event_type: eventType,
      p_payment_attempt_id: paymentAttemptId,
      p_amount_fcfa: amountFcfa ?? 0,
      p_provider_ref: payload.token ?? '',
      p_payload: payload as Record<string, unknown>,
      p_allow_test_amount: allowTestAmount,
    });

    if (error) throw error;

    return new Response(JSON.stringify({ result: data }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'webhook_failed';
    console.error('[payments-paytech-ticket-webhook]', message);
    return new Response(message, { status: 500 });
  }
});
