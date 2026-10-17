-- Plan de salle : produit 10 000 FCFA (hors grille crédits) + réservation atomique des places.

-- 1) Autoriser credits = 0 pour le produit plan de salle (comme brief_order_fee).
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT con.conname
    FROM pg_constraint con
    WHERE con.conrelid = 'public.payment_transactions'::regclass
      AND con.contype = 'c'
      AND pg_get_constraintdef(con.oid) ILIKE '%credits%'
  LOOP
    EXECUTE format('ALTER TABLE public.payment_transactions DROP CONSTRAINT %I', r.conname);
  END LOOP;
END $$;

ALTER TABLE public.payment_transactions
  ADD CONSTRAINT payment_transactions_credits_check
  CHECK (
    credits > 0
    OR COALESCE(metadata->>'kind', '') IN ('brief_order_fee', 'seating_plan_fee')
  );

CREATE OR REPLACE FUNCTION public.seating_plan_fee_fcfa()
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT 10000;
$$;

COMMENT ON FUNCTION public.seating_plan_fee_fcfa() IS
  'Option plan de salle interactif. Une fois par événement, hors grille crédits.';

CREATE TABLE IF NOT EXISTS public.seating_plan_fees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL UNIQUE REFERENCES public.events (id) ON DELETE CASCADE,
  organizer_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  amount_fcfa INTEGER NOT NULL CHECK (amount_fcfa = 10000),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'cancelled')),
  payment_transaction_id UUID REFERENCES public.payment_transactions (id) ON DELETE SET NULL,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.seating_plan_fees ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS seating_plan_fees_select_own ON public.seating_plan_fees;
CREATE POLICY seating_plan_fees_select_own ON public.seating_plan_fees
  FOR SELECT TO authenticated
  USING (organizer_id = auth.uid());

CREATE OR REPLACE FUNCTION public.mark_seating_config_paid(
  p_event_id UUID,
  p_payment_transaction_id UUID,
  p_paid_at TIMESTAMPTZ DEFAULT NOW()
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cfg JSONB;
  v_option JSONB;
BEGIN
  SELECT seating_config INTO v_cfg FROM public.events WHERE id = p_event_id FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;
  v_cfg := COALESCE(v_cfg, '{}'::jsonb);
  v_option := COALESCE(v_cfg->'option', '{}'::jsonb);
  v_option := v_option
    || jsonb_build_object(
      'choice', 'selected',
      'paymentStatus', 'confirmed',
      'paymentTransactionId', p_payment_transaction_id::TEXT,
      'paidAt', COALESCE(p_paid_at, NOW())::TEXT
    );
  UPDATE public.events
  SET seating_config = v_cfg || jsonb_build_object('option', v_option),
      updated_at = NOW()
  WHERE id = p_event_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.create_seating_plan_checkout(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_owner UUID;
  v_fee public.seating_plan_fees%ROWTYPE;
  v_tx public.payment_transactions%ROWTYPE;
  v_tx_id UUID;
  v_ref TEXT;
  v_amount INTEGER := public.seating_plan_fee_fcfa();
  v_cfg JSONB;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  IF p_event_id IS NULL THEN RAISE EXCEPTION 'event_required'; END IF;

  SELECT organizer_id, seating_config INTO v_owner, v_cfg
  FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'event_not_found'; END IF;
  IF v_owner <> v_user THEN RAISE EXCEPTION 'not_event_owner'; END IF;

  -- L’option doit être retenue dans le JSON (choix organisateur).
  IF COALESCE(v_cfg->'option'->>'choice', '') <> 'selected' THEN
    RAISE EXCEPTION 'seating_not_selected';
  END IF;

  INSERT INTO public.seating_plan_fees (event_id, organizer_id, amount_fcfa)
  VALUES (p_event_id, v_user, v_amount)
  ON CONFLICT (event_id) DO NOTHING;

  SELECT * INTO v_fee FROM public.seating_plan_fees WHERE event_id = p_event_id FOR UPDATE;
  IF v_fee.status = 'paid' THEN
    PERFORM public.mark_seating_config_paid(p_event_id, v_fee.payment_transaction_id, v_fee.paid_at);
    RETURN jsonb_build_object(
      'alreadyPaid', TRUE,
      'paymentTransactionId', v_fee.payment_transaction_id,
      'amountFcfa', v_fee.amount_fcfa,
      'credits', 0,
      'packLabel', 'Plan de salle interactif'
    );
  END IF;

  IF v_fee.payment_transaction_id IS NOT NULL THEN
    SELECT * INTO v_tx FROM public.payment_transactions WHERE id = v_fee.payment_transaction_id FOR UPDATE;
    IF FOUND AND v_tx.status = 'completed' THEN
      UPDATE public.seating_plan_fees
      SET status = 'paid', paid_at = COALESCE(paid_at, v_tx.paid_at, NOW()), updated_at = NOW()
      WHERE id = v_fee.id AND status <> 'paid';
      PERFORM public.mark_seating_config_paid(p_event_id, v_tx.id, v_tx.paid_at);
      RETURN jsonb_build_object(
        'alreadyPaid', TRUE,
        'paymentTransactionId', v_tx.id,
        'refCommand', v_tx.ref_command,
        'amountFcfa', v_tx.amount_fcfa,
        'credits', 0,
        'packLabel', 'Plan de salle interactif'
      );
    END IF;
    IF FOUND AND v_tx.status IN ('pending', 'processing') THEN
      RETURN jsonb_build_object(
        'alreadyPaid', FALSE,
        'paymentTransactionId', v_tx.id,
        'refCommand', v_tx.ref_command,
        'amountFcfa', v_tx.amount_fcfa,
        'credits', 0,
        'packLabel', 'Plan de salle interactif'
      );
    END IF;
  END IF;

  v_ref := 'INVORA-SEAT-' || replace(gen_random_uuid()::TEXT, '-', '');
  INSERT INTO public.payment_transactions (
    user_id, provider_id, credit_pack_id, credits, amount_fcfa,
    currency, ref_command, status, metadata
  ) VALUES (
    v_user, 'paytech', NULL, 0, v_amount, 'XOF', v_ref, 'pending',
    jsonb_build_object(
      'kind', 'seating_plan_fee',
      'eventId', p_event_id,
      'pack_label', 'Plan de salle interactif',
      'pricingVersion', 'seating-fee-v1'
    )
  )
  RETURNING id INTO v_tx_id;

  UPDATE public.seating_plan_fees
  SET payment_transaction_id = v_tx_id, status = 'pending', updated_at = NOW()
  WHERE id = v_fee.id;

  -- Marque awaiting côté JSON (sans confirmer le paiement).
  UPDATE public.events
  SET seating_config = COALESCE(seating_config, '{}'::jsonb)
    || jsonb_build_object(
      'option',
      COALESCE(seating_config->'option', '{}'::jsonb)
        || jsonb_build_object(
          'choice', 'selected',
          'paymentStatus', 'awaiting',
          'paymentTransactionId', v_tx_id::TEXT
        )
    ),
    updated_at = NOW()
  WHERE id = p_event_id;

  RETURN jsonb_build_object(
    'alreadyPaid', FALSE,
    'paymentTransactionId', v_tx_id,
    'refCommand', v_ref,
    'amountFcfa', v_amount,
    'credits', 0,
    'packLabel', 'Plan de salle interactif'
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_seating_plan_checkout(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_seating_plan_checkout(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.seating_plan_fee_fcfa() TO anon, authenticated, service_role;

-- 2) Webhook crédits : traiter seating_plan_fee comme brief (pas de wallet).
CREATE OR REPLACE FUNCTION public.process_paytech_credit_webhook(
  p_provider_event_id TEXT,
  p_event_type TEXT,
  p_ref_command TEXT,
  p_provider_token TEXT,
  p_amount_fcfa INTEGER,
  p_payload JSONB,
  p_allow_test_amount BOOLEAN DEFAULT FALSE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
  v_no_wallet := v_kind IN ('brief_order_fee', 'seating_plan_fee');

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
    'testMode', (v_test_meta <> '{}'::jsonb)
  );
END;
$$;

-- 3) Réservations atomiques de places (invités uniquement).
CREATE TABLE IF NOT EXISTS public.event_seat_claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  seat_id TEXT NOT NULL,
  table_label TEXT,
  seat_number INTEGER,
  access_code TEXT NOT NULL,
  invitation_id UUID REFERENCES public.invitations (id) ON DELETE SET NULL,
  guest_name TEXT,
  device_id TEXT,
  claimed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, seat_id)
);

CREATE UNIQUE INDEX IF NOT EXISTS event_seat_claims_one_per_invitation
  ON public.event_seat_claims (event_id, invitation_id)
  WHERE invitation_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_event_seat_claims_event ON public.event_seat_claims (event_id);
CREATE INDEX IF NOT EXISTS idx_event_seat_claims_access ON public.event_seat_claims (event_id, access_code);

ALTER TABLE public.event_seat_claims ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS event_seat_claims_organizer_select ON public.event_seat_claims;
CREATE POLICY event_seat_claims_organizer_select ON public.event_seat_claims
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.events e
      WHERE e.id = event_seat_claims.event_id AND e.organizer_id = auth.uid()
    )
  );

CREATE OR REPLACE FUNCTION public.seating_option_is_live(p_cfg JSONB)
RETURNS BOOLEAN
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT COALESCE(p_cfg->'option'->>'choice', '') = 'selected'
    AND COALESCE(p_cfg->'option'->>'paymentStatus', '') = 'confirmed'
    AND COALESCE((p_cfg->'option'->>'configured')::BOOLEAN, FALSE) = TRUE;
$$;

CREATE OR REPLACE FUNCTION public.get_public_event_seating(
  p_event_key TEXT,
  p_access_code TEXT DEFAULT NULL,
  p_device_id TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events%ROWTYPE;
  v_cfg JSONB;
  v_seats JSONB := '[]'::jsonb;
  v_occupied JSONB := '[]'::jsonb;
  v_mine JSONB := NULL;
  v_code TEXT := lower(trim(COALESCE(p_access_code, '')));
BEGIN
  SELECT * INTO v_event
  FROM public.events
  WHERE id::TEXT = p_event_key OR slug = p_event_key
  LIMIT 1;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'event_not_found');
  END IF;

  v_cfg := COALESCE(v_event.seating_config, '{}'::jsonb);
  IF NOT public.seating_option_is_live(v_cfg) THEN
    RETURN jsonb_build_object('ok', TRUE, 'active', FALSE, 'seats', '[]'::jsonb, 'occupied', '[]'::jsonb);
  END IF;

  v_seats := COALESCE(v_cfg->'guestSeats', '[]'::jsonb);
  IF v_code <> '' THEN
    SELECT COALESCE(jsonb_agg(s), '[]'::jsonb)
    INTO v_seats
    FROM jsonb_array_elements(v_seats) s
    WHERE lower(COALESCE(s->>'accessCode', '')) = v_code;
  END IF;

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'seatId', c.seat_id,
    'tableLabel', c.table_label,
    'seatNumber', c.seat_number,
    'accessCode', c.access_code,
    'guestName', CASE
      WHEN p_device_id IS NOT NULL AND c.device_id = p_device_id THEN c.guest_name
      WHEN c.guest_name IS NULL OR length(trim(c.guest_name)) = 0 THEN 'Occupée'
      ELSE split_part(trim(c.guest_name), ' ', 1)
    END,
    'mine', (p_device_id IS NOT NULL AND c.device_id = p_device_id)
  )), '[]'::jsonb)
  INTO v_occupied
  FROM public.event_seat_claims c
  WHERE c.event_id = v_event.id
    AND (v_code = '' OR lower(c.access_code) = v_code);

  IF p_device_id IS NOT NULL AND length(trim(p_device_id)) > 0 THEN
    SELECT jsonb_build_object(
      'seatId', c.seat_id,
      'tableLabel', c.table_label,
      'seatNumber', c.seat_number,
      'accessCode', c.access_code,
      'guestName', c.guest_name
    )
    INTO v_mine
    FROM public.event_seat_claims c
    WHERE c.event_id = v_event.id AND c.device_id = p_device_id
    LIMIT 1;
  END IF;

  RETURN jsonb_build_object(
    'ok', TRUE,
    'active', TRUE,
    'eventId', v_event.id,
    'seats', COALESCE(v_seats, '[]'::jsonb),
    'occupied', COALESCE(v_occupied, '[]'::jsonb),
    'mine', v_mine
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.claim_event_seat(
  p_event_key TEXT,
  p_secret_code TEXT,
  p_device_id TEXT,
  p_seat_id TEXT,
  p_whatsapp TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events%ROWTYPE;
  v_cfg JSONB;
  v_inv public.invitations%ROWTYPE;
  v_seat JSONB;
  v_access TEXT;
  v_existing public.event_seat_claims%ROWTYPE;
  v_name TEXT;
BEGIN
  IF p_device_id IS NULL OR length(trim(p_device_id)) < 4 THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'device_required');
  END IF;
  IF p_seat_id IS NULL OR length(trim(p_seat_id)) < 1 THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'seat_required');
  END IF;

  SELECT * INTO v_event
  FROM public.events
  WHERE id::TEXT = p_event_key OR slug = p_event_key
  LIMIT 1;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'event_not_found');
  END IF;

  v_cfg := COALESCE(v_event.seating_config, '{}'::jsonb);
  IF NOT public.seating_option_is_live(v_cfg) THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'seating_inactive');
  END IF;

  -- Retrouve l’invitation déjà claimée sur cet appareil (ou via WhatsApp).
  SELECT * INTO v_inv
  FROM public.invitations i
  WHERE i.event_id = v_event.id
    AND (
      (p_device_id IS NOT NULL AND i.claimed_device_id = p_device_id)
      OR (p_whatsapp IS NOT NULL AND regexp_replace(COALESCE(i.guest_phone, ''), '\D', '', 'g')
            = regexp_replace(p_whatsapp, '\D', '', 'g'))
    )
  ORDER BY i.accepted_at DESC NULLS LAST, i.created_at DESC
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'invitation_not_found');
  END IF;

  v_access := lower(COALESCE(v_inv.access_type_code, 'standard'));
  v_name := COALESCE(NULLIF(trim(v_inv.guest_name), ''), 'Invité');

  SELECT s INTO v_seat
  FROM jsonb_array_elements(COALESCE(v_cfg->'guestSeats', '[]'::jsonb)) s
  WHERE s->>'id' = p_seat_id
  LIMIT 1;

  IF v_seat IS NULL THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'seat_unknown');
  END IF;

  IF lower(COALESCE(v_seat->>'accessCode', '')) <> v_access THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'wrong_zone');
  END IF;

  -- Déjà une place pour cette invitation / appareil → libérer avant de reprendre.
  DELETE FROM public.event_seat_claims
  WHERE event_id = v_event.id
    AND (invitation_id = v_inv.id OR device_id = p_device_id);

  BEGIN
    INSERT INTO public.event_seat_claims (
      event_id, seat_id, table_label, seat_number, access_code,
      invitation_id, guest_name, device_id
    ) VALUES (
      v_event.id,
      p_seat_id,
      NULLIF(v_seat->>'tableLabel', ''),
      NULLIF(v_seat->>'number', '')::INTEGER,
      v_access,
      v_inv.id,
      v_name,
      p_device_id
    )
    RETURNING * INTO v_existing;
  EXCEPTION WHEN unique_violation THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'seat_taken');
  END;

  RETURN jsonb_build_object(
    'ok', TRUE,
    'seatId', v_existing.seat_id,
    'tableLabel', v_existing.table_label,
    'seatNumber', v_existing.seat_number,
    'accessCode', v_existing.access_code,
    'guestName', v_existing.guest_name
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_public_event_seating(TEXT, TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.claim_event_seat(TEXT, TEXT, TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_event_seating(TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_event_seat(TEXT, TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;
