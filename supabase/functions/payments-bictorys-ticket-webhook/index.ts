import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import {
  bictorysTicketEventType,
  parseBictorysNotice,
  readBictorysConfig,
  ticketAttemptIdFromReference,
  verifyBictorysWebhook,
} from '../_shared/credit-payments/bictorys-provider.ts';
import { logFunctionError } from '../_shared/safe-log.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok');
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });

  const rawBody = await req.text();
  const config = readBictorysConfig('tickets');
  if (!verifyBictorysWebhook(req.headers.get('x-secret-key'), config.apiSecret)) {
    return new Response('Forbidden', { status: 403 });
  }

  const notice = parseBictorysNotice(rawBody);
  const paymentAttemptId = notice ? ticketAttemptIdFromReference(notice.paymentReference) : '';
  if (!notice || notice.currency !== 'XOF' || !paymentAttemptId) {
    return new Response('invalid_notice', { status: 400 });
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  );

  try {
    const { error } = await supabase.rpc('process_payment_webhook', {
      p_provider_id: 'bictorys',
      p_provider_event_id: `bictorys:${notice.id}:${paymentAttemptId}`,
      p_event_type: bictorysTicketEventType(notice.status),
      p_payment_attempt_id: paymentAttemptId,
      p_amount_fcfa: notice.amount,
      p_provider_ref: notice.id,
      p_payload: JSON.parse(rawBody),
      p_allow_test_amount: false,
    });
    if (error) throw error;
    return new Response('OK', { status: 200 });
  } catch (err) {
    logFunctionError('payments-bictorys-ticket-webhook', err);
    return new Response('webhook_failed', { status: 500 });
  }
});
