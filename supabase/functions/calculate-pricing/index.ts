import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { priceFcfa, eventId } = (await req.json()) as {
      priceFcfa: number;
      eventId?: string | null;
    };
    if (typeof priceFcfa !== 'number' || priceFcfa < 0) {
      return new Response(JSON.stringify({ error: 'invalid_price' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    );

    const { data, error } = await supabase.rpc('calculate_vendre_pricing_quote', {
      p_price_fcfa: priceFcfa,
      p_quantity: 1,
      p_event_id: eventId ?? null,
    });

    if (error) throw error;

    const row = Array.isArray(data) ? data[0] : data;
    return new Response(JSON.stringify({ pricing: row }), {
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
