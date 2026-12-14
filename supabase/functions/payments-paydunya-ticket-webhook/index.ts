import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import {
  confirmPayDunyaInvoice,
  parsePayDunyaNotice,
  payDunyaHashMatches,
  readPayDunyaConfig,
} from '../_shared/credit-payments/paydunya-provider.ts';
import { logFunctionError } from '../_shared/safe-log.ts';

/** Notification PayDunya — billets et passes. Confirmation serveur avant émission. */
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok');
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });

  const rawBody = await req.text();
  const contentType = req.headers.get('content-type') ?? 'application/x-www-form-urlencoded';

  try {
    const config = readPayDunyaConfig('tickets');
    const notice = parsePayDunyaNotice(rawBody, contentType);
    if (!(await payDunyaHashMatches(config, notice))) {
      return new Response('Forbidden', { status: 403 });
    }
    if (!notice.token) return new Response('token_required', { status: 400 });

    const confirmed = await confirmPayDunyaInvoice(config, notice.token);
    const paymentAttemptId = confirmed.custom.payment_attempt_id || notice.custom.payment_attempt_id || '';
    if (!paymentAttemptId) return new Response('payment_attempt_id_required', { status: 400 });

    const status = confirmed.status;
    if (status === 'pending') return new Response('OK', { status: 200 });
    const eventType = status === 'completed' ? 'payment.succeeded' : 'payment.failed';

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const { error } = await supabase.rpc('process_payment_webhook', {
      p_provider_id: 'paydunya',
      p_provider_event_id: `paydunya:${notice.token}:${paymentAttemptId}`,
      p_event_type: eventType,
      p_payment_attempt_id: paymentAttemptId,
      p_amount_fcfa: confirmed.amountFcfa ?? 0,
      p_provider_ref: notice.token,
      p_payload: { ...notice.raw, payment_method: 'PayDunya', custom_data: confirmed.custom },
      p_allow_test_amount: config.env === 'test',
    });
    if (error) throw error;
    return new Response('OK', { status: 200 });
  } catch (err) {
    logFunctionError('payments-paydunya-ticket-webhook', err);
    return new Response('webhook_failed', { status: 500 });
  }
});
