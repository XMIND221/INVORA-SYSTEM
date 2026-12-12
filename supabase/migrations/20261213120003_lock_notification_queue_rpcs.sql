-- =============================================================================
-- 1) Faille : fonctions internes de la file de notifications exécutables par
--    les utilisateurs connectés. Un utilisateur pouvait :
--    - envoyer un WhatsApp/e-mail à n'importe quel numéro via le compte INVORA
--      (emit_notification_event), sans payer ;
--    - lire les numéros et messages des invités d'autres événements
--      (claim_notification_queue_for_event / _batch) ;
--    - marquer un message comme échoué (finalize_notification_dispatch).
--    Seuls les serveurs (service_role) et des fonctions SECURITY DEFINER les
--    appellent : droit retiré à PUBLIC, anon, authenticated.
-- 2) send_event_broadcast : une seule tentative par WhatsApp (max_attempts = 1).
-- =============================================================================

REVOKE ALL ON FUNCTION public.emit_notification_event(text, public.notification_category, uuid, uuid, uuid, text, text, text, uuid, jsonb, public.notification_channel[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.claim_notification_queue_for_event(uuid, integer, uuid[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.claim_notification_queue_batch(integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.finalize_notification_dispatch(uuid, boolean, text, text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.process_notification_in_app_batch(integer) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.emit_notification_event(text, public.notification_category, uuid, uuid, uuid, text, text, text, uuid, jsonb, public.notification_channel[]) TO service_role;
GRANT EXECUTE ON FUNCTION public.claim_notification_queue_for_event(uuid, integer, uuid[]) TO service_role;
GRANT EXECUTE ON FUNCTION public.claim_notification_queue_batch(integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.finalize_notification_dispatch(uuid, boolean, text, text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.process_notification_in_app_batch(integer) TO service_role;

CREATE OR REPLACE FUNCTION public.send_event_broadcast(
  p_event_id UUID,
  p_template TEXT,
  p_params JSONB DEFAULT '{}'::jsonb,
  p_audience TEXT DEFAULT 'all'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_event public.events%ROWTYPE;
  v_message TEXT;
  v_part TEXT;
  v_free BOOLEAN := FALSE;
  v_with INTEGER;
  v_without INTEGER;
  v_balance INTEGER;
  v_today INTEGER;
  v_broadcast_id UUID;
  v_ne_id UUID;
  v_queued INTEGER := 0;
  v_rec RECORD;
  v_new_balance INTEGER;
BEGIN
  IF p_template NOT IN ('time_change', 'place_change', 'cancellation', 'starting_soon', 'info') THEN
    RAISE EXCEPTION 'invalid_template';
  END IF;
  IF p_audience NOT IN ('all', 'not_arrived') THEN RAISE EXCEPTION 'invalid_audience'; END IF;
  v_event := public.event_broadcast_assert_owner(p_event_id);

  -- Le texte est composé ici (pas par le téléphone) : longueur bornée, pas de lien libre.
  v_part := left(regexp_replace(trim(COALESCE(
    p_params->>CASE p_template
      WHEN 'time_change' THEN 'when'
      WHEN 'place_change' THEN 'place'
      WHEN 'cancellation' THEN 'reason'
      WHEN 'starting_soon' THEN 'delay'
      ELSE 'text'
    END, '')), '\s+', ' ', 'g'),
    CASE p_template WHEN 'starting_soon' THEN 40 WHEN 'time_change' THEN 80 WHEN 'info' THEN 300 ELSE 200 END);

  IF p_template <> 'cancellation' AND v_part = '' THEN RAISE EXCEPTION 'message_required'; END IF;
  IF p_template = 'info' AND v_part ~* '(https?://|www\.)' THEN RAISE EXCEPTION 'links_not_allowed'; END IF;

  v_message := CASE p_template
    WHEN 'time_change' THEN 'Changement d’horaire : l’événement aura lieu ' || v_part || '.'
    WHEN 'place_change' THEN 'Changement de lieu : rendez-vous à ' || v_part || '.'
    WHEN 'cancellation' THEN 'L’événement est annulé.' || CASE WHEN v_part <> '' THEN ' ' || v_part ELSE '' END
    WHEN 'starting_soon' THEN 'Ça commence dans ' || v_part || '. À tout de suite !'
    ELSE v_part
  END;

  -- Anti-abus : 10 envois par événement et par jour.
  SELECT count(*) INTO v_today FROM public.event_broadcasts
  WHERE event_id = p_event_id AND created_at > NOW() - INTERVAL '24 hours';
  IF v_today >= 10 THEN RAISE EXCEPTION 'too_many_broadcasts'; END IF;

  IF p_template = 'cancellation' THEN
    v_free := NOT EXISTS (
      SELECT 1 FROM public.event_broadcasts
      WHERE event_id = p_event_id AND template = 'cancellation' AND is_free
    );
  END IF;

  SELECT count(*) FILTER (WHERE has_phone), count(*) FILTER (WHERE NOT has_phone)
    INTO v_with, v_without
  FROM public.event_broadcast_recipients(p_event_id, p_audience);
  IF v_with = 0 THEN RAISE EXCEPTION 'no_recipients'; END IF;

  -- Jamais d'envoi partiel : le solde doit couvrir tout le monde.
  IF NOT v_free THEN
    INSERT INTO public.message_wallets (owner_id, balance) VALUES (v_user, 0)
    ON CONFLICT (owner_id) DO NOTHING;
    SELECT balance INTO v_balance FROM public.message_wallets WHERE owner_id = v_user FOR UPDATE;
    IF v_balance < v_with THEN RAISE EXCEPTION 'insufficient_message_balance'; END IF;
  END IF;

  INSERT INTO public.event_broadcasts (
    event_id, sender_id, template, message, audience,
    recipients_count, without_phone_count, is_free
  ) VALUES (
    p_event_id, v_user, p_template, v_message, p_audience, v_with, v_without, v_free
  )
  RETURNING id INTO v_broadcast_id;

  FOR v_rec IN SELECT * FROM public.event_broadcast_recipients(p_event_id, p_audience) WHERE has_phone LOOP
    v_ne_id := public.emit_notification_event(
      'event_broadcast',
      (CASE WHEN v_event.universe::TEXT = 'vendre' THEN 'vendre' ELSE 'inviter' END)::public.notification_category,
      p_event_id,
      v_user,
      v_rec.user_id,
      NULL,
      v_rec.phone,
      'event_broadcast',
      v_broadcast_id,
      jsonb_build_object(
        'broadcastId', v_broadcast_id,
        'guest_name', v_rec.guest_name,
        'event_name', v_event.title,
        'message', v_message,
        'dedupeKey', 'broadcast:' || v_broadcast_id::TEXT || ':' || COALESCE(v_rec.user_id::TEXT, v_rec.phone)
      ),
      CASE WHEN v_rec.user_id IS NULL
        THEN ARRAY['whatsapp']::public.notification_channel[]
        ELSE ARRAY['whatsapp', 'in_app', 'push']::public.notification_channel[]
      END
    );
    v_queued := v_queued + (
      SELECT count(*) FROM public.notification_queue
      WHERE notification_event_id = v_ne_id AND channel = 'whatsapp'
    )::INTEGER;
  END LOOP;

  -- Une seule tentative par WhatsApp : un échec est définitif → recrédité tout de suite
  -- (envoi fait par event-broadcast-send ; aucune tâche planifiée ne referait d'essai).
  UPDATE public.notification_queue nq
  SET max_attempts = 1
  FROM public.notification_events ne
  WHERE ne.id = nq.notification_event_id
    AND ne.kind = 'event_broadcast'
    AND ne.entity_id = v_broadcast_id;

  -- On ne facture que les WhatsApp réellement mis en file.
  IF NOT v_free AND v_queued > 0 THEN
    v_new_balance := public.message_wallet_apply(
      v_user, -v_queued, 'broadcast', v_broadcast_id, left(v_event.title, 120)
    );
  ELSE
    SELECT balance INTO v_new_balance FROM public.message_wallets WHERE owner_id = v_user;
  END IF;

  UPDATE public.event_broadcasts
  SET queued_count = v_queued, cost_messages = CASE WHEN v_free THEN 0 ELSE v_queued END
  WHERE id = v_broadcast_id;

  RETURN jsonb_build_object(
    'broadcastId', v_broadcast_id,
    'queued', v_queued,
    'withoutPhone', v_without,
    'cost', CASE WHEN v_free THEN 0 ELSE v_queued END,
    'free', v_free,
    'balance', COALESCE(v_new_balance, 0),
    'message', v_message
  );
END;
$$;
