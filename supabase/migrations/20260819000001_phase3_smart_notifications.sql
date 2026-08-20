-- PHASE 3 — Notifications intelligentes INVORA
-- Réutilise public.notifications + emit_notification_event (Phase 11F).
-- N’altère pas PayTech / confirm_payment_attempt / montants / IPN.

-- ─────────────────────────────────────────────
-- 1) Push tokens (multi-appareils)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_push_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  expo_push_token TEXT NOT NULL,
  platform TEXT,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  disabled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT user_push_tokens_token_unique UNIQUE (expo_push_token)
);

CREATE INDEX IF NOT EXISTS idx_user_push_tokens_user_active
  ON public.user_push_tokens (user_id, last_seen_at DESC)
  WHERE disabled_at IS NULL;

ALTER TABLE public.user_push_tokens ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "user_push_tokens_select_own" ON public.user_push_tokens;
CREATE POLICY "user_push_tokens_select_own" ON public.user_push_tokens
  FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "user_push_tokens_insert_own" ON public.user_push_tokens;
CREATE POLICY "user_push_tokens_insert_own" ON public.user_push_tokens
  FOR INSERT WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "user_push_tokens_update_own" ON public.user_push_tokens;
CREATE POLICY "user_push_tokens_update_own" ON public.user_push_tokens
  FOR UPDATE USING (user_id = auth.uid());

DROP POLICY IF EXISTS "user_push_tokens_delete_own" ON public.user_push_tokens;
CREATE POLICY "user_push_tokens_delete_own" ON public.user_push_tokens
  FOR DELETE USING (user_id = auth.uid());

GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_push_tokens TO authenticated;

COMMENT ON TABLE public.user_push_tokens IS
  'Phase 3 — tokens Expo Push par appareil (pas de PII inutile).';

-- Idempotence inbox : une notif max par (user, type, dedupeKey)
CREATE UNIQUE INDEX IF NOT EXISTS idx_notifications_dedupe
  ON public.notifications (user_id, type, ((payload ->> 'dedupeKey')))
  WHERE payload ? 'dedupeKey' AND (payload ->> 'dedupeKey') IS NOT NULL;

-- ─────────────────────────────────────────────
-- 2) Templates Phase 3 (in_app + push)
-- ─────────────────────────────────────────────
INSERT INTO public.notification_templates (slug, channel, category, subject_template, body_template) VALUES
  ('ticket_purchased', 'in_app', 'vendre', 'Billet acheté', 'Votre billet pour {{event_name}} est confirmé.'),
  ('ticket_purchased', 'push', 'vendre', 'Billet acheté', 'Votre billet pour {{event_name}} est confirmé.'),
  ('ticket_available', 'in_app', 'vendre', 'Billet disponible', 'Votre billet pour {{event_name}} est dans votre Wallet.'),
  ('ticket_available', 'push', 'vendre', 'Billet disponible', 'Votre billet pour {{event_name}} est dans votre Wallet.'),
  ('payment_confirmed', 'push', 'vendre', 'Paiement confirmé', '{{event_name}} — paiement confirmé.'),
  ('event_reminder', 'in_app', 'vendre', 'Rappel événement', '{{event_name}} commence {{when_label}}.'),
  ('event_reminder', 'push', 'vendre', 'Rappel événement', '{{event_name}} commence {{when_label}}.'),
  ('event_updated', 'in_app', 'vendre', 'Événement mis à jour', 'Les détails de {{event_name}} ont changé.'),
  ('event_updated', 'push', 'vendre', 'Événement mis à jour', 'Les détails de {{event_name}} ont changé.'),
  ('event_cancelled', 'in_app', 'vendre', 'Événement annulé', '{{event_name}} a été annulé ou archivé.'),
  ('event_cancelled', 'push', 'vendre', 'Événement annulé', '{{event_name}} a été annulé ou archivé.'),
  ('favorite_venue', 'in_app', 'vendre', 'Nouvelle offre', 'Nouvelle offre chez {{event_name}}.'),
  ('favorite_venue', 'push', 'vendre', 'Nouvelle offre', 'Nouvelle offre chez {{event_name}}.'),
  ('favorite_event', 'in_app', 'vendre', 'Favori bientôt', '{{event_name}} approche — {{when_label}}.'),
  ('favorite_event', 'push', 'vendre', 'Favori bientôt', '{{event_name}} approche — {{when_label}}.')
ON CONFLICT (slug, channel) DO NOTHING;

-- ─────────────────────────────────────────────
-- 3) Helpers : préférences + émission idempotente
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.notification_kind_is_transactional(p_kind TEXT)
RETURNS BOOLEAN
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT p_kind IN (
    'payment_confirmed',
    'ticket_purchased',
    'ticket_available',
    'ticket_generated',
    'purchase_confirmed',
    'event_updated',
    'event_cancelled',
    'ticket_distributed'
  );
$$;

CREATE OR REPLACE FUNCTION public.user_allows_notification_kind(
  p_user_id UUID,
  p_kind TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_prefs public.notification_preferences%ROWTYPE;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN FALSE;
  END IF;

  IF public.notification_kind_is_transactional(p_kind) THEN
    RETURN TRUE;
  END IF;

  SELECT * INTO v_prefs FROM public.notification_preferences WHERE user_id = p_user_id;
  IF NOT FOUND THEN
    RETURN TRUE;
  END IF;

  IF p_kind = ANY (COALESCE(v_prefs.disabled_kinds, '{}'::TEXT[])) THEN
    RETURN FALSE;
  END IF;

  RETURN COALESCE(v_prefs.in_app_enabled, TRUE);
END;
$$;

-- Émet une notif métier une seule fois (dedupeKey obligatoire côté appelant).
CREATE OR REPLACE FUNCTION public.emit_notification_once(
  p_kind TEXT,
  p_category public.notification_category,
  p_recipient_user_id UUID,
  p_dedupe_key TEXT,
  p_event_id UUID DEFAULT NULL,
  p_actor_user_id UUID DEFAULT NULL,
  p_entity_type TEXT DEFAULT NULL,
  p_entity_id UUID DEFAULT NULL,
  p_variables JSONB DEFAULT '{}'::JSONB,
  p_channels public.notification_channel[] DEFAULT ARRAY['in_app', 'push']::public.notification_channel[]
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing UUID;
  v_vars JSONB;
  v_channels public.notification_channel[];
  v_has_push BOOLEAN;
BEGIN
  IF p_recipient_user_id IS NULL OR p_dedupe_key IS NULL OR length(trim(p_dedupe_key)) = 0 THEN
    RETURN NULL;
  END IF;

  IF NOT public.user_allows_notification_kind(p_recipient_user_id, p_kind) THEN
    RETURN NULL;
  END IF;

  SELECT id INTO v_existing
  FROM public.notifications
  WHERE user_id = p_recipient_user_id
    AND type = p_kind
    AND payload ->> 'dedupeKey' = p_dedupe_key
  LIMIT 1;

  IF FOUND THEN
    RETURN NULL;
  END IF;

  v_vars := COALESCE(p_variables, '{}'::JSONB) || jsonb_build_object('dedupeKey', p_dedupe_key);

  v_has_push := EXISTS (
    SELECT 1 FROM public.user_push_tokens
    WHERE user_id = p_recipient_user_id AND disabled_at IS NULL
  );

  v_channels := COALESCE(p_channels, ARRAY['in_app']::public.notification_channel[]);
  IF NOT v_has_push THEN
    v_channels := ARRAY(
      SELECT c FROM unnest(v_channels) AS c WHERE c <> 'push'::public.notification_channel
    );
  END IF;
  IF cardinality(v_channels) = 0 THEN
    v_channels := ARRAY['in_app']::public.notification_channel[];
  END IF;

  RETURN public.emit_notification_event(
    p_kind,
    p_category,
    p_event_id,
    p_actor_user_id,
    p_recipient_user_id,
    NULL,
    NULL,
    p_entity_type,
    p_entity_id,
    v_vars,
    v_channels
  );
END;
$$;

-- Enrichit le payload in_app avec dedupeKey + route utile (après insert emit).
CREATE OR REPLACE FUNCTION public._notifications_enrich_payload()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_dedupe TEXT;
  v_event UUID;
  v_route TEXT;
BEGIN
  v_dedupe := NEW.payload ->> 'dedupeKey';
  IF v_dedupe IS NULL THEN
    -- Récupère depuis variables d’événement si présent via notificationEventId
    NULL;
  END IF;

  v_event := NULLIF(NEW.payload ->> 'eventId', '')::UUID;
  IF v_event IS NULL AND NEW.payload ? 'eventId' AND jsonb_typeof(NEW.payload -> 'eventId') = 'string' THEN
    BEGIN
      v_event := (NEW.payload ->> 'eventId')::UUID;
    EXCEPTION WHEN OTHERS THEN
      v_event := NULL;
    END;
  END IF;

  v_route := CASE
    WHEN NEW.type IN ('payment_confirmed', 'ticket_purchased', 'ticket_available', 'ticket_generated', 'purchase_confirmed')
      THEN '/(tabs)/wallet'
    WHEN NEW.type IN ('event_reminder', 'event_updated', 'event_cancelled', 'favorite_event')
      THEN CASE WHEN v_event IS NOT NULL THEN '/(tabs)/wallet' ELSE '/(tabs)/compte/notifications' END
    WHEN NEW.type = 'favorite_venue' AND v_event IS NOT NULL
      THEN '/(tabs)/accueil'
    ELSE '/(tabs)/compte/notifications'
  END;

  NEW.payload := COALESCE(NEW.payload, '{}'::JSONB)
    || jsonb_build_object('route', COALESCE(NEW.payload ->> 'route', v_route));

  IF v_dedupe IS NULL AND (NEW.payload ->> 'dedupeKey') IS NOT NULL THEN
    NULL;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notifications_enrich_payload ON public.notifications;
CREATE TRIGGER trg_notifications_enrich_payload
  BEFORE INSERT ON public.notifications
  FOR EACH ROW
  EXECUTE FUNCTION public._notifications_enrich_payload();

-- Copie dedupeKey des variables d’événement dans le payload in_app (patch emit insert)
CREATE OR REPLACE FUNCTION public.emit_notification_event(
  p_kind TEXT,
  p_category public.notification_category,
  p_event_id UUID DEFAULT NULL,
  p_actor_user_id UUID DEFAULT NULL,
  p_recipient_user_id UUID DEFAULT NULL,
  p_recipient_email TEXT DEFAULT NULL,
  p_recipient_phone TEXT DEFAULT NULL,
  p_entity_type TEXT DEFAULT NULL,
  p_entity_id UUID DEFAULT NULL,
  p_variables JSONB DEFAULT '{}',
  p_channels public.notification_channel[] DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_ne_id UUID;
  v_tpl public.notification_templates%ROWTYPE;
  v_channel public.notification_channel;
  v_channels public.notification_channel[] := COALESCE(
    p_channels,
    ARRAY['in_app', 'email', 'whatsapp']::public.notification_channel[]
  );
  v_queue_id UUID;
  v_delivery_id UUID;
  v_subject TEXT;
  v_body TEXT;
  v_title TEXT;
  v_payload JSONB;
  v_dedupe TEXT;
BEGIN
  INSERT INTO public.notification_events (
    kind, category, event_id, actor_user_id, recipient_user_id,
    entity_type, entity_id, variables
  ) VALUES (
    p_kind, p_category, p_event_id, p_actor_user_id, p_recipient_user_id,
    p_entity_type, p_entity_id, COALESCE(p_variables, '{}'::JSONB)
  )
  RETURNING id INTO v_ne_id;

  FOREACH v_channel IN ARRAY v_channels LOOP
    IF NOT public.notification_channel_allowed(p_recipient_user_id, v_channel, p_kind) THEN
      CONTINUE;
    END IF;

    -- Engagement désactivable ; transactionnel toujours autorisé
    IF p_recipient_user_id IS NOT NULL
       AND NOT public.notification_kind_is_transactional(p_kind)
       AND NOT public.user_allows_notification_kind(p_recipient_user_id, p_kind) THEN
      CONTINUE;
    END IF;

    SELECT * INTO v_tpl
    FROM public.notification_templates
    WHERE slug = p_kind AND channel = v_channel AND is_active = TRUE
    LIMIT 1;

    IF NOT FOUND THEN
      CONTINUE;
    END IF;

    v_subject := public.render_notification_template(v_tpl.subject_template, p_variables);
    v_body := public.render_notification_template(v_tpl.body_template, p_variables);

    INSERT INTO public.notification_queue (
      notification_event_id, template_id, channel, status,
      recipient_user_id, recipient_email, recipient_phone,
      rendered_subject, rendered_body
    ) VALUES (
      v_ne_id, v_tpl.id, v_channel, 'queued',
      p_recipient_user_id, p_recipient_email, p_recipient_phone,
      v_subject, v_body
    )
    RETURNING id INTO v_queue_id;

    INSERT INTO public.notification_deliveries (queue_id, channel, status)
    VALUES (v_queue_id, v_channel, 'queued')
    RETURNING id INTO v_delivery_id;

    INSERT INTO public.notification_logs (
      notification_event_id, queue_id, delivery_id,
      actor_user_id, recipient_user_id, event_id,
      kind, channel, template_slug, status, message, metadata
    ) VALUES (
      v_ne_id, v_queue_id, v_delivery_id,
      p_actor_user_id, p_recipient_user_id, p_event_id,
      p_kind, v_channel, v_tpl.slug, 'queued', 'Enqueued',
      jsonb_build_object('entity_type', p_entity_type, 'entity_id', p_entity_id)
    );

    IF v_channel = 'in_app' AND p_recipient_user_id IS NOT NULL THEN
      v_title := COALESCE(v_subject, initcap(replace(p_kind, '_', ' ')));
      v_dedupe := COALESCE(p_variables ->> 'dedupeKey', NULL);
      v_payload := jsonb_build_object(
        'notificationEventId', v_ne_id,
        'eventId', p_event_id,
        'category', p_category,
        'entityType', p_entity_type,
        'entityId', p_entity_id
      );
      IF v_dedupe IS NOT NULL THEN
        v_payload := v_payload || jsonb_build_object('dedupeKey', v_dedupe);
      END IF;

      BEGIN
        INSERT INTO public.notifications (user_id, type, title, body, payload)
        VALUES (
          p_recipient_user_id,
          p_kind,
          v_title,
          v_body,
          v_payload
        );
      EXCEPTION WHEN unique_violation THEN
        -- Idempotence : déjà créée pour ce dedupeKey
        NULL;
      END;
    END IF;
  END LOOP;

  RETURN v_ne_id;
END;
$$;

-- ─────────────────────────────────────────────
-- 4) Inbox RPCs (RLS-friendly, own only)
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.list_my_notifications(p_limit INTEGER DEFAULT 50)
RETURNS TABLE (
  id UUID,
  type TEXT,
  title TEXT,
  body TEXT,
  payload JSONB,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'unauthenticated';
  END IF;

  RETURN QUERY
  SELECT n.id, n.type, n.title, n.body, n.payload, n.read_at, n.created_at
  FROM public.notifications n
  WHERE n.user_id = auth.uid()
  ORDER BY n.created_at DESC
  LIMIT GREATEST(1, LEAST(COALESCE(p_limit, 50), 100));
END;
$$;

CREATE OR REPLACE FUNCTION public.count_my_unread_notifications()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INTEGER;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'unauthenticated';
  END IF;

  SELECT COUNT(*)::INTEGER INTO v_count
  FROM public.notifications
  WHERE user_id = auth.uid() AND read_at IS NULL;

  RETURN COALESCE(v_count, 0);
END;
$$;

CREATE OR REPLACE FUNCTION public.mark_notification_read(p_notification_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'unauthenticated';
  END IF;

  UPDATE public.notifications
  SET read_at = COALESCE(read_at, NOW())
  WHERE id = p_notification_id AND user_id = auth.uid();
END;
$$;

CREATE OR REPLACE FUNCTION public.mark_all_notifications_read()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_n INTEGER;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'unauthenticated';
  END IF;

  UPDATE public.notifications
  SET read_at = NOW()
  WHERE user_id = auth.uid() AND read_at IS NULL;

  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END;
$$;

GRANT EXECUTE ON FUNCTION public.list_my_notifications(INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.count_my_unread_notifications() TO authenticated;
GRANT EXECUTE ON FUNCTION public.mark_notification_read(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.mark_all_notifications_read() TO authenticated;

-- Push token register / unregister
CREATE OR REPLACE FUNCTION public.register_push_token(
  p_expo_push_token TEXT,
  p_platform TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
  v_token TEXT := trim(p_expo_push_token);
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'unauthenticated';
  END IF;
  IF v_token IS NULL OR length(v_token) < 20 THEN
    RAISE EXCEPTION 'invalid_push_token';
  END IF;

  INSERT INTO public.user_push_tokens (user_id, expo_push_token, platform, last_seen_at, disabled_at)
  VALUES (auth.uid(), v_token, NULLIF(trim(COALESCE(p_platform, '')), ''), NOW(), NULL)
  ON CONFLICT (expo_push_token) DO UPDATE
    SET user_id = auth.uid(),
        platform = COALESCE(EXCLUDED.platform, public.user_push_tokens.platform),
        last_seen_at = NOW(),
        disabled_at = NULL
  RETURNING id INTO v_id;

  INSERT INTO public.notification_preferences (user_id, push_enabled)
  VALUES (auth.uid(), TRUE)
  ON CONFLICT (user_id) DO UPDATE
    SET push_enabled = TRUE, updated_at = NOW();

  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.unregister_push_token(p_expo_push_token TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'unauthenticated';
  END IF;

  UPDATE public.user_push_tokens
  SET disabled_at = NOW()
  WHERE user_id = auth.uid()
    AND expo_push_token = trim(p_expo_push_token)
    AND disabled_at IS NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.disable_push_token(p_expo_push_token TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.user_push_tokens
  SET disabled_at = NOW()
  WHERE expo_push_token = trim(p_expo_push_token)
    AND disabled_at IS NULL;
END;
$$;

GRANT EXECUTE ON FUNCTION public.register_push_token(TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.unregister_push_token(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.disable_push_token(TEXT) TO service_role;

-- Tokens actifs pour un user (dispatch push)
CREATE OR REPLACE FUNCTION public.list_active_push_tokens(p_user_id UUID)
RETURNS TABLE (expo_push_token TEXT, platform TEXT)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT t.expo_push_token, t.platform
  FROM public.user_push_tokens t
  WHERE t.user_id = p_user_id AND t.disabled_at IS NULL;
$$;

GRANT EXECUTE ON FUNCTION public.list_active_push_tokens(UUID) TO service_role;

-- ─────────────────────────────────────────────
-- 5) Lier acheteur authentifié (sans toucher PayTech)
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.bind_checkout_buyer(
  p_transaction_id UUID,
  p_user_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_transaction_id IS NULL OR p_user_id IS NULL THEN
    RAISE EXCEPTION 'invalid_args';
  END IF;

  UPDATE public.transactions
  SET user_id = COALESCE(user_id, p_user_id)
  WHERE id = p_transaction_id;

  UPDATE public.payment_attempts
  SET user_id = COALESCE(user_id, p_user_id)
  WHERE transaction_id = p_transaction_id;

  UPDATE public.tickets
  SET user_id = COALESCE(user_id, p_user_id),
      claimed_by = COALESCE(claimed_by, p_user_id),
      claimed = TRUE,
      claimed_at = COALESCE(claimed_at, NOW())
  WHERE transaction_id = p_transaction_id
    AND payment_status = 'paid'::public.payment_status;
END;
$$;

REVOKE ALL ON FUNCTION public.bind_checkout_buyer(UUID, UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.bind_checkout_buyer(UUID, UUID) TO service_role;

-- Après free checkout (INSERT paid avant bind) : rattrapage idempotent
CREATE OR REPLACE FUNCTION public.ensure_purchase_notifications(p_transaction_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tx public.transactions%ROWTYPE;
  v_event public.events%ROWTYPE;
  v_ticket public.tickets%ROWTYPE;
  v_type_name TEXT;
  v_emitted INTEGER := 0;
BEGIN
  SELECT * INTO v_tx FROM public.transactions WHERE id = p_transaction_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', FALSE, 'error', 'transaction_not_found');
  END IF;

  IF v_tx.payment_status IS DISTINCT FROM 'paid'::public.payment_status THEN
    RETURN jsonb_build_object('ok', TRUE, 'skipped', 'not_paid');
  END IF;

  IF v_tx.user_id IS NULL THEN
    RETURN jsonb_build_object('ok', TRUE, 'skipped', 'no_user');
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = v_tx.event_id;

  IF public.emit_notification_once(
    'payment_confirmed',
    'vendre',
    v_tx.user_id,
    'payment_confirmed:' || v_tx.id::TEXT,
    v_tx.event_id,
    NULL,
    'transaction',
    v_tx.id,
    jsonb_build_object(
      'event_name', COALESCE(v_event.title, 'Événement'),
      'amount', COALESCE(v_tx.gross_fcfa, v_tx.amount_cents, 0)
    ),
    ARRAY['in_app', 'push']::public.notification_channel[]
  ) IS NOT NULL THEN
    v_emitted := v_emitted + 1;
  END IF;

  IF public.emit_notification_once(
    'ticket_purchased',
    'vendre',
    v_tx.user_id,
    'ticket_purchased:' || v_tx.id::TEXT,
    v_tx.event_id,
    NULL,
    'transaction',
    v_tx.id,
    jsonb_build_object('event_name', COALESCE(v_event.title, 'Événement')),
    ARRAY['in_app', 'push']::public.notification_channel[]
  ) IS NOT NULL THEN
    v_emitted := v_emitted + 1;
  END IF;

  FOR v_ticket IN
    SELECT * FROM public.tickets WHERE transaction_id = p_transaction_id
  LOOP
    SELECT name INTO v_type_name FROM public.ticket_types WHERE id = v_ticket.ticket_type_id;
    IF public.emit_notification_once(
      'ticket_available',
      'vendre',
      COALESCE(v_ticket.user_id, v_tx.user_id),
      'ticket_available:' || v_ticket.id::TEXT,
      v_ticket.event_id,
      NULL,
      'ticket',
      v_ticket.id,
      jsonb_build_object(
        'event_name', COALESCE(v_event.title, 'Événement'),
        'ticket_type', COALESCE(v_type_name, 'Billet')
      ),
      ARRAY['in_app', 'push']::public.notification_channel[]
    ) IS NOT NULL THEN
      v_emitted := v_emitted + 1;
    END IF;
  END LOOP;

  RETURN jsonb_build_object('ok', TRUE, 'emitted', v_emitted);
END;
$$;

REVOKE ALL ON FUNCTION public.ensure_purchase_notifications(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ensure_purchase_notifications(UUID) TO service_role;

-- ─────────────────────────────────────────────
-- 6) Hooks métier : paiement / billet / maj / rappel / favoris
-- ─────────────────────────────────────────────

-- Paiement confirmé (UPDATE → paid) + INSERT déjà paid (free)
CREATE OR REPLACE FUNCTION public.trg_notify_payment_confirmed()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events%ROWTYPE;
  v_user UUID;
  v_is_new_paid BOOLEAN;
BEGIN
  v_is_new_paid := (
    NEW.payment_status IS NOT DISTINCT FROM 'paid'::public.payment_status
    AND (
      TG_OP = 'INSERT'
      OR OLD.payment_status IS DISTINCT FROM 'paid'::public.payment_status
    )
  );

  IF NOT v_is_new_paid THEN
    RETURN NEW;
  END IF;

  v_user := COALESCE(
    NEW.user_id,
    (SELECT pa.user_id FROM public.payment_attempts pa
     WHERE pa.transaction_id = NEW.id AND pa.user_id IS NOT NULL
     ORDER BY pa.created_at DESC LIMIT 1)
  );

  IF v_user IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT e.* INTO v_event FROM public.events e WHERE e.id = NEW.event_id;
  IF NOT FOUND THEN
    RETURN NEW;
  END IF;

  PERFORM public.emit_notification_once(
    'payment_confirmed',
    'vendre',
    v_user,
    'payment_confirmed:' || NEW.id::TEXT,
    v_event.id,
    NULL,
    'transaction',
    NEW.id,
    jsonb_build_object(
      'event_name', v_event.title,
      'amount', COALESCE(NEW.gross_fcfa, NEW.amount_cents)
    ),
    ARRAY['in_app', 'email', 'push']::public.notification_channel[]
  );

  PERFORM public.emit_notification_once(
    'ticket_purchased',
    'vendre',
    v_user,
    'ticket_purchased:' || NEW.id::TEXT,
    v_event.id,
    NULL,
    'transaction',
    NEW.id,
    jsonb_build_object('event_name', v_event.title),
    ARRAY['in_app', 'push']::public.notification_channel[]
  );

  -- Organisateur (existant) — une fois
  IF v_event.organizer_id IS NOT NULL THEN
    PERFORM public.emit_notification_once(
      'payment_received',
      'organizer',
      v_event.organizer_id,
      'payment_received:' || NEW.id::TEXT,
      v_event.id,
      NULL,
      'transaction',
      NEW.id,
      jsonb_build_object(
        'event_name', v_event.title,
        'amount', COALESCE(NEW.gross_fcfa, NEW.amount_cents)
      ),
      ARRAY['in_app']::public.notification_channel[]
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_transactions_payment_notify ON public.transactions;
CREATE TRIGGER trg_transactions_payment_notify
  AFTER INSERT OR UPDATE OF payment_status ON public.transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_notify_payment_confirmed();

-- Billet disponible quand user_id connu
CREATE OR REPLACE FUNCTION public.trg_notify_ticket_available()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID;
  v_event public.events%ROWTYPE;
  v_type_name TEXT;
BEGIN
  IF NEW.payment_status IS DISTINCT FROM 'paid'::public.payment_status THEN
    RETURN NEW;
  END IF;

  v_user := COALESCE(NEW.user_id, NEW.claimed_by);
  IF v_user IS NULL THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE'
     AND OLD.user_id IS NOT DISTINCT FROM NEW.user_id
     AND OLD.claimed_by IS NOT DISTINCT FROM NEW.claimed_by THEN
    RETURN NEW;
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = NEW.event_id;
  SELECT name INTO v_type_name FROM public.ticket_types WHERE id = NEW.ticket_type_id;

  PERFORM public.emit_notification_once(
    'ticket_available',
    'vendre',
    v_user,
    'ticket_available:' || NEW.id::TEXT,
    NEW.event_id,
    NULL,
    'ticket',
    NEW.id,
    jsonb_build_object(
      'event_name', COALESCE(v_event.title, 'Événement'),
      'ticket_type', COALESCE(v_type_name, 'Billet')
    ),
    ARRAY['in_app', 'push']::public.notification_channel[]
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_tickets_available_notify ON public.tickets;
CREATE TRIGGER trg_tickets_available_notify
  AFTER INSERT OR UPDATE OF user_id, claimed_by, payment_status ON public.tickets
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_notify_ticket_available();

-- Modification significative d’événement → détenteurs de billets (+ favoris pour engagement)
CREATE OR REPLACE FUNCTION public.trg_notify_event_changed()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID;
  v_sig TEXT;
  v_kind TEXT;
  v_cancelled BOOLEAN;
BEGIN
  v_cancelled := (
    NEW.status IS DISTINCT FROM OLD.status
    AND NEW.status = 'archived'::public.event_status
  );

  IF NOT v_cancelled
     AND NEW.starts_at IS NOT DISTINCT FROM OLD.starts_at
     AND NEW.location_address IS NOT DISTINCT FROM OLD.location_address
     AND NEW.location IS NOT DISTINCT FROM OLD.location THEN
    RETURN NEW;
  END IF;

  v_kind := CASE WHEN v_cancelled THEN 'event_cancelled' ELSE 'event_updated' END;
  v_sig := md5(
    COALESCE(NEW.starts_at::TEXT, '') || '|' ||
    COALESCE(NEW.location_address, NEW.location, '') || '|' ||
    COALESCE(NEW.status::TEXT, '')
  );

  FOR v_user IN
    SELECT DISTINCT COALESCE(t.user_id, t.claimed_by)
    FROM public.tickets t
    WHERE t.event_id = NEW.id
      AND t.payment_status = 'paid'::public.payment_status
      AND COALESCE(t.user_id, t.claimed_by) IS NOT NULL
  LOOP
    PERFORM public.emit_notification_once(
      v_kind,
      'vendre',
      v_user,
      v_kind || ':' || NEW.id::TEXT || ':' || v_sig,
      NEW.id,
      NULL,
      'event',
      NEW.id,
      jsonb_build_object('event_name', NEW.title),
      ARRAY['in_app', 'push']::public.notification_channel[]
    );
  END LOOP;

  -- Favoris : engagement (désactivable)
  IF NOT v_cancelled THEN
    FOR v_user IN
      SELECT f.user_id FROM public.user_favorites f WHERE f.event_id = NEW.id
    LOOP
      PERFORM public.emit_notification_once(
        'event_updated',
        'vendre',
        v_user,
        'favorite_event_updated:' || NEW.id::TEXT || ':' || v_sig,
        NEW.id,
        NULL,
        'event',
        NEW.id,
        jsonb_build_object('event_name', NEW.title),
        ARRAY['in_app', 'push']::public.notification_channel[]
      );
    END LOOP;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_events_change_notify ON public.events;
CREATE TRIGGER trg_events_change_notify
  AFTER UPDATE OF starts_at, location_address, location, status ON public.events
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_notify_event_changed();

-- Nouvelle offre sur établissement favori
CREATE OR REPLACE FUNCTION public.trg_notify_favorite_venue_offer()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events%ROWTYPE;
  v_user UUID;
BEGIN
  SELECT * INTO v_event FROM public.events WHERE id = NEW.event_id;
  IF NOT FOUND OR NOT COALESCE(v_event.is_professional_venue, FALSE) THEN
    RETURN NEW;
  END IF;

  IF v_event.visibility IS DISTINCT FROM 'public'
     OR v_event.status NOT IN ('published'::public.event_status, 'live'::public.event_status) THEN
    RETURN NEW;
  END IF;

  FOR v_user IN
    SELECT f.user_id FROM public.user_favorites f WHERE f.event_id = NEW.event_id
  LOOP
    PERFORM public.emit_notification_once(
      'favorite_venue',
      'vendre',
      v_user,
      'favorite_venue:' || NEW.event_id::TEXT || ':' || NEW.id::TEXT,
      NEW.event_id,
      NULL,
      'ticket_type',
      NEW.id,
      jsonb_build_object(
        'event_name', v_event.title,
        'ticket_type', NEW.name
      ),
      ARRAY['in_app', 'push']::public.notification_channel[]
    );
  END LOOP;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_ticket_types_favorite_notify ON public.ticket_types;
CREATE TRIGGER trg_ticket_types_favorite_notify
  AFTER INSERT ON public.ticket_types
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_notify_favorite_venue_offer();

-- Rappels serveur (cron / Edge) — demain (~24h) et bientôt (~2h)
CREATE OR REPLACE FUNCTION public.run_event_reminder_notifications()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row RECORD;
  v_fav RECORD;
  v_emitted INTEGER := 0;
  v_when TEXT;
  v_bucket TEXT;
BEGIN
  -- Détenteurs de billets
  FOR v_row IN
    SELECT
      t.id AS ticket_id,
      COALESCE(t.user_id, t.claimed_by) AS user_id,
      e.id AS event_id,
      e.title AS event_name,
      e.starts_at,
      CASE
        WHEN e.starts_at BETWEEN NOW() + INTERVAL '90 minutes' AND NOW() + INTERVAL '150 minutes'
          THEN 'soon'
        WHEN e.starts_at BETWEEN NOW() + INTERVAL '20 hours' AND NOW() + INTERVAL '28 hours'
          THEN 'tomorrow'
        ELSE NULL
      END AS bucket
    FROM public.tickets t
    JOIN public.events e ON e.id = t.event_id
    WHERE t.payment_status = 'paid'::public.payment_status
      AND COALESCE(t.user_id, t.claimed_by) IS NOT NULL
      AND e.starts_at IS NOT NULL
      AND e.status IN ('published'::public.event_status, 'live'::public.event_status, 'scheduled'::public.event_status)
  LOOP
    IF v_row.bucket IS NULL THEN
      CONTINUE;
    END IF;

    v_bucket := v_row.bucket;
    v_when := CASE
      WHEN v_bucket = 'soon' THEN 'dans environ 2 heures'
      ELSE 'demain'
    END;

    IF public.emit_notification_once(
      'event_reminder',
      'vendre',
      v_row.user_id,
      'event_reminder:' || v_row.ticket_id::TEXT || ':' || v_bucket,
      v_row.event_id,
      NULL,
      'ticket',
      v_row.ticket_id,
      jsonb_build_object('event_name', v_row.event_name, 'when_label', v_when),
      ARRAY['in_app', 'push']::public.notification_channel[]
    ) IS NOT NULL THEN
      v_emitted := v_emitted + 1;
    END IF;
  END LOOP;

  -- Favoris événement (non venue) bientôt
  FOR v_fav IN
    SELECT
      f.user_id,
      e.id AS event_id,
      e.title AS event_name,
      e.starts_at,
      CASE
        WHEN e.starts_at BETWEEN NOW() + INTERVAL '90 minutes' AND NOW() + INTERVAL '150 minutes'
          THEN 'soon'
        WHEN e.starts_at BETWEEN NOW() + INTERVAL '20 hours' AND NOW() + INTERVAL '28 hours'
          THEN 'tomorrow'
        ELSE NULL
      END AS bucket
    FROM public.user_favorites f
    JOIN public.events e ON e.id = f.event_id
    WHERE COALESCE(e.is_professional_venue, FALSE) = FALSE
      AND e.starts_at IS NOT NULL
      AND e.status IN ('published'::public.event_status, 'live'::public.event_status, 'scheduled'::public.event_status)
  LOOP
    IF v_fav.bucket IS NULL THEN
      CONTINUE;
    END IF;

    v_when := CASE WHEN v_fav.bucket = 'soon' THEN 'dans environ 2 heures' ELSE 'demain' END;

    IF public.emit_notification_once(
      'favorite_event',
      'vendre',
      v_fav.user_id,
      'favorite_event:' || v_fav.event_id::TEXT || ':' || v_fav.bucket,
      v_fav.event_id,
      NULL,
      'event',
      v_fav.event_id,
      jsonb_build_object('event_name', v_fav.event_name, 'when_label', v_when),
      ARRAY['in_app', 'push']::public.notification_channel[]
    ) IS NOT NULL THEN
      v_emitted := v_emitted + 1;
    END IF;
  END LOOP;

  RETURN jsonb_build_object('emitted', v_emitted, 'ranAt', NOW());
END;
$$;

GRANT EXECUTE ON FUNCTION public.run_event_reminder_notifications() TO service_role;

-- Planifie rappel dans le cron dispatch existant (best-effort)
DO $cron$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'invora-event-reminders') THEN
    PERFORM cron.unschedule('invora-event-reminders');
  END IF;

  PERFORM cron.schedule(
    'invora-event-reminders',
    '15 * * * *',
    $$SELECT public.run_event_reminder_notifications();$$
  );
EXCEPTION
  WHEN undefined_table THEN
    RAISE NOTICE 'pg_cron indisponible — rappels via Edge/manual uniquement';
  WHEN insufficient_privilege THEN
    RAISE NOTICE 'pg_cron non privilégié — rappels via Edge/manual uniquement';
  WHEN OTHERS THEN
    RAISE NOTICE 'Planification rappels ignorée: %', SQLERRM;
END;
$cron$;
