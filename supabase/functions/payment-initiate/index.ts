import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const PHONE_RE = /^\+[0-9]{8,15}$/;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const body = (await req.json()) as {
      eventId: string;
      ticketTypeId: string;
      quantity: number;
      buyerName: string;
      buyerPhone: string;
      buyerEmail?: string;
      providerId?: string;
      deviceId?: string;
    };

    if (!body.eventId || !body.ticketTypeId || !body.buyerName?.trim()) {
      return new Response(JSON.stringify({ error: 'missing_fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const qty = Number(body.quantity ?? 1);
    if (!Number.isFinite(qty) || qty < 1 || qty > 20) {
      return new Response(JSON.stringify({ error: 'invalid_quantity' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const phone = body.buyerPhone?.replace(/\s/g, '') ?? '';
    if (!PHONE_RE.test(phone)) {
      return new Response(JSON.stringify({ error: 'invalid_phone' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const { data, error } = await supabase.rpc('initiate_vendre_checkout', {
      p_event_id: body.eventId,
      p_ticket_type_id: body.ticketTypeId,
      p_quantity: qty,
      p_buyer_name: body.buyerName.trim(),
      p_buyer_phone: phone,
      p_buyer_email: body.buyerEmail ?? null,
      p_provider_id: body.providerId ?? 'bictorys',
      p_device_id: body.deviceId ?? null,
    });

    if (error) {
      const status = error.message?.includes('rate_limited') ? 429 : 500;
      return new Response(JSON.stringify({ error: error.message }), {
        status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ checkout: data }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
