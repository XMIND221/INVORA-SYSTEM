import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import {
  createPayTechCheckoutSession,
  readPayTechConfig,
} from '../_shared/credit-payments/paytech-provider.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = (await req.json()) as {
      packId?: string;
      quantity?: number;
      referralCode?: string;
      briefEventId?: string;
    };
    const quantity =
      typeof body.quantity === 'number' && Number.isFinite(body.quantity)
        ? Math.floor(body.quantity)
        : null;
    const packId = typeof body.packId === 'string' && body.packId.length > 0 ? body.packId : null;
    const referralCode =
      typeof body.referralCode === 'string' && body.referralCode.trim().length > 0
        ? body.referralCode.trim()
        : null;
    const briefEventId =
      typeof body.briefEventId === 'string' && body.briefEventId.length > 0 ? body.briefEventId : null;

    if (!briefEventId && !packId && (quantity == null || quantity < 1)) {
      return new Response(JSON.stringify({ error: 'pack_id_or_quantity_required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUser = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } },
    );

    const { data: userData, error: userError } = await supabaseUser.auth.getUser();
    if (userError || !userData.user) {
      return new Response(JSON.stringify({ error: 'unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const purchaseRpc = briefEventId
      ? supabaseUser.rpc('create_brief_order_fee_checkout', { p_event_id: briefEventId })
      : packId
        ? supabaseUser.rpc('create_credit_purchase', {
            p_pack_id: packId,
            p_referral_code: referralCode,
          })
        : supabaseUser.rpc('create_credit_purchase_by_quantity', {
            p_quantity: quantity,
            p_referral_code: referralCode,
          });

    const { data: purchase, error: purchaseError } = await purchaseRpc;

    if (purchaseError || !purchase) {
      return new Response(JSON.stringify({ error: purchaseError?.message ?? 'purchase_failed' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const row = purchase as Record<string, unknown>;
    const paymentTransactionId = row.paymentTransactionId ? String(row.paymentTransactionId) : '';
    const refCommand = row.refCommand ? String(row.refCommand) : '';
    const credits = Number(row.credits ?? 0);
    const amountFcfa = Number(row.amountFcfa);
    const packLabel = String(row.packLabel ?? (briefEventId ? 'Frais de création rapide' : `${credits} crédits INVORA`));
    const alreadyPaid = row.alreadyPaid === true;

    if (alreadyPaid) {
      return new Response(
        JSON.stringify({
          alreadyPaid: true,
          paymentTransactionId,
          checkoutUrl: null,
          refCommand,
          credits: 0,
          amountFcfa,
          currency: 'XOF',
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const config = readPayTechConfig();
    const session = await createPayTechCheckoutSession({
      config,
      refCommand,
      itemName: packLabel,
      amountFcfa,
      credits,
      paymentTransactionId,
      userId: userData.user.id,
      commandName: briefEventId ? 'Frais de création rapide INVORA' : undefined,
      purpose: briefEventId ? 'invora_brief_order_fee' : undefined,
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

    return new Response(
      JSON.stringify({
        paymentTransactionId,
        checkoutUrl: session.checkoutUrl,
        refCommand,
        credits,
        amountFcfa,
        currency: 'XOF',
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown_error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
