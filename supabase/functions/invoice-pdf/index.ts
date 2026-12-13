import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { renderInvoicePdf, type DeliveryInvoice } from '../_shared/invoice-delivery.ts';
import { logFunctionError } from '../_shared/safe-log.ts';

/** PDF public de la facture, lu par WhatsApp (en-tête document) et la page /payer. Accès par jeton secret. */
Deno.serve(async (req) => {
  if (req.method !== 'GET') return new Response('Method Not Allowed', { status: 405 });
  const token = new URL(req.url).searchParams.get('t') ?? '';
  if (token.length < 32 || token.length > 128 || !/^[0-9a-f]+$/i.test(token)) {
    return new Response('Not found', { status: 404 });
  }
  const supabase = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
  try {
    const { data, error } = await supabase.rpc('get_invoice_by_token', { p_token: token });
    if (error) throw error;
    const row = data as { ok?: boolean; invoice?: DeliveryInvoice } | null;
    if (!row?.ok || !row.invoice || row.invoice.status === 'cancelled') return new Response('Not found', { status: 404 });
    const pdf = await renderInvoicePdf(row.invoice);
    return new Response(new Blob([pdf as BlobPart], { type: "application/pdf" }), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="Facture-${row.invoice.number}.pdf"`,
        'Cache-Control': 'private, no-store',
        'X-Robots-Tag': 'noindex',
      },
    });
  } catch (err) {
    logFunctionError('invoice-pdf', err);
    return new Response('Error', { status: 500 });
  }
});
