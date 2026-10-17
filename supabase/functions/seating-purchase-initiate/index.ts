import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import {
  createPayTechCheckoutSession,
  readPayTechConfig,
} from '../_shared/credit-payments/paytech-provider.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

/**
 * Checkout PayTech pour l’option plan de salle (10 000 FCFA).
 * Hors credit-purchase-initiate : aucun crédit wallet n’est ajouté.
 */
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

    const body = (await req.json()) as { eventId?: string };
    const eventId = typeof body.eventId === 'string' && body.eventId.length > 0 ? body.eventId : null;
    if (!eventId) {
      return new Response(JSON.stringify({ error: 'event_required' }), {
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

    const { data: purchase, error: purchaseError } = await supabaseUser.rpc(
      'create_seating_plan_checkout',
      { p_event_id: eventId },
    );

    if (purchaseError || !purchase) {
      return new Response(JSON.stringify({ error: purchaseError?.message ?? 'purchase_failed' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const row = purchase as Record<string, unknown>;
    const paymentTransactionId = row.paymentTransactionId ? String(row.paymentTransactionId) : '';
    const refCommand = row.refCommand ? String(row.refCommand) : '';
    const amountFcfa = Number(row.amountFcfa);
    const packLabel = String(row.packLabel ?? 'Plan de salle interactif');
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
      credits: 0,
      paymentTransactionId,
      userId: userData.user.id,
      commandName: 'Plan de salle INVORA',
      purpose: 'invora_seating_plan_fee',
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
        credits: 0,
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
