-- =============================================================================
-- Messages à tous les invités (WhatsApp) + portefeuille de messages.
--
-- 1 message = 1 invité prévenu une fois. Le solde est séparé des crédits d'accès.
-- Packs achetés via PayTech (payment_transactions.metadata.kind = 'message_pack'),
-- confirmés par process_paytech_credit_webhook (redéfini ici, branche ajoutée).
-- Envoi : notification_queue (kind 'event_broadcast'), même file que les invitations.
-- Message non délivré (échec définitif) → 1 message recrédité automatiquement.
-- Message d'annulation : gratuit une fois par événement.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) Tables
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.message_wallets (
  owner_id UUID PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  balance INTEGER NOT NULL DEFAULT 0 CHECK (balance >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.message_wallet_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  delta INTEGER NOT NULL,
  balance_after INTEGER NOT NULL,
  reason TEXT NOT NULL CHECK (reason IN ('purchase', 'broadcast', 'refund_undelivered', 'admin_adjust')),
  ref_id UUID,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS message_wallet_ledger_owner_idx
  ON public.message_wallet_ledger (owner_id, created_at DESC);
-- Idempotence : un achat ou un remboursement n'est crédité qu'une fois.
CREATE UNIQUE INDEX IF NOT EXISTS message_wallet_ledger_once_idx
  ON public.message_wallet_ledger (reason, ref_id)
  WHERE reason IN ('purchase', 'refund_undelivered') AND ref_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.event_broadcasts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  template TEXT NOT NULL CHECK (template IN ('time_change', 'place_change', 'cancellation', 'starting_soon', 'info')),
  message TEXT NOT NULL,
  audience TEXT NOT NULL CHECK (audience IN ('all', 'not_arrived')),
  recipients_count INTEGER NOT NULL DEFAULT 0,
  without_phone_count INTEGER NOT NULL DEFAULT 0,
  queued_count INTEGER NOT NULL DEFAULT 0,
  delivered_count INTEGER NOT NULL DEFAULT 0,
  failed_count INTEGER NOT NULL DEFAULT 0,
  cost_messages INTEGER NOT NULL DEFAULT 0,
  is_free BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS event_broadcasts_event_idx
  ON public.event_broadcasts (event_id, created_at DESC);

ALTER TABLE public.message_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_wallet_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_broadcasts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS message_wallets_select_own ON public.message_wallets;
CREATE POLICY message_wallets_select_own ON public.message_wallets
  FOR SELECT TO authenticated USING (owner_id = auth.uid());

DROP POLICY IF EXISTS message_wallet_ledger_select_own ON public.message_wallet_ledger;
CREATE POLICY message_wallet_ledger_select_own ON public.message_wallet_ledger
  FOR SELECT TO authenticated USING (owner_id = auth.uid());

DROP POLICY IF EXISTS event_broadcasts_select_owner ON public.event_broadcasts;
CREATE POLICY event_broadcasts_select_owner ON public.event_broadcasts
  FOR SELECT TO authenticated USING (
    sender_id = auth.uid()
    OR EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_id AND e.organizer_id = auth.uid())
  );

-- Aucune écriture directe : tout passe par les fonctions ci-dessous.
REVOKE ALL ON public.message_wallets, public.message_wallet_ledger, public.event_broadcasts FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.message_wallets, public.message_wallet_ledger, public.event_broadcasts FROM authenticated;
GRANT SELECT ON public.message_wallets, public.message_wallet_ledger, public.event_broadcasts TO authenticated;

-- Un pack de messages ne donne aucun crédit d'accès (credits = 0), comme le plan de salle.
ALTER TABLE public.payment_transactions DROP CONSTRAINT IF EXISTS payment_transactions_credits_check;
ALTER TABLE public.payment_transactions ADD CONSTRAINT payment_transactions_credits_check CHECK (
  credits > 0
  OR COALESCE(metadata->>'kind', '') = ANY (ARRAY['brief_order_fee', 'seating_plan_fee', 'message_pack'])
);

-- ---------------------------------------------------------------------------
-- 2) Catalogue des packs (prix validés par le propriétaire, déc. 2026)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.message_pack_catalog()
RETURNS JSONB
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT jsonb_build_array(
    jsonb_build_object('code', 'msg_50',   'messages', 50,   'amountFcfa', 1500),
    jsonb_build_object('code', 'msg_100',  'messages', 100,  'amountFcfa', 2800),
    jsonb_build_object('code', 'msg_250',  'messages', 250,  'amountFcfa', 6250),
    jsonb_build_object('code', 'msg_500',  'messages', 500,  'amountFcfa', 11000),
    jsonb_build_object('code', 'msg_1000', 'messages', 1000, 'amountFcfa', 20000),
    jsonb_build_object('code', 'msg_2500', 'messages', 2500, 'amountFcfa', 45000),
    jsonb_build_object('code', 'msg_5000', 'messages', 5000, 'amountFcfa', 80000)
  );
$$;

-- Mouvement de solde (interne) : verrouille, applique, journalise.
CREATE OR REPLACE FUNCTION public.message_wallet_apply(
  p_owner UUID, p_delta INTEGER, p_reason TEXT, p_ref UUID, p_note TEXT DEFAULT NULL
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_balance INTEGER;
BEGIN
  INSERT INTO public.message_wallets (owner_id, balance) VALUES (p_owner, 0)
  ON CONFLICT (owner_id) DO NOTHING;

  SELECT balance INTO v_balance FROM public.message_wallets WHERE owner_id = p_owner FOR UPDATE;
  IF v_balance + p_delta < 0 THEN
    RAISE EXCEPTION 'insufficient_message_balance';
  END IF;

  BEGIN
    INSERT INTO public.message_wallet_ledger (owner_id, delta, balance_after, reason, ref_id, note)
    VALUES (p_owner, p_delta, v_balance + p_delta, p_reason, p_ref, p_note);
  EXCEPTION WHEN unique_violation THEN
    RETURN v_balance; -- déjà appliqué (achat ou remboursement rejoué)
  END;

  UPDATE public.message_wallets
  SET balance = v_balance + p_delta, updated_at = NOW()
  WHERE owner_id = p_owner;

  RETURN v_balance + p_delta;
END;
$$;
REVOKE ALL ON FUNCTION public.message_wallet_apply(UUID, INTEGER, TEXT, UUID, TEXT) FROM PUBLIC, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3) Lecture du portefeuille
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_my_message_wallet()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_balance INTEGER;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  SELECT balance INTO v_balance FROM public.message_wallets WHERE owner_id = v_user;
  RETURN jsonb_build_object(
    'balance', COALESCE(v_balance, 0),
    'packs', public.message_pack_catalog(),
    'history', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', l.id, 'delta', l.delta, 'balanceAfter', l.balance_after,
        'reason', l.reason, 'note', l.note, 'at', l.created_at
      ) ORDER BY l.created_at DESC)
      FROM (
        SELECT * FROM public.message_wallet_ledger
        WHERE owner_id = v_user ORDER BY created_at DESC LIMIT 30
      ) l
    ), '[]'::jsonb)
  );
END;
$$;

-- ---------------------------------------------------------------------------
-- 4) Achat d'un pack (crée la transaction PayTech, comme le plan de salle)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_message_pack_checkout(p_pack_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_pack JSONB;
  v_tx_id UUID;
  v_ref TEXT;
  v_label TEXT;
  v_recent INTEGER;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;

  SELECT p INTO v_pack
  FROM jsonb_array_elements(public.message_pack_catalog()) p
  WHERE p->>'code' = p_pack_code;
  IF v_pack IS NULL THEN RAISE EXCEPTION 'unknown_message_pack'; END IF;

  -- Anti-abus : pas plus de 10 paiements de packs ouverts par heure.
  SELECT count(*) INTO v_recent FROM public.payment_transactions
  WHERE user_id = v_user AND metadata->>'kind' = 'message_pack'
    AND created_at > NOW() - INTERVAL '1 hour';
  IF v_recent >= 10 THEN RAISE EXCEPTION 'too_many_attempts'; END IF;

  v_label := 'Pack ' || (v_pack->>'messages') || ' messages WhatsApp';
  v_ref := 'INVORA-MSG-' || replace(gen_random_uuid()::TEXT, '-', '');

  INSERT INTO public.payment_transactions (
    user_id, provider_id, credit_pack_id, credits, amount_fcfa,
    currency, ref_command, status, metadata
  ) VALUES (
    v_user, 'paytech', NULL, 0, (v_pack->>'amountFcfa')::INTEGER, 'XOF', v_ref, 'pending',
    jsonb_build_object(
      'kind', 'message_pack',
      'packCode', p_pack_code,
      'messages', (v_pack->>'messages')::INTEGER,
      'pack_label', v_label,
      'pricingVersion', 'message-pack-v1'
    )
  )
  RETURNING id INTO v_tx_id;

  RETURN jsonb_build_object(
    'alreadyPaid', FALSE,
    'paymentTransactionId', v_tx_id,
    'refCommand', v_ref,
    'amountFcfa', (v_pack->>'amountFcfa')::INTEGER,
    'messages', (v_pack->>'messages')::INTEGER,
    'credits', 0,
    'packLabel', v_label
  );
END;
$$;

-- ---------------------------------------------------------------------------
-- 5) Destinataires d'un événement (invitations + billets payés), dédoublonnés
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.event_broadcast_recipients(p_event_id UUID, p_audience TEXT)
RETURNS TABLE (phone TEXT, user_id UUID, guest_name TEXT, has_phone BOOLEAN)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH raw AS (
    SELECT
      NULLIF(regexp_replace(COALESCE(i.guest_phone, ''), '[^0-9+]', '', 'g'), '') AS phone,
      COALESCE(i.user_id, i.claimed_by) AS user_id,
      COALESCE(NULLIF(trim(i.guest_first_name), ''), NULLIF(trim(i.guest_name), ''), 'Invité') AS guest_name,
      i.scanned_at,
      i.id::TEXT AS row_key
    FROM public.invitations i
    WHERE i.event_id = p_event_id AND i.cancelled_at IS NULL
    UNION ALL
    SELECT
      NULLIF(regexp_replace(COALESCE(t.buyer_phone, ''), '[^0-9+]', '', 'g'), ''),
      COALESCE(t.user_id, t.claimed_by, t.owner_id),
      COALESCE(NULLIF(trim(t.buyer_first_name), ''), 'Invité'),
      t.scanned_at,
      t.id::TEXT
    FROM public.tickets t
    WHERE t.event_id = p_event_id
      AND t.payment_status::TEXT = 'paid'
      AND lower(COALESCE(t.status, '')) NOT IN ('cancelled', 'canceled', 'refunded', 'void', 'revoked')
  ),
  filtered AS (
    SELECT * FROM raw WHERE p_audience = 'all' OR scanned_at IS NULL
  )
  -- Un numéro = un seul message, même s'il a plusieurs accès.
  SELECT DISTINCT ON (COALESCE(regexp_replace(phone, '\D', '', 'g'), row_key))
    phone, user_id, guest_name, phone IS NOT NULL
  FROM filtered
  ORDER BY COALESCE(regexp_replace(phone, '\D', '', 'g'), row_key), user_id NULLS LAST;
$$;
REVOKE ALL ON FUNCTION public.event_broadcast_recipients(UUID, TEXT) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.event_broadcast_assert_owner(p_event_id UUID)
RETURNS public.events
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'event_not_found'; END IF;
  IF v_event.organizer_id <> auth.uid() THEN RAISE EXCEPTION 'not_event_owner'; END IF;
  RETURN v_event;
END;
$$;
REVOKE ALL ON FUNCTION public.event_broadcast_assert_owner(UUID) FROM PUBLIC, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 6) Aperçu avant envoi
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.preview_event_broadcast(p_event_id UUID, p_audience TEXT DEFAULT 'all')
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events%ROWTYPE;
  v_with INTEGER;
  v_without INTEGER;
  v_balance INTEGER;
  v_cancel_free BOOLEAN;
BEGIN
  IF p_audience NOT IN ('all', 'not_arrived') THEN RAISE EXCEPTION 'invalid_audience'; END IF;
  v_event := public.event_broadcast_assert_owner(p_event_id);

  SELECT count(*) FILTER (WHERE has_phone), count(*) FILTER (WHERE NOT has_phone)
    INTO v_with, v_without
  FROM public.event_broadcast_recipients(p_event_id, p_audience);

  SELECT balance INTO v_balance FROM public.message_wallets WHERE owner_id = auth.uid();

  v_cancel_free := NOT EXISTS (
    SELECT 1 FROM public.event_broadcasts
    WHERE event_id = p_event_id AND template = 'cancellation' AND is_free
  );

  RETURN jsonb_build_object(
    'eventId', v_event.id,
    'eventTitle', v_event.title,
    'audience', p_audience,
    'recipients', v_with,
    'withoutPhone', v_without,
    'balance', COALESCE(v_balance, 0),
    'cancellationFree', v_cancel_free,
    'history', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', b.id, 'template', b.template, 'message', b.message, 'audience', b.audience,
        'queued', b.queued_count, 'delivered', b.delivered_count, 'failed', b.failed_count,
        'cost', b.cost_messages, 'free', b.is_free, 'at', b.created_at
      ) ORDER BY b.created_at DESC)
      FROM (
        SELECT * FROM public.event_broadcasts WHERE event_id = p_event_id
        ORDER BY created_at DESC LIMIT 20
      ) b
    ), '[]'::jsonb)
  );
END;
$$;

-- ---------------------------------------------------------------------------
-- 7) Envoi
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- 8) Suivi de livraison : remboursement automatique des messages non délivrés
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.event_broadcast_track_delivery()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_kind TEXT;
  v_broadcast_id UUID;
  v_b public.event_broadcasts%ROWTYPE;
BEGIN
  SELECT ne.kind, NULLIF(ne.variables->>'broadcastId', '')::UUID
    INTO v_kind, v_broadcast_id
  FROM public.notification_events ne WHERE ne.id = NEW.notification_event_id;
  IF v_kind IS DISTINCT FROM 'event_broadcast' OR v_broadcast_id IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT * INTO v_b FROM public.event_broadcasts WHERE id = v_broadcast_id FOR UPDATE;
  IF NOT FOUND THEN RETURN NEW; END IF;

  IF NEW.status::TEXT = 'delivered' THEN
    UPDATE public.event_broadcasts SET delivered_count = delivered_count + 1 WHERE id = v_b.id;
  ELSIF NEW.status::TEXT = 'failed' AND NEW.attempt_count >= NEW.max_attempts THEN
    UPDATE public.event_broadcasts SET failed_count = failed_count + 1 WHERE id = v_b.id;
    IF NOT v_b.is_free THEN
      PERFORM public.message_wallet_apply(
        v_b.sender_id, 1, 'refund_undelivered', NEW.id, 'Message non délivré'
      );
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS notification_queue_event_broadcast ON public.notification_queue;
CREATE TRIGGER notification_queue_event_broadcast
  AFTER UPDATE OF status ON public.notification_queue
  FOR EACH ROW
  WHEN (
    NEW.channel = 'whatsapp'
    AND NEW.status IS DISTINCT FROM OLD.status
    AND (NEW.status::TEXT = 'delivered' OR (NEW.status::TEXT = 'failed' AND NEW.attempt_count >= NEW.max_attempts))
  )
  EXECUTE FUNCTION public.event_broadcast_track_delivery();

-- ---------------------------------------------------------------------------
-- 9) Modèles de notification + type transactionnel
-- ---------------------------------------------------------------------------
INSERT INTO public.notification_templates (slug, channel, category, subject_template, body_template, is_active)
SELECT v.slug, v.channel::public.notification_channel, 'organizer'::public.notification_category, v.subject, v.body, TRUE
FROM (VALUES
  ('event_broadcast', 'whatsapp', NULL, 'Bonjour {{guest_name}}, information concernant « {{event_name}} » : {{message}}'),
  ('event_broadcast', 'in_app', '{{event_name}}', '{{message}}'),
  ('event_broadcast', 'push', '{{event_name}}', '{{message}}')
) AS v(slug, channel, subject, body)
WHERE NOT EXISTS (
  SELECT 1 FROM public.notification_templates t
  WHERE t.slug = v.slug AND t.channel::TEXT = v.channel
);

CREATE OR REPLACE FUNCTION public.notification_kind_is_transactional(p_kind text)
 RETURNS boolean
 LANGUAGE sql
 IMMUTABLE
AS $function$
  SELECT p_kind IN (
    'payment_confirmed',
    'ticket_purchased',
    'ticket_available',
    'ticket_generated',
    'purchase_confirmed',
    'event_updated',
    'event_cancelled',
    'ticket_distributed',
    'invitation_claimed',
    'invitation_claimed_org',
    'access_used',
    'ticket_used',
    'security_incident',
    'event_broadcast'
  );
$function$;

-- ---------------------------------------------------------------------------
-- 10) Webhook PayTech : branche « message_pack » (reste identique à la version en prod)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.process_paytech_credit_webhook(p_provider_event_id text, p_event_type text, p_ref_command text, p_provider_token text, p_amount_fcfa integer, p_payload jsonb, p_allow_test_amount boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_webhook_id UUID;
  v_tx public.payment_transactions%ROWTYPE;
  v_wallet public.credit_wallets%ROWTYPE;
  v_new_balance INTEGER;
  v_credit_tx_id UUID;
  v_payment_method TEXT;
  v_amount_ok BOOLEAN;
  v_test_meta JSONB := '{}'::jsonb;
  v_kind TEXT;
  v_no_wallet BOOLEAN;
  v_event_id UUID;
  v_msg_balance INTEGER;
BEGIN
  IF p_provider_event_id IS NULL OR trim(p_provider_event_id) = '' THEN
    RAISE EXCEPTION 'provider_event_id_required';
  END IF;

  v_payment_method := COALESCE(
    NULLIF(trim(p_payload->>'payment_method'), ''),
    NULLIF(trim(p_payload->>'payment_type'), ''),
    'PayTech'
  );

  INSERT INTO public.payment_webhooks (
    provider_id, provider_event_id, event_type, payload, processing_status
  ) VALUES (
    'paytech', p_provider_event_id, p_event_type, COALESCE(p_payload, '{}'::JSONB), 'processing'
  )
  ON CONFLICT (provider_id, provider_event_id) DO NOTHING
  RETURNING id INTO v_webhook_id;

  IF v_webhook_id IS NULL THEN
    RETURN jsonb_build_object('duplicate', TRUE, 'status', 'ignored');
  END IF;

  SELECT * INTO v_tx FROM public.payment_transactions WHERE ref_command = p_ref_command FOR UPDATE;

  IF NOT FOUND THEN
    UPDATE public.payment_webhooks
    SET processing_status = 'failed', last_error = 'payment_transaction_not_found', processed_at = NOW()
    WHERE provider_id = 'paytech' AND provider_event_id = p_provider_event_id;
    RAISE EXCEPTION 'payment_transaction_not_found';
  END IF;

  UPDATE public.payment_webhooks SET payment_transaction_id = v_tx.id WHERE id = v_webhook_id;

  v_kind := COALESCE(v_tx.metadata->>'kind', '');
  v_no_wallet := v_kind IN ('brief_order_fee', 'seating_plan_fee', 'message_pack');

  IF p_event_type = 'sale_canceled' THEN
    UPDATE public.payment_transactions
    SET status = 'cancelled', failed_at = NOW(), updated_at = NOW(),
        provider_token = COALESCE(p_provider_token, provider_token),
        metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object('payment_method', v_payment_method)
    WHERE id = v_tx.id AND status IN ('pending', 'processing');
    IF NOT v_no_wallet THEN
      PERFORM public.referral_cancel_credit_purchase(v_tx.id);
    END IF;
    IF v_kind = 'seating_plan_fee' THEN
      UPDATE public.seating_plan_fees SET status = 'cancelled', updated_at = NOW()
      WHERE payment_transaction_id = v_tx.id AND status <> 'paid';
    END IF;
    UPDATE public.payment_webhooks SET processing_status = 'processed', processed_at = NOW() WHERE id = v_webhook_id;
    RETURN jsonb_build_object('status', 'cancelled', 'paymentTransactionId', v_tx.id, 'kind', v_kind);
  END IF;

  IF p_event_type IN ('sale_failed', 'payment_failed') THEN
    UPDATE public.payment_transactions
    SET status = 'failed', failed_at = NOW(), updated_at = NOW(),
        provider_token = COALESCE(p_provider_token, provider_token),
        metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object('payment_method', v_payment_method)
    WHERE id = v_tx.id AND status IN ('pending', 'processing');
    IF NOT v_no_wallet THEN
      PERFORM public.referral_cancel_credit_purchase(v_tx.id);
    END IF;
    IF v_kind = 'seating_plan_fee' THEN
      UPDATE public.seating_plan_fees SET status = 'failed', updated_at = NOW()
      WHERE payment_transaction_id = v_tx.id AND status <> 'paid';
      UPDATE public.events
      SET seating_config = COALESCE(seating_config, '{}'::jsonb)
        || jsonb_build_object(
          'option',
          COALESCE(seating_config->'option', '{}'::jsonb)
            || jsonb_build_object('paymentStatus', 'failed')
        ),
        updated_at = NOW()
      WHERE id = NULLIF(v_tx.metadata->>'eventId', '')::UUID;
    END IF;
    UPDATE public.payment_webhooks SET processing_status = 'processed', processed_at = NOW() WHERE id = v_webhook_id;
    RETURN jsonb_build_object('status', 'failed', 'paymentTransactionId', v_tx.id, 'kind', v_kind);
  END IF;

  IF p_event_type <> 'sale_complete' THEN
    UPDATE public.payment_webhooks SET processing_status = 'ignored', processed_at = NOW() WHERE id = v_webhook_id;
    RETURN jsonb_build_object('status', 'ignored', 'eventType', p_event_type);
  END IF;

  IF v_tx.status = 'completed' THEN
    UPDATE public.payment_webhooks SET processing_status = 'processed', processed_at = NOW() WHERE id = v_webhook_id;
    RETURN jsonb_build_object(
      'status', 'already_completed',
      'paymentTransactionId', v_tx.id,
      'creditsAdded', CASE WHEN v_no_wallet THEN 0 ELSE v_tx.credits END,
      'kind', v_kind
    );
  END IF;

  v_amount_ok := p_amount_fcfa IS NULL OR p_amount_fcfa = v_tx.amount_fcfa;

  IF NOT v_amount_ok AND p_allow_test_amount THEN
    IF p_amount_fcfa IS NOT NULL AND p_amount_fcfa BETWEEN 100 AND 150 AND v_tx.amount_fcfa > 150 THEN
      v_amount_ok := TRUE;
      v_test_meta := jsonb_build_object(
        'paytech_test_mode', TRUE,
        'paytech_charged_fcfa', p_amount_fcfa,
        'paytech_expected_fcfa', v_tx.amount_fcfa
      );
    END IF;
  END IF;

  IF NOT v_amount_ok THEN
    UPDATE public.payment_webhooks
    SET processing_status = 'failed', last_error = 'amount_mismatch', processed_at = NOW()
    WHERE id = v_webhook_id;
    RAISE EXCEPTION 'amount_mismatch';
  END IF;

  UPDATE public.payment_transactions
  SET status = 'completed', paid_at = NOW(),
      provider_token = COALESCE(p_provider_token, provider_token),
      updated_at = NOW(),
      metadata = COALESCE(metadata, '{}'::jsonb)
        || jsonb_build_object('payment_method', v_payment_method)
        || v_test_meta
  WHERE id = v_tx.id;

  SELECT * INTO v_tx FROM public.payment_transactions WHERE id = v_tx.id;

  IF v_kind = 'brief_order_fee' THEN
    UPDATE public.brief_order_fees
    SET status = 'paid', paid_at = NOW()
    WHERE payment_transaction_id = v_tx.id AND status <> 'paid';
    UPDATE public.payment_webhooks SET processing_status = 'processed', processed_at = NOW() WHERE id = v_webhook_id;
    RETURN jsonb_build_object(
      'status', 'completed', 'paymentTransactionId', v_tx.id, 'creditsAdded', 0,
      'kind', v_kind, 'testMode', (v_test_meta <> '{}'::jsonb)
    );
  END IF;

  IF v_kind = 'seating_plan_fee' THEN
    UPDATE public.seating_plan_fees
    SET status = 'paid', paid_at = NOW(), updated_at = NOW()
    WHERE payment_transaction_id = v_tx.id AND status <> 'paid';
    v_event_id := NULLIF(v_tx.metadata->>'eventId', '')::UUID;
    IF v_event_id IS NOT NULL THEN
      PERFORM public.mark_seating_config_paid(v_event_id, v_tx.id, v_tx.paid_at);
    END IF;
    UPDATE public.payment_webhooks SET processing_status = 'processed', processed_at = NOW() WHERE id = v_webhook_id;
    RETURN jsonb_build_object(
      'status', 'completed', 'paymentTransactionId', v_tx.id, 'creditsAdded', 0,
      'kind', v_kind, 'testMode', (v_test_meta <> '{}'::jsonb)
    );
  END IF;

  -- Nouveau : pack de messages WhatsApp → portefeuille de messages (pas de crédits d'accès).
  IF v_kind = 'message_pack' THEN
    v_msg_balance := public.message_wallet_apply(
      v_tx.user_id,
      GREATEST(COALESCE((v_tx.metadata->>'messages')::INTEGER, 0), 0),
      'purchase',
      v_tx.id,
      v_tx.metadata->>'pack_label'
    );
    UPDATE public.payment_webhooks SET processing_status = 'processed', processed_at = NOW() WHERE id = v_webhook_id;
    RETURN jsonb_build_object(
      'status', 'completed', 'paymentTransactionId', v_tx.id, 'creditsAdded', 0,
      'messagesAdded', COALESCE((v_tx.metadata->>'messages')::INTEGER, 0),
      'messageBalance', v_msg_balance,
      'kind', v_kind, 'testMode', (v_test_meta <> '{}'::jsonb)
    );
  END IF;

  IF v_kind = 'organizer_invoice' THEN
    PERFORM public.mark_organizer_invoice_paid(v_tx);
    IF COALESCE(v_tx.credits, 0) <= 0 THEN
      UPDATE public.payment_webhooks SET processing_status = 'processed', processed_at = NOW() WHERE id = v_webhook_id;
      RETURN jsonb_build_object(
        'status', 'completed', 'paymentTransactionId', v_tx.id, 'creditsAdded', 0,
        'kind', v_kind, 'invoiceId', v_tx.metadata->>'invoiceId', 'testMode', (v_test_meta <> '{}'::jsonb)
      );
    END IF;
  END IF;

  INSERT INTO public.credit_wallets (user_id, balance)
  VALUES (v_tx.user_id, v_tx.credits)
  ON CONFLICT (user_id) DO UPDATE
  SET balance = public.credit_wallets.balance + EXCLUDED.balance, updated_at = NOW()
  RETURNING * INTO v_wallet;

  v_new_balance := v_wallet.balance;

  INSERT INTO public.credit_transactions (
    user_id, tx_type, credits, balance_after, reference_type, reference_id, metadata
  ) VALUES (
    v_tx.user_id, 'purchase', v_tx.credits, v_new_balance, 'payment_transaction', v_tx.id,
    jsonb_build_object('ref_command', v_tx.ref_command, 'provider', 'paytech', 'payment_method', v_payment_method) || v_test_meta
  )
  RETURNING id INTO v_credit_tx_id;

  PERFORM public.referral_settle_credit_purchase(v_tx);

  UPDATE public.payment_webhooks SET processing_status = 'processed', processed_at = NOW() WHERE id = v_webhook_id;

  RETURN jsonb_build_object(
    'status', 'completed',
    'paymentTransactionId', v_tx.id,
    'creditsAdded', v_tx.credits,
    'balance', v_new_balance,
    'creditTransactionId', v_credit_tx_id,
    'kind', v_kind,
    'invoiceId', v_tx.metadata->>'invoiceId',
    'testMode', (v_test_meta <> '{}'::jsonb)
  );
END;
$function$;

-- ---------------------------------------------------------------------------
-- 11) Droits
-- ---------------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.get_my_message_wallet() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.create_message_pack_checkout(TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.preview_event_broadcast(UUID, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.send_event_broadcast(UUID, TEXT, JSONB, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.event_broadcast_track_delivery() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_message_wallet() TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_message_pack_checkout(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.preview_event_broadcast(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.send_event_broadcast(UUID, TEXT, JSONB, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.message_pack_catalog() TO anon, authenticated;
