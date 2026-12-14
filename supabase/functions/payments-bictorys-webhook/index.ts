import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import {
  bictorysCreditEventType,
  parseBictorysNotice,
  readBictorysConfig,
  verifyBictorysWebhook,
} from '../_shared/credit-payments/bictorys-provider.ts';
import { logFunctionError } from '../_shared/safe-log.ts';
import { sendInvoiceWhatsApp, type DeliveryInvoice } from '../_shared/invoice-delivery.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok');
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });

  const rawBody = await req.text();
  const config = readBictorysConfig('credits');
  if (!verifyBictorysWebhook(req.headers.get('x-secret-key'), config.apiSecret)) {
    return new Response('Forbidden', { status: 403 });
  }

  const notice = parseBictorysNotice(rawBody);
  if (!notice || notice.currency !== 'XOF') {
    return new Response('invalid_notice', { status: 400 });
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  );

  try {
    const { data: result, error } = await supabase.rpc('process_paytech_credit_webhook', {
      p_provider_event_id: `bictorys:${notice.id}:${notice.paymentReference}`,
      p_event_type: bictorysCreditEventType(notice.status),
      p_ref_command: notice.paymentReference,
      p_provider_token: notice.id,
      p_amount_fcfa: notice.amount,
      p_payload: JSON.parse(rawBody),
      p_allow_test_amount: false,
    });
    if (error) throw error;

    // Facture organisateur réglée → facture acquittée envoyée sur WhatsApp (une seule fois).
    const r = result as { status?: string; kind?: string; invoiceId?: string } | null;
    if (r?.kind === 'organizer_invoice' && r.invoiceId && (r.status === 'completed' || r.status === 'already_completed')) {
      try {
        const { data: claim } = await supabase.rpc('claim_invoice_whatsapp_send', { p_invoice_id: r.invoiceId, p_kind: 'paid' });
        const row = claim as ({ send: boolean } & DeliveryInvoice) | null;
        if (row?.send) await sendInvoiceWhatsApp(row, 'paid');
      } catch (notifyErr) {
        logFunctionError('payments-bictorys-webhook:invoice-paid', notifyErr);
      }
    }
    return new Response('OK', { status: 200 });
  } catch (err) {
    logFunctionError('payments-bictorys-webhook', err);
    return new Response('webhook_failed', { status: 500 });
  }
});
