import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import {
  createBictorysCheckout,
  readBictorysConfig,
} from '../_shared/credit-payments/bictorys-provider.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

/**
 * Checkout d’un pack de messages WhatsApp (« Prévenir les invités »).
 * Aucun crédit d’accès : le webhook crédite le portefeuille de messages (kind = message_pack).
 * Même circuit que seating-purchase-initiate.
 */
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return json({ error: 'unauthorized' }, 401);

    const body = (await req.json().catch(() => ({}))) as { packCode?: unknown };
    const packCode =
      typeof body.packCode === 'string' && /^msg_\d{2,5}$/.test(body.packCode) ? body.packCode : null;
    if (!packCode) return json({ error: 'pack_required' }, 400);

    const supabaseUser = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } },
    );

    const { data: userData, error: userError } = await supabaseUser.auth.getUser();
    if (userError || !userData.user) return json({ error: 'unauthorized' }, 401);

    // Prix et nombre de messages fixés côté base (catalogue), jamais par le téléphone.
    const { data: purchase, error: purchaseError } = await supabaseUser.rpc(
      'create_message_pack_checkout',
      { p_pack_code: packCode },
    );
    if (purchaseError || !purchase) {
      return json({ error: purchaseError?.message ?? 'purchase_failed' }, 400);
    }

    const row = purchase as Record<string, unknown>;
    const paymentTransactionId = row.paymentTransactionId ? String(row.paymentTransactionId) : '';
    const refCommand = row.refCommand ? String(row.refCommand) : '';
    const amountFcfa = Number(row.amountFcfa);
    const messages = Number(row.messages ?? 0);

    const config = readBictorysConfig('credits');
    const session = await createBictorysCheckout({
      config,
      refCommand,
      amountFcfa,
      successUrl: config.successUrl,
      cancelUrl: config.cancelUrl,
    });

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const { error: updateError } = await supabaseAdmin.rpc('update_credit_payment_checkout', {
      p_payment_transaction_id: paymentTransactionId,
      p_checkout_url: session.checkoutUrl,
      p_provider_token: session.providerToken,
    });
    if (updateError) throw updateError;

    return json({
      paymentTransactionId,
      checkoutUrl: session.checkoutUrl,
      refCommand,
      credits: 0,
      messages,
      amountFcfa,
      currency: 'XOF',
    });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : 'unknown_error' }, 500);
  }
});
