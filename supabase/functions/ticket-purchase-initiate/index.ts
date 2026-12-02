import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import {
  createPayTechCheckoutSessionGeneric,
  readPayTechConfigForTickets,
} from '../_shared/credit-payments/paytech-provider.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

/** Phase 4 — initie un achat réel de billet/pass et branche PayTech, en
 * réutilisant exactement le mécanisme déjà réel et fonctionnel pour l'achat
 * de crédits (credit-purchase-initiate) : même fonction HTTP PayTech
 * (createPayTechCheckoutSessionGeneric), mêmes identifiants, même schéma de
 * signature webhook. Ne crée aucun système de paiement parallèle — appelle
 * le moteur de checkout existant (initiate_vendre_checkout) qui, lui,
 * effectue tous les contrôles serveur (établissement publié/approuvé, offre
 * active, période de vente, stock, prix et commission réels). */
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'auth_required' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = (await req.json()) as {
      eventId?: string;
      ticketTypeId?: string;
      quantity?: number;
      lines?: { ticketTypeId?: string; seats?: number }[];
      buyerName?: string;
      buyerPhone?: string;
      buyerEmail?: string;
      deviceId?: string;
    };

    const lines = (body.lines ?? [])
      .map((row) => ({
        ticketTypeId: String(row.ticketTypeId ?? '').trim(),
        seats: Math.trunc(Number(row.seats ?? 0)),
      }))
      .filter((row) => row.ticketTypeId && row.seats >= 1);

    if (!body.eventId || !body.buyerName?.trim() || !body.buyerPhone?.trim()) {
      return new Response(JSON.stringify({ error: 'missing_fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (lines.length === 0 && !body.ticketTypeId) {
      return new Response(JSON.stringify({ error: 'missing_fields' }), {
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
      return new Response(JSON.stringify({ error: 'auth_required' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    // initiate_vendre_checkout effectue tous les contrôles serveur réels :
    // établissement publié/approuvé, offre active, stock disponible, et
    // calcule prix/frais/commission depuis la base — rien de tout cela
    // n'est accepté depuis ce corps de requête.
    const checkoutRpc =
      lines.length > 0
        ? supabaseAdmin.rpc('initiate_vendre_basket_checkout', {
            p_event_id: body.eventId,
            p_lines: lines,
            p_buyer_name: body.buyerName.trim(),
            p_buyer_phone: body.buyerPhone.trim(),
            p_buyer_email: body.buyerEmail?.trim() || null,
            p_provider_id: 'paytech',
            p_device_id: body.deviceId ?? null,
          })
        : supabaseAdmin.rpc('initiate_vendre_checkout', {
            p_event_id: body.eventId,
            p_ticket_type_id: body.ticketTypeId,
            p_quantity: Number(body.quantity ?? 1),
            p_buyer_name: body.buyerName.trim(),
            p_buyer_phone: body.buyerPhone.trim(),
            p_buyer_email: body.buyerEmail?.trim() || null,
            p_provider_id: 'paytech',
            p_device_id: body.deviceId ?? null,
          });

    const { data: checkout, error: checkoutError } = await checkoutRpc;

    if (checkoutError || !checkout) {
      const status = checkoutError?.message?.includes('rate_limited') ? 429 : 400;
      return new Response(JSON.stringify({ error: checkoutError?.message ?? 'checkout_failed' }), {
        status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const row = checkout as Record<string, unknown>;
    const transactionId = String(row.transactionId);
    const amountFcfa = Number(row.amountFcfa);

    // Phase 3 — associe l’acheteur authentifié à la transaction (sans modifier
    // PayTech / montants / IPN). Nécessaire pour les notifications in-app.
    const { error: bindErr } = await supabaseAdmin.rpc('bind_checkout_buyer', {
      p_transaction_id: transactionId,
      p_user_id: userData.user.id,
    });
    if (bindErr) console.warn('bind_checkout_buyer', bindErr.message);

    // initiate_vendre_checkout finalise déjà un achat gratuit (montant nul)
    // et émet le billet immédiatement — rien à envoyer à PayTech, et
    // payment_attempts ne peut structurellement pas représenter 0 FCFA
    // (CHECK amount_fcfa > 0). Retourne directement le succès.
    if (row.free === true || !row.paymentAttemptId) {
      const { error: notifyErr } = await supabaseAdmin.rpc('ensure_purchase_notifications', {
        p_transaction_id: transactionId,
      });
      if (notifyErr) console.warn('ensure_purchase_notifications', notifyErr.message);

      return new Response(
        JSON.stringify({
          free: true,
          transactionId,
          paymentAttemptId: null,
          checkoutUrl: null,
          amountFcfa: 0,
          currency: 'XOF',
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const paymentAttemptId = String(row.paymentAttemptId);
    const existingUrl = typeof row.checkoutUrl === 'string' ? row.checkoutUrl : '';
    if (row.reused === true && existingUrl.startsWith('http')) {
      return new Response(
        JSON.stringify({
          paymentAttemptId,
          transactionId,
          checkoutUrl: existingUrl,
          amountFcfa,
          currency: 'XOF',
          reused: true,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const { data: claim, error: claimError } = await supabaseAdmin.rpc('claim_ticket_paytech_session', {
      p_payment_attempt_id: paymentAttemptId,
    });
    const claimMissing = /claim_ticket_paytech_session|PGRST202|does not exist|Could not find/i.test(
      claimError?.message ?? '',
    );
    if (claimError && !claimMissing) throw claimError;
    if (!claimError) {
      const claimRow = (claim ?? {}) as { claimed?: boolean; checkoutUrl?: string | null };
      if (typeof claimRow.checkoutUrl === 'string' && claimRow.checkoutUrl.startsWith('http')) {
        return new Response(
          JSON.stringify({
            paymentAttemptId,
            transactionId,
            checkoutUrl: claimRow.checkoutUrl,
            amountFcfa,
            currency: 'XOF',
            reused: true,
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
        );
      }
      if (claimRow.claimed !== true) {
        return new Response(JSON.stringify({ error: 'checkout_already_opening' }), {
          status: 409,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    const config = readPayTechConfigForTickets();
    const cardCount = lines.length > 0 ? lines.length : Math.max(1, Math.trunc(Number(body.quantity ?? 1)));
    const eventQ = `&eventId=${encodeURIComponent(body.eventId)}`;
    const session = await createPayTechCheckoutSessionGeneric({
      config,
      refCommand: `ticket_${paymentAttemptId}`,
      itemName: cardCount > 1 ? `INVORA — ${cardCount} cartes` : 'Billet/pass INVORA',
      amountFcfa,
      commandName: cardCount > 1 ? `Achat ${cardCount} cartes INVORA` : 'Achat billet/pass INVORA',
      successUrl: `${config.successUrl}&attempt=${encodeURIComponent(paymentAttemptId)}${eventQ}`,
      cancelUrl: `${config.cancelUrl}&attempt=${encodeURIComponent(paymentAttemptId)}${eventQ}`,
      customField: {
        payment_attempt_id: paymentAttemptId,
        transaction_id: transactionId,
        user_id: userData.user.id,
        purpose: 'invora_ticket_purchase',
        quantity: cardCount,
      },
    });

    const { error: updateError } = await supabaseAdmin.rpc('update_payment_attempt_checkout', {
      p_payment_attempt_id: paymentAttemptId,
      p_checkout_url: session.checkoutUrl,
      p_provider_ref: session.providerToken,
    });

    if (updateError) throw updateError;

    return new Response(
      JSON.stringify({
        paymentAttemptId,
        transactionId,
        checkoutUrl: session.checkoutUrl,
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
