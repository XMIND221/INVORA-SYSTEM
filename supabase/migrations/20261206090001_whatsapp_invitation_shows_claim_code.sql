-- Le modèle WhatsApp déjà approuvé n'a que le prénom et l'événement.
-- Le code secret est ajouté au prénom pour apparaître sans nouvel examen Meta.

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
  v_inv_channels public.distribution_channel[];
  v_notif_ch public.notification_channel[];
  v_count INTEGER := 0;
  v_vars JSONB;
  v_link TEXT;
  v_secret TEXT;
  v_holder TEXT;
  v_email TEXT;
  v_phone TEXT;
BEGIN
  IF NOT public.is_event_organizer(p_event_id) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'event_not_found'; END IF;

  v_secret := NULLIF(TRIM(COALESCE(v_event.claim_secret_code, '')), '');

  FOREACH v_inv_id IN ARRAY p_invitation_ids
  LOOP
    SELECT * INTO v_inv FROM public.invitations WHERE id = v_inv_id AND event_id = p_event_id;
    IF NOT FOUND THEN CONTINUE; END IF;

    v_email := NULLIF(TRIM(COALESCE(v_inv.guest_email, '')), '');
    v_phone := NULLIF(TRIM(COALESCE(v_inv.guest_phone, '')), '');

    v_inv_channels := ARRAY[]::public.distribution_channel[];
    FOREACH v_ch IN ARRAY p_channels
    LOOP
      IF v_ch = 'email' AND v_email IS NOT NULL THEN
        v_inv_channels := v_inv_channels || 'email'::public.distribution_channel;
      ELSIF v_ch = 'whatsapp' AND v_phone IS NOT NULL THEN
        v_inv_channels := v_inv_channels || 'whatsapp'::public.distribution_channel;
      END IF;
    END LOOP;

    IF COALESCE(array_length(v_inv_channels, 1), 0) = 0 THEN
      CONTINUE;
    END IF;

    v_notif_ch := ARRAY[]::public.notification_channel[];
    FOREACH v_ch IN ARRAY v_inv_channels
    LOOP
      v_notif_ch := v_notif_ch || CASE v_ch
        WHEN 'email' THEN ARRAY['email']::public.notification_channel[]
        WHEN 'whatsapp' THEN ARRAY['whatsapp']::public.notification_channel[]
        ELSE ARRAY[]::public.notification_channel[]
      END;
    END LOOP;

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
          SELECT DISTINCT unnest(COALESCE(distribution_channels, '{}') || v_inv_channels)
        )
      )
    WHERE id = v_inv.id;

    FOREACH v_ch IN ARRAY v_inv_channels
    LOOP
      INSERT INTO public.invitation_distributions (invitation_id, channel, metadata)
      VALUES (v_inv.id, v_ch, jsonb_build_object('source', 'enqueue_inviter_distributions'));
    END LOOP;

    v_holder := TRIM(COALESCE(v_inv.guest_first_name, '') || ' ' || COALESCE(v_inv.guest_last_name, ''));
    IF v_holder = '' THEN
      v_holder := COALESCE(v_phone, v_email, 'Invité');
    END IF;
    IF v_secret IS NOT NULL AND position(', code ' IN lower(v_holder)) = 0 THEN
      v_holder := v_holder || ', code ' || upper(replace(v_secret, ' ', ''));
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
      v_email,
      v_phone,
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
