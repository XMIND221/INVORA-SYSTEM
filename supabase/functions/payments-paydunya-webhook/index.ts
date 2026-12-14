import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import {
  confirmPayDunyaInvoice,
  parsePayDunyaNotice,
  payDunyaHashMatches,
  readPayDunyaConfig,
} from '../_shared/credit-payments/paydunya-provider.ts';
import { logFunctionError } from '../_shared/safe-log.ts';

/** Notification PayDunya — crédits, frais de création, plan de salle.
 * Le portefeuille n’est crédité qu’après confirmation de la facture chez PayDunya.
 */
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok');
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });

  const rawBody = await req.text();
  const contentType = req.headers.get('content-type') ?? 'application/x-www-form-urlencoded';

  try {
    const config = readPayDunyaConfig('credits');
    const notice = parsePayDunyaNotice(rawBody, contentType);
    if (!(await payDunyaHashMatches(config, notice))) {
      return new Response('Forbidden', { status: 403 });
    }
    if (!notice.token) return new Response('token_required', { status: 400 });

    const confirmed = await confirmPayDunyaInvoice(config, notice.token);
    const refCommand = confirmed.custom.ref_command || notice.custom.ref_command || '';
    if (!refCommand) return new Response('ref_command_required', { status: 400 });

    const status = confirmed.status;
    const eventType =
      status === 'completed' ? 'sale_complete' : status === 'cancelled' ? 'sale_canceled' : 'sale_failed';
    if (status === 'pending') return new Response('OK', { status: 200 });

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const { error } = await supabase.rpc('process_paytech_credit_webhook', {
      p_provider_event_id: `paydunya:${notice.token}:${refCommand}`,
      p_event_type: eventType,
      p_ref_command: refCommand,
      p_provider_token: notice.token,
      p_amount_fcfa: confirmed.amountFcfa,
      p_payload: {
        ...notice.raw,
        payment_method: 'PayDunya',
        custom_data: confirmed.custom,
      },
      p_allow_test_amount: config.env === 'test',
    });
    if (error) throw error;
    return new Response('OK', { status: 200 });
  } catch (err) {
    logFunctionError('payments-paydunya-webhook', err);
    return new Response('webhook_failed', { status: 500 });
  }
});
