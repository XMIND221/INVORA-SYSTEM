import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import {
  paymentApiKey,
  resolvePaymentAdapter,
} from '../_shared/payment-adapters/index.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const body = (await req.json()) as {
      paymentAttemptId: string;
      providerId: string;
    };

    if (!body.paymentAttemptId || !body.providerId) {
      return new Response(JSON.stringify({ error: 'missing_fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const { data: attempt, error: attemptError } = await supabase
      .from('payment_attempts')
      .select('id, amount_fcfa, currency, provider_id, payment_status, metadata, user_id')
      .eq('id', body.paymentAttemptId)
      .maybeSingle();

    if (attemptError || !attempt) {
      return new Response(JSON.stringify({ error: 'payment_attempt_not_found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // SECURITY FIX (Phase 1B, critique #4) : verify_jwt=true dans config.toml
    // n'exige que la clé anon publique, pas une session utilisateur — cette
    // route ne vérifiait donc aucune identité ni propriété du paiement, ce
    // qui permettait de fournir un paymentAttemptId d'un tiers pour
    // régénérer/sonder sa session de paiement. Quand la tentative est liée à
    // un compte (user_id renseigné), on exige désormais que l'appelant soit
    // authentifié et propriétaire. Les checkouts invités légitimes
    // (user_id NULL, achat sans compte) restent inchangés.
    if (attempt.user_id) {
      const authHeader = req.headers.get('Authorization') ?? '';
      const token = authHeader.replace(/^Bearer\s+/i, '');
      if (!token) {
        return new Response(JSON.stringify({ error: 'auth_required' }), {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const { data: userData, error: userError } = await supabase.auth.getUser(token);
      if (userError || !userData?.user || userData.user.id !== attempt.user_id) {
        return new Response(JSON.stringify({ error: 'forbidden_not_payment_owner' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    if (attempt.payment_status !== 'pending') {
      return new Response(JSON.stringify({ error: 'payment_attempt_not_pending' }), {
        status: 409,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: providerRow } = await supabase
      .from('payment_providers')
      .select('id, config, is_active')
      .eq('id', body.providerId)
      .maybeSingle();

    if (!providerRow?.is_active) {
      return new Response(JSON.stringify({ error: 'provider_inactive' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const config = (providerRow.config as Record<string, unknown>) ?? {};
    const adapterKey = String(config.adapter ?? body.providerId);
    const adapter = resolvePaymentAdapter(body.providerId, adapterKey);

    const session = await adapter.createCheckoutSession(
      {
        paymentAttemptId: body.paymentAttemptId,
        providerId: body.providerId,
        amountFcfa: attempt.amount_fcfa,
        currency: attempt.currency ?? 'XOF',
        metadata: (attempt.metadata as Record<string, unknown>) ?? {},
      },
      config,
      { apiKey: paymentApiKey(body.providerId) },
    );

    const { error: updateError } = await supabase.rpc('update_payment_attempt_checkout', {
      p_payment_attempt_id: body.paymentAttemptId,
      p_checkout_url: session.checkoutUrl,
      p_provider_ref: session.providerRef,
    });

    if (updateError) throw updateError;

    return new Response(
      JSON.stringify({
        checkoutUrl: session.checkoutUrl,
        providerRef: session.providerRef,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
