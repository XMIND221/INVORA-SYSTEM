import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { sendInvoiceWhatsApp, type DeliveryInvoice } from '../_shared/invoice-delivery.ts';
import { logFunctionError } from '../_shared/safe-log.ts';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

/**
 * Envoie la facture sur WhatsApp, toujours au numéro enregistré sur la facture (jamais à un numéro fourni ici).
 *  - depuis l'app : { invoiceId, resend? } avec la session de l'organisateur ;
 *  - depuis la page /payer : { token } après une modification (une seule fois par version).
 */
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  const admin = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
  try {
    const body = (await req.json().catch(() => ({}))) as { invoiceId?: string; token?: string; resend?: boolean };
    let invoiceId: string | null = null;
    let kind: 'first' | 'resend' = 'first';

    if (typeof body.token === 'string' && body.token.length >= 32) {
      const { data } = await admin.from('organizer_invoices').select('id').eq('pay_token', body.token).maybeSingle();
      invoiceId = data?.id ?? null;
    } else if (typeof body.invoiceId === 'string') {
      const authHeader = req.headers.get('Authorization') ?? '';
      const userClient = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_ANON_KEY') ?? '', {
        global: { headers: { Authorization: authHeader } },
      });
      const { data: u } = await userClient.auth.getUser();
      if (!u.user) return json({ error: 'unauthorized' }, 401);
      const { data } = await admin
        .from('organizer_invoices')
        .select('id')
        .eq('id', body.invoiceId)
        .eq('organizer_id', u.user.id)
        .maybeSingle();
      invoiceId = data?.id ?? null;
      if (body.resend) kind = 'resend';
    }
    if (!invoiceId) return json({ error: 'invoice_not_found' }, 404);

    const { data: claim, error } = await admin.rpc('claim_invoice_whatsapp_send', { p_invoice_id: invoiceId, p_kind: kind });
    if (error) throw error;
    const row = claim as ({ send: boolean; reason?: string } & DeliveryInvoice) | null;
    if (!row?.send) return json({ sent: false, reason: row?.reason ?? 'skipped' });

    const result = await sendInvoiceWhatsApp(row, 'invoice');
    if (!result.ok) {
      // On rend la main pour permettre un nouvel essai.
      await admin.from('organizer_invoices').update({ whatsapp_sent_revision: 0 }).eq('id', invoiceId);
      return json({ sent: false, reason: result.error }, 502);
    }
    return json({ sent: true });
  } catch (err) {
    logFunctionError('invoice-whatsapp-send', err);
    return json({ error: 'send_failed' }, 500);
  }
});
