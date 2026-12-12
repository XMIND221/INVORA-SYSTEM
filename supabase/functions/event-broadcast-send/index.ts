import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { dispatchItem, type DispatchItem } from '../_shared/notification-providers.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

/** Temps max passé à envoyer dans un appel ; l'app rappelle avec broadcastId s'il en reste. */
const TIME_BUDGET_MS = 100_000;
const CONCURRENCY = 8;

/**
 * « Prévenir les invités » :
 * 1. send_event_broadcast (en tant qu'organisateur : propriété, solde, débit, mise en file) ;
 * 2. envoi immédiat des WhatsApp de CE message (clé service), comme invite-distribute.
 * Reprise : { broadcastId } renvoie les messages encore en file (propriétaire vérifié par RLS).
 */
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return json(401, { error: 'unauthorized' });

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

    const supabaseUser = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userError } = await supabaseUser.auth.getUser();
    if (userError || !userData.user) return json(401, { error: 'unauthorized' });

    const body = (await req.json().catch(() => ({}))) as {
      eventId?: unknown;
      template?: unknown;
      params?: unknown;
      audience?: unknown;
      broadcastId?: unknown;
    };

    let broadcastId: string;
    let eventId: string;
    let result: Record<string, unknown> = {};

    if (typeof body.broadcastId === 'string' && body.broadcastId.length > 0) {
      // Reprise : RLS ne renvoie la ligne qu'à l'organisateur / l'expéditeur.
      const { data: row, error } = await supabaseUser
        .from('event_broadcasts')
        .select('id, event_id')
        .eq('id', body.broadcastId)
        .maybeSingle();
      if (error || !row) return json(404, { error: 'broadcast_not_found' });
      broadcastId = String(row.id);
      eventId = String(row.event_id);
    } else {
      if (typeof body.eventId !== 'string' || typeof body.template !== 'string') {
        return json(400, { error: 'invalid_request' });
      }
      const params =
        body.params && typeof body.params === 'object' && !Array.isArray(body.params) ? body.params : {};
      const { data, error } = await supabaseUser.rpc('send_event_broadcast', {
        p_event_id: body.eventId,
        p_template: body.template,
        p_params: params,
        p_audience: typeof body.audience === 'string' ? body.audience : 'all',
      });
      if (error || !data) return json(400, { error: error?.message ?? 'send_failed' });
      result = data as Record<string, unknown>;
      broadcastId = String(result.broadcastId ?? '');
      eventId = body.eventId;
      if (!broadcastId) return json(500, { error: 'broadcast_missing' });
    }

    const admin = createClient(supabaseUrl, serviceKey);
    const started = Date.now();
    let sent = 0;
    let failed = 0;
    let lastError: string | null = null;

    const dispatchOne = async (raw: DispatchItem) => {
      const item: DispatchItem = {
        queueId: String(raw.queueId),
        channel: String(raw.channel),
        recipientEmail: raw.recipientEmail ?? null,
        recipientPhone: raw.recipientPhone ?? null,
        recipientUserId: raw.recipientUserId ?? null,
        subject: raw.subject,
        body: String(raw.body ?? ''),
        kind: raw.kind ?? null,
        eventId: raw.eventId ?? null,
        variables: raw.variables && typeof raw.variables === 'object' ? raw.variables : null,
      };
      const res = await dispatchItem(item);
      const { error: finErr } = await admin.rpc('finalize_notification_dispatch', {
        p_queue_id: item.queueId,
        p_success: res.ok,
        p_provider: res.provider,
        p_provider_message_id: res.ok ? res.messageId : null,
        p_error: res.ok ? null : res.error,
      });
      if (finErr) console.error('finalize', item.queueId, finErr.message);
      return res;
    };

    while (Date.now() - started < TIME_BUDGET_MS) {
      const { data: claim, error: claimErr } = await admin.rpc('claim_notification_queue_for_event', {
        p_event_id: eventId,
        p_limit: 100,
        p_entity_ids: [broadcastId],
      });
      if (claimErr) {
        lastError = claimErr.message;
        break;
      }
      const items = ((claim as { items?: DispatchItem[] })?.items ?? []) as DispatchItem[];
      if (items.length === 0) break;
      for (let i = 0; i < items.length; i += CONCURRENCY) {
        const results = await Promise.all(items.slice(i, i + CONCURRENCY).map((it) => dispatchOne(it)));
        for (const r of results) {
          if (r.ok) sent += 1;
          else {
            failed += 1;
            if (!lastError) lastError = r.error;
          }
        }
      }
    }

    // Reste-t-il des WhatsApp de ce message en file ?
    const { data: b } = await admin
      .from('event_broadcasts')
      .select('queued_count, delivered_count, failed_count')
      .eq('id', broadcastId)
      .maybeSingle();
    const pending = b
      ? Math.max(0, Number(b.queued_count) - Number(b.delivered_count) - Number(b.failed_count))
      : 0;

    return json(200, {
      ...result,
      broadcastId,
      sent,
      failed,
      pending,
      lastError,
    });
  } catch (err) {
    return json(500, { error: err instanceof Error ? err.message : 'unknown_error' });
  }
});
