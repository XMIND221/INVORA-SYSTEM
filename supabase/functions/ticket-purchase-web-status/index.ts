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
    const body = (await req.json()) as {
      paymentAttemptId?: string;
      deviceId?: string;
      transactionId?: string;
    };

    const paymentAttemptId = body.paymentAttemptId?.trim() ?? '';
    const deviceId = body.deviceId?.trim() ?? '';
    const transactionId = body.transactionId?.trim() ?? '';

    if (!deviceId || (!paymentAttemptId && !transactionId)) {
      return new Response(JSON.stringify({ error: 'missing_fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    let attemptRow: Record<string, unknown> | null = null;

    if (paymentAttemptId) {
      const { data, error } = await supabaseAdmin
        .from('payment_attempts')
        .select('id, transaction_id, metadata, payment_status')
        .eq('id', paymentAttemptId)
        .maybeSingle();
      if (error) throw error;
      attemptRow = data;
    } else {
      const { data, error } = await supabaseAdmin
        .from('payment_attempts')
        .select('id, transaction_id, metadata, payment_status')
        .eq('transaction_id', transactionId)
        .order('created_at', { ascending: false })
        .limit(1);
      if (error) throw error;
      attemptRow = data?.[0] ?? null;
    }

    if (!attemptRow) {
      if (transactionId) {
        const { data: tx, error: txErr } = await supabaseAdmin
          .from('transactions')
          .select('id, amount_cents, payment_status')
          .eq('id', transactionId)
          .maybeSingle();
        if (txErr) throw txErr;
        if (tx && Number(tx.amount_cents) <= 0 && tx.payment_status === 'paid') {
          const { data: tokens, error: tokenErr } = await supabaseAdmin.rpc(
            'get_tickets_for_transaction',
            { p_transaction_id: transactionId },
          );
          if (tokenErr) throw tokenErr;
          const list = Array.isArray(tokens) ? tokens : [];
          const primary =
            list[0] && typeof list[0] === 'object' && list[0] !== null
              ? String((list[0] as Record<string, unknown>).accessToken ?? '')
              : '';
          return new Response(
            JSON.stringify({
              paymentAttemptId: null,
              transactionId,
              attemptStatus: 'paid',
              paymentStatus: 'paid',
              reconciled: true,
              primaryTicketToken: primary || null,
              ticketCount: list.length,
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
          );
        }
      }
      return new Response(JSON.stringify({ error: 'payment_attempt_not_found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const meta = (attemptRow.metadata ?? {}) as Record<string, unknown>;
    const metaDevice = typeof meta.device_id === 'string' ? meta.device_id.trim() : '';
    if (!metaDevice || metaDevice !== deviceId) {
      return new Response(JSON.stringify({ error: 'forbidden' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const attemptId = String(attemptRow.id);
    const { data: status, error: statusErr } = await supabaseAdmin.rpc('reconcile_payment_attempt', {
      p_payment_attempt_id: attemptId,
    });

    if (statusErr || !status) {
      return new Response(JSON.stringify({ error: statusErr?.message ?? 'status_failed' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const row = status as Record<string, unknown>;
    const tokens = Array.isArray(row.ticketTokens) ? row.ticketTokens : [];
    const primary =
      row.primaryTicketToken != null
        ? String(row.primaryTicketToken)
        : tokens[0] && typeof tokens[0] === 'object' && tokens[0] !== null
          ? String((tokens[0] as Record<string, unknown>).accessToken ?? '')
          : '';

    return new Response(
      JSON.stringify({
        paymentAttemptId: attemptId,
        transactionId: String(row.transactionId ?? attemptRow.transaction_id ?? ''),
        attemptStatus: String(row.attemptStatus ?? attemptRow.payment_status ?? 'pending'),
        paymentStatus: String(row.paymentStatus ?? 'none'),
        reconciled: Boolean(row.reconciled),
        primaryTicketToken: primary || null,
        ticketCount: tokens.length,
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
