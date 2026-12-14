import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { createBictorysCheckout, readBictorysConfig } from '../_shared/credit-payments/bictorys-provider.ts';
import { payUrl } from '../_shared/invoice-delivery.ts';
import { logFunctionError } from '../_shared/safe-log.ts';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

/** Page /payer/<jeton> → ouvre le paiement Bictorys du montant figé de la facture. */
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  try {
    const { token } = (await req.json().catch(() => ({}))) as { token?: string };
    if (typeof token !== 'string' || token.length < 32 || !/^[0-9a-f]+$/i.test(token)) {
      return json({ error: 'invoice_not_found' }, 404);
    }
    const admin = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
    const { data, error } = await admin.rpc('create_invoice_payment', { p_token: token });
    if (error) return json({ error: error.message }, 400);
    const row = data as { alreadyPaid: boolean; paymentTransactionId?: string; refCommand?: string; amountFcfa?: number; checkoutUrl?: string | null };
    if (row.alreadyPaid) return json({ alreadyPaid: true });
    if (row.checkoutUrl) return json({ checkoutUrl: row.checkoutUrl });

    const config = readBictorysConfig('credits');
    const back = payUrl(token);
    const session = await createBictorysCheckout({
      config,
      refCommand: String(row.refCommand),
      amountFcfa: Number(row.amountFcfa),
      successUrl: `${back}?retour=succes`,
      cancelUrl: `${back}?retour=annule`,
    });
    const { error: updErr } = await admin.rpc('update_credit_payment_checkout', {
      p_payment_transaction_id: row.paymentTransactionId,
      p_checkout_url: session.checkoutUrl,
      p_provider_token: session.providerToken,
    });
    if (updErr) throw updErr;
    return json({ checkoutUrl: session.checkoutUrl });
  } catch (err) {
    logFunctionError('invoice-pay-initiate', err);
    return json({ error: 'payment_unavailable' }, 500);
  }
});
