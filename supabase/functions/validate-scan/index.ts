import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { legacyDisabledResponse, legacyFunctionDisabled } from '../_shared/legacy-guard.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (legacyFunctionDisabled()) {
    return legacyDisabledResponse(corsHeaders);
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } },
    );

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid JWT' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = (await req.json()) as {
      eventId: string;
      passReference: string;
    };

    const { data: existing } = await supabase
      .from('scans')
      .select('pass_reference')
      .eq('event_id', body.eventId)
      .eq('pass_reference', body.passReference)
      .limit(1);

    const result = existing && existing.length > 0 ? 'duplicate' : 'valid';

    const { data: scan, error } = await supabase
      .from('scans')
      .insert({
        event_id: body.eventId,
        scanner_id: user.id,
        pass_reference: body.passReference,
        result,
      })
      .select()
      .single();

    if (error) throw error;

    return new Response(JSON.stringify({ scan, result }), {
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
