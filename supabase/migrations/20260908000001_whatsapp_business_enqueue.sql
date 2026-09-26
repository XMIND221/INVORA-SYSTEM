-- WhatsApp Business : lien HTTPS + variables pour templates Cloud API.

DROP FUNCTION IF EXISTS public.enqueue_inviter_distributions(UUID, UUID[], public.distribution_channel[]);

CREATE OR REPLACE FUNCTION public.enqueue_inviter_distributions(
  p_event_id UUID,
  p_invitation_ids UUID[],
  p_channels public.distribution_channel[],
  p_claim_url TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv public.invitations%ROWTYPE;
  v_event public.events%ROWTYPE;
  v_ch public.distribution_channel;
  v_inv_id UUID;
  v_notif_ch public.notification_channel[];
  v_count INTEGER := 0;
  v_vars JSONB;
  v_link TEXT;
  v_secret TEXT;
  v_holder TEXT;
BEGIN
  IF NOT public.is_event_organizer(p_event_id) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'event_not_found'; END IF;

  v_secret := NULLIF(TRIM(COALESCE(v_event.claim_secret_code, '')), '');
  v_notif_ch := ARRAY[]::public.notification_channel[];
  FOREACH v_ch IN ARRAY p_channels
  LOOP
    v_notif_ch := v_notif_ch || CASE v_ch
      WHEN 'email' THEN ARRAY['email']::public.notification_channel[]
      WHEN 'whatsapp' THEN ARRAY['whatsapp']::public.notification_channel[]
      ELSE ARRAY[]::public.notification_channel[]
    END;
  END LOOP;

  FOREACH v_inv_id IN ARRAY p_invitation_ids
  LOOP
    SELECT * INTO v_inv FROM public.invitations WHERE id = v_inv_id AND event_id = p_event_id;
    IF NOT FOUND THEN CONTINUE; END IF;

    v_link := NULLIF(TRIM(COALESCE(p_claim_url, '')), '');
    IF v_link IS NULL OR v_link !~* '^https://' THEN
      v_link := COALESCE(NULLIF(TRIM(COALESCE(v_inv.qr_payload, '')), ''), '/invite/' || v_inv.token);
    END IF;

    IF v_link ~* '^https://' AND v_secret IS NOT NULL THEN
      IF position('code=' IN lower(v_link)) = 0 THEN
        v_link := v_link || CASE WHEN position('?' IN v_link) > 0 THEN '&' ELSE '?' END
          || 'code=' || replace(v_secret, ' ', '');
      END IF;
    END IF;

    UPDATE public.invitations
    SET
      status = CASE
        WHEN status = 'created'::public.invitation_status THEN 'distributed'::public.invitation_status
        ELSE status
      END,
      distributed_at = COALESCE(distributed_at, NOW()),
      distribution_channels = (
        SELECT ARRAY(
          SELECT DISTINCT unnest(COALESCE(distribution_channels, '{}') || p_channels)
        )
      )
    WHERE id = v_inv.id;

    FOREACH v_ch IN ARRAY p_channels
    LOOP
      INSERT INTO public.invitation_distributions (invitation_id, channel, metadata)
      VALUES (v_inv.id, v_ch, jsonb_build_object('source', 'enqueue_inviter_distributions'));
    END LOOP;

    v_holder := TRIM(COALESCE(v_inv.guest_first_name, '') || ' ' || COALESCE(v_inv.guest_last_name, ''));
    IF v_holder = '' THEN
      v_holder := COALESCE(NULLIF(TRIM(COALESCE(v_inv.guest_phone, '')), ''), 'Invité');
    END IF;

    v_vars := jsonb_build_object(
      'event_name', v_event.title,
      'holder_name', v_holder,
      'access_code', v_inv.unique_code,
      'secure_link', v_link,
      'ticket_type', v_inv.access_type_code
    );

    PERFORM public.emit_notification_event(
      'invitation_sent',
      'inviter',
      p_event_id,
      auth.uid(),
      v_inv.user_id,
      v_inv.guest_email,
      v_inv.guest_phone,
      'invitation',
      v_inv.id,
      v_vars,
      v_notif_ch
    );

    v_count := v_count + 1;
  END LOOP;

  RETURN jsonb_build_object('queued', v_count, 'channels', p_channels);
END;
$$;

GRANT EXECUTE ON FUNCTION public.enqueue_inviter_distributions(UUID, UUID[], public.distribution_channel[], TEXT)
  TO authenticated;

CREATE OR REPLACE FUNCTION public.claim_notification_queue_batch(p_limit INTEGER DEFAULT 25)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.notification_queue%ROWTYPE;
  v_items JSONB := '[]'::JSONB;
  v_kind TEXT;
  v_event_id UUID;
  v_vars JSONB;
BEGIN
  FOR v_row IN
    SELECT * FROM public.notification_queue
    WHERE status IN ('pending', 'queued', 'failed')
      AND channel IN ('email', 'whatsapp', 'sms', 'push')
      AND attempt_count < max_attempts
      AND (next_retry_at IS NULL OR next_retry_at <= NOW())
      AND scheduled_at <= NOW()
    ORDER BY scheduled_at ASC
    LIMIT GREATEST(1, LEAST(p_limit, 100))
    FOR UPDATE SKIP LOCKED
  LOOP
    UPDATE public.notification_queue
    SET status = 'sending', attempt_count = attempt_count + 1
    WHERE id = v_row.id;

    UPDATE public.notification_deliveries
    SET status = 'sending'
    WHERE queue_id = v_row.id;

    SELECT ne.kind, ne.event_id, COALESCE(ne.variables, '{}'::JSONB)
      INTO v_kind, v_event_id, v_vars
    FROM public.notification_events ne
    WHERE ne.id = v_row.notification_event_id;

    v_items := v_items || jsonb_build_array(jsonb_build_object(
      'queueId', v_row.id,
      'channel', v_row.channel,
      'recipientEmail', v_row.recipient_email,
      'recipientPhone', v_row.recipient_phone,
      'recipientUserId', v_row.recipient_user_id,
      'subject', v_row.rendered_subject,
      'body', v_row.rendered_body,
      'kind', v_kind,
      'eventId', v_event_id,
      'attempt', v_row.attempt_count,
      'variables', COALESCE(v_vars, '{}'::JSONB)
    ));
  END LOOP;

  RETURN jsonb_build_object('items', v_items, 'count', jsonb_array_length(v_items));
END;
$$;

UPDATE public.notification_templates
SET body_template = '{{holder_name}}, voici votre accès pour {{event_name}}.' || E'\n' || '{{secure_link}}'
WHERE slug = 'invitation_sent' AND channel = 'whatsapp';
