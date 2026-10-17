-- N’envoie que les invitations demandées (bouton Meta), pas toute la file.

DROP FUNCTION IF EXISTS public.claim_notification_queue_for_event(UUID, INTEGER);

CREATE OR REPLACE FUNCTION public.claim_notification_queue_for_event(
  p_event_id UUID,
  p_limit INTEGER DEFAULT 40,
  p_entity_ids UUID[] DEFAULT NULL
)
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
  IF p_event_id IS NULL THEN
    RAISE EXCEPTION 'event_required';
  END IF;

  FOR v_row IN
    SELECT nq.*
    FROM public.notification_queue nq
    INNER JOIN public.notification_events ne ON ne.id = nq.notification_event_id
    WHERE ne.event_id = p_event_id
      AND (p_entity_ids IS NULL OR ne.entity_id = ANY(p_entity_ids))
      AND nq.status IN ('pending', 'queued', 'failed')
      AND nq.channel IN ('email', 'whatsapp')
      AND nq.attempt_count < nq.max_attempts
      AND (nq.next_retry_at IS NULL OR nq.next_retry_at <= NOW())
      AND nq.scheduled_at <= NOW()
    ORDER BY nq.scheduled_at ASC
    LIMIT GREATEST(1, LEAST(p_limit, 100))
    FOR UPDATE OF nq SKIP LOCKED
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

GRANT EXECUTE ON FUNCTION public.claim_notification_queue_for_event(UUID, INTEGER, UUID[]) TO service_role;
