import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { dispatchItem, type DispatchItem } from '../_shared/notification-providers.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return json(405, { error: 'method_not_allowed' });
  }

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    return json(401, { error: 'unauthorized' });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  if (!supabaseUrl || !anonKey || !serviceKey) {
    return json(500, { error: 'server_misconfigured' });
  }

  const waReady = Boolean(
    Deno.env.get('WHATSAPP_ACCESS_TOKEN')?.trim() &&
      Deno.env.get('WHATSAPP_PHONE_NUMBER_ID')?.trim(),
  );
  const emailReady = Boolean(Deno.env.get('RESEND_API_KEY')?.trim());

  const body = (await req.json().catch(() => ({}))) as {
    eventId?: string;
    invitationIds?: unknown;
    claimUrl?: string | null;
    channels?: string[];
  };

  const eventId = String(body.eventId ?? '').trim();
  const invitationIds = Array.isArray(body.invitationIds)
    ? body.invitationIds.map((id) => String(id).trim()).filter((id) => UUID_RE.test(id))
    : [];
  if (!UUID_RE.test(eventId) || invitationIds.length === 0) {
    return json(400, { error: 'invalid_payload' });
  }

  const supabaseUser = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData, error: userError } = await supabaseUser.auth.getUser();
  if (userError || !userData.user?.id) {
    return json(401, { error: 'unauthorized' });
  }

  const channels = (body.channels ?? ['whatsapp']).filter(
    (c) => c === 'whatsapp' || c === 'email',
  );
  if (channels.length === 0) {
    return json(400, { error: 'channel_required' });
  }

  if (channels.includes('whatsapp') && !waReady && !channels.includes('email')) {
    return json(503, {
      error: 'whatsapp_not_configured',
      message: 'WhatsApp Business n’est pas encore branché côté serveur.',
    });
  }

  if (channels.includes('email') && !emailReady && !channels.includes('whatsapp')) {
    return json(503, {
      error: 'email_not_configured',
      message: 'L’envoi email n’est pas encore branché côté serveur (Resend).',
    });
  }

  const { data: enqueueData, error: enqueueError } = await supabaseUser.rpc(
    'enqueue_inviter_distributions',
    {
      p_event_id: eventId,
      p_invitation_ids: invitationIds,
      p_channels: channels,
      p_claim_url: body.claimUrl?.trim() || null,
    },
  );
  if (enqueueError) {
    return json(400, { error: enqueueError.message || 'enqueue_failed' });
  }

  const queued = Number((enqueueData as { queued?: number } | null)?.queued ?? 0);
  if (queued <= 0) {
    return json(400, { error: 'nothing_queued' });
  }

  const admin = createClient(supabaseUrl, serviceKey);
  const claimLimit = Math.min(100, Math.max(queued, invitationIds.length, 40));
  let claimData: unknown = null;
  let claimErr: { message?: string } | null = null;

  const scoped = await admin.rpc('claim_notification_queue_for_event', {
    p_event_id: eventId,
    p_limit: claimLimit,
    p_entity_ids: invitationIds,
  });
  if (scoped.error) {
    const fallback = await admin.rpc('claim_notification_queue_batch', {
      p_limit: claimLimit,
    });
    claimData = fallback.data;
    claimErr = fallback.error;
  } else {
    claimData = scoped.data;
  }
  if (claimErr) {
    return json(200, {
      ok: true,
      queued,
      sent: 0,
      failed: 0,
      pending: true,
      error: claimErr.message,
    });
  }

  const items = ((claimData as { items?: DispatchItem[] })?.items ?? []) as DispatchItem[];
  const CONCURRENCY = 8;
  let sent = 0;
  let failed = 0;
  let lastError: string | null = null;

  const dispatchOne = async (raw: DispatchItem) => {
    const item: DispatchItem = {
      queueId: String(raw.queueId ?? (raw as { queue_id?: string }).queue_id),
      channel: String(raw.channel),
      recipientEmail:
        raw.recipientEmail ?? (raw as { recipient_email?: string | null }).recipient_email,
      recipientPhone:
        raw.recipientPhone ?? (raw as { recipient_phone?: string | null }).recipient_phone,
      recipientUserId:
        raw.recipientUserId ?? (raw as { recipient_user_id?: string | null }).recipient_user_id ?? null,
      subject: raw.subject,
      body: String(raw.body ?? ''),
      kind: raw.kind ?? null,
      eventId: raw.eventId ?? (raw as { event_id?: string | null }).event_id ?? null,
      variables:
        raw.variables && typeof raw.variables === 'object'
          ? (raw.variables as Record<string, unknown>)
          : null,
    };
    const result = await dispatchItem(item);
    const { error: finErr } = await admin.rpc('finalize_notification_dispatch', {
      p_queue_id: item.queueId,
      p_success: result.ok,
      p_provider: result.provider,
      p_provider_message_id: result.ok ? result.messageId : null,
      p_error: result.ok ? null : result.error,
    });
    if (finErr) {
      console.error('finalize', item.queueId, finErr.message);
      return { ok: false, error: finErr.message };
    }
    return { ok: result.ok, error: result.ok ? null : result.error };
  };

  for (let i = 0; i < items.length; i += CONCURRENCY) {
    const chunk = items.slice(i, i + CONCURRENCY);
    const results = await Promise.all(chunk.map((raw) => dispatchOne(raw)));
    for (const row of results) {
      if (row.ok) sent += 1;
      else {
        failed += 1;
        if (!lastError && row.error) lastError = row.error;
      }
    }
  }

  return json(200, {
    ok: sent > 0,
    queued,
    sent,
    failed,
    claimed: items.length,
    error:
      sent <= 0 && lastError && lastError !== 'resend_domain_unverified'
        ? lastError
        : sent <= 0 && lastError === 'resend_domain_unverified' && !channels.includes('whatsapp')
          ? lastError
          : undefined,
    message:
      lastError === 'resend_domain_unverified' && !channels.includes('whatsapp')
        ? 'Le domaine email n’est pas vérifié sur Resend. Les invitations mail ne peuvent pas partir.'
        : undefined,
  });
});
