-- Panier visiteur : 1 ticket (QR) par ligne d’offre, sièges = personnes.
-- Pas de migration d’enum. PayTech et montants test inchangés.

ALTER TABLE public.tickets
  ADD COLUMN IF NOT EXISTS seats_count INTEGER NOT NULL DEFAULT 1;

ALTER TABLE public.tickets
  DROP CONSTRAINT IF EXISTS tickets_seats_count_chk;
ALTER TABLE public.tickets
  ADD CONSTRAINT tickets_seats_count_chk CHECK (seats_count >= 1);

ALTER TABLE public.transactions
  ADD COLUMN IF NOT EXISTS checkout_lines JSONB;

COMMENT ON COLUMN public.tickets.seats_count IS
  'Personnes sur cette carte. 1 QR. sold_count de l’offre augmente de ce nombre.';
COMMENT ON COLUMN public.transactions.checkout_lines IS
  'Lignes panier [{ticketTypeId, seats}]. Si présent, 1 ticket émis par ligne.';

CREATE OR REPLACE FUNCTION public.create_ticket_basket_checkout(
  p_event_id UUID,
  p_lines JSONB,
  p_buyer_name TEXT,
  p_buyer_phone TEXT,
  p_buyer_email TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events%ROWTYPE;
  v_type public.ticket_types%ROWTYPE;
  v_line JSONB;
  v_type_id UUID;
  v_seats INTEGER;
  v_n INTEGER;
  v_i INTEGER;
  v_seen UUID[];
  v_breakdown JSONB;
  v_unit_ticket_price INTEGER;
  v_unit_visitor_fee INTEGER;
  v_unit_gross INTEGER;
  v_unit_commission INTEGER;
  v_unit_organizer_net INTEGER;
  v_tx_id UUID;
  v_total_ticket_price INTEGER := 0;
  v_total_visitor_fee INTEGER := 0;
  v_total_gross INTEGER := 0;
  v_total_commission INTEGER := 0;
  v_total_organizer_net INTEGER := 0;
  v_plan_code TEXT;
  v_first_type UUID;
  v_cards INTEGER;
BEGIN
  IF p_lines IS NULL OR jsonb_typeof(p_lines) <> 'array' THEN
    RAISE EXCEPTION 'invalid_lines';
  END IF;
  v_n := jsonb_array_length(p_lines);
  IF v_n < 1 OR v_n > 10 THEN
    RAISE EXCEPTION 'invalid_lines';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'event_not_found'; END IF;

  IF v_event.is_professional_venue THEN
    IF NOT (v_event.visibility = 'public' AND v_event.status IN ('published', 'live')) THEN
      RAISE EXCEPTION 'venue_not_published';
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM public.professional_applications a
      WHERE a.organizer_id = v_event.organizer_id AND a.status = 'approved'
    ) THEN
      RAISE EXCEPTION 'venue_not_authorized';
    END IF;
  END IF;

  v_seen := ARRAY[]::UUID[];

  FOR v_i IN 0 .. v_n - 1 LOOP
    v_line := p_lines -> v_i;
    v_type_id := COALESCE(
      (v_line->>'ticketTypeId')::UUID,
      (v_line->>'ticket_type_id')::UUID
    );
    v_seats := COALESCE((v_line->>'seats')::INTEGER, 0);
    IF v_type_id IS NULL OR v_seats < 1 OR v_seats > 20 THEN
      RAISE EXCEPTION 'invalid_lines';
    END IF;
    IF v_type_id = ANY (v_seen) THEN
      RAISE EXCEPTION 'invalid_lines';
    END IF;
    v_seen := array_append(v_seen, v_type_id);
    IF v_first_type IS NULL THEN
      v_first_type := v_type_id;
    END IF;

    SELECT * INTO v_type FROM public.ticket_types
    WHERE id = v_type_id AND event_id = p_event_id
    FOR UPDATE;
    IF NOT FOUND OR NOT v_type.is_active THEN
      RAISE EXCEPTION 'ticket_type_unavailable';
    END IF;
    IF v_type.sale_starts_at IS NOT NULL AND v_type.sale_starts_at > NOW() THEN
      RAISE EXCEPTION 'sale_not_started';
    END IF;
    IF v_type.sale_ends_at IS NOT NULL AND v_type.sale_ends_at < NOW() THEN
      RAISE EXCEPTION 'sale_ended';
    END IF;
    IF v_type.quantity IS NOT NULL AND (v_type.sold_count + v_seats) > v_type.quantity THEN
      RAISE EXCEPTION 'insufficient_stock';
    END IF;

    v_breakdown := public.calculate_vendre_commission_breakdown(v_type.price_cents, p_event_id);
    v_unit_ticket_price := (v_breakdown->>'ticketPriceFcfa')::INTEGER;
    v_unit_visitor_fee := (v_breakdown->>'visitorFeeFcfa')::INTEGER;
    v_unit_gross := (v_breakdown->>'grossAmountFcfa')::INTEGER;
    v_unit_commission := (v_breakdown->>'invoraGrossFcfa')::INTEGER;
    v_unit_organizer_net := (v_breakdown->>'organizerNetFcfa')::INTEGER;
    v_plan_code := v_breakdown->>'planCode';

    v_total_ticket_price := v_total_ticket_price + v_unit_ticket_price * v_seats;
    v_total_visitor_fee := v_total_visitor_fee + v_unit_visitor_fee * v_seats;
    v_total_gross := v_total_gross + v_unit_gross * v_seats;
    v_total_commission := v_total_commission + v_unit_commission * v_seats;
    v_total_organizer_net := v_total_organizer_net + v_unit_organizer_net * v_seats;
  END LOOP;

  v_cards := v_n;

  INSERT INTO public.transactions (
    event_id, amount_cents, currency, status, payment_status,
    ticket_type_id, quantity, commission_fcfa, organizer_net_fcfa,
    ticket_price_fcfa, visitor_fee_fcfa, gross_fcfa, plan_code_snapshot,
    buyer_name, buyer_phone, buyer_email, ticket_token, checkout_lines
  )
  VALUES (
    p_event_id,
    v_total_gross,
    'XOF',
    CASE WHEN v_total_gross <= 0 THEN 'completed' ELSE 'pending' END,
    CASE WHEN v_total_gross <= 0 THEN 'paid' ELSE 'pending' END,
    v_first_type,
    v_cards,
    v_total_commission,
    v_total_organizer_net,
    v_total_ticket_price,
    v_total_visitor_fee,
    v_total_gross,
    v_plan_code,
    p_buyer_name,
    p_buyer_phone,
    p_buyer_email,
    replace(gen_random_uuid()::text, '-', ''),
    p_lines
  )
  RETURNING id INTO v_tx_id;

  IF v_total_gross <= 0 THEN
    PERFORM public._complete_ticket_payment_internal(v_tx_id);
  END IF;

  RETURN v_tx_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.initiate_vendre_basket_checkout(
  p_event_id UUID,
  p_lines JSONB,
  p_buyer_name TEXT,
  p_buyer_phone TEXT,
  p_buyer_email TEXT DEFAULT NULL,
  p_provider_id TEXT DEFAULT 'wave',
  p_device_id TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tx_id UUID;
  v_tx public.transactions%ROWTYPE;
  v_attempt_id UUID;
  v_idem TEXT;
  v_total INTEGER;
  v_norm TEXT;
BEGIN
  v_norm := public.normalize_phone_e164(p_buyer_phone);
  IF length(v_norm) < 8 THEN
    RAISE EXCEPTION 'invalid_phone';
  END IF;

  IF NOT public.check_checkout_rate_limit(p_event_id, v_norm, p_device_id) THEN
    PERFORM public.log_payment_audit(
      'checkout_rate_limited', NULL, NULL, p_provider_id,
      NULL, NULL, NULL, 'failed'::public.payment_status,
      NULL, jsonb_build_object('event_id', p_event_id, 'phone_norm', v_norm)
    );
    RAISE EXCEPTION 'checkout_rate_limited';
  END IF;

  PERFORM public.log_checkout_attempt(p_event_id, v_norm, p_device_id, FALSE);

  v_tx_id := public.create_ticket_basket_checkout(
    p_event_id, p_lines, p_buyer_name, p_buyer_phone, p_buyer_email
  );

  SELECT * INTO v_tx FROM public.transactions WHERE id = v_tx_id;
  v_total := v_tx.amount_cents;

  PERFORM public.log_checkout_attempt(p_event_id, v_norm, p_device_id, TRUE);

  IF v_total <= 0 THEN
    PERFORM public.log_payment_audit(
      'checkout_free_completed', v_tx_id, NULL, p_provider_id,
      NULL, NULL, 0, 'paid'::public.payment_status
    );
    RETURN jsonb_build_object(
      'transactionId', v_tx_id,
      'paymentAttemptId', NULL,
      'amountFcfa', 0,
      'currency', 'XOF',
      'checkoutUrl', NULL,
      'free', TRUE
    );
  END IF;

  v_idem := 'vendre:' || v_tx_id::TEXT || ':' || replace(gen_random_uuid()::text, '-', '');

  INSERT INTO public.payment_attempts (
    transaction_id, event_id, universe, provider_id, amount_fcfa,
    idempotency_key, expires_at, metadata
  ) VALUES (
    v_tx_id, p_event_id, 'vendre', p_provider_id, v_total,
    v_idem, NOW() + INTERVAL '30 minutes',
    jsonb_build_object(
      'buyer_name', p_buyer_name,
      'buyer_phone', p_buyer_phone,
      'device_id', p_device_id
    )
  )
  RETURNING id INTO v_attempt_id;

  PERFORM public.log_payment_audit(
    'checkout_initiated', v_tx_id, v_attempt_id, p_provider_id,
    NULL, NULL, v_total, 'pending'::public.payment_status
  );

  RETURN jsonb_build_object(
    'transactionId', v_tx_id,
    'paymentAttemptId', v_attempt_id,
    'amountFcfa', v_total,
    'currency', 'XOF',
    'checkoutUrl', format('/checkout/%s', v_attempt_id),
    'free', FALSE
  );
END;
$$;

CREATE OR REPLACE FUNCTION public._complete_ticket_payment_internal(p_transaction_id UUID)
RETURNS SETOF public.tickets
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tx public.transactions%ROWTYPE;
  v_type public.ticket_types%ROWTYPE;
  v_i INTEGER;
  v_n INTEGER;
  v_line JSONB;
  v_type_id UUID;
  v_seats INTEGER;
  v_ticket_id UUID;
  v_token TEXT;
  v_code TEXT;
  v_first TEXT;
  v_last TEXT;
BEGIN
  SELECT * INTO v_tx FROM public.transactions WHERE id = p_transaction_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'transaction_not_found'; END IF;

  IF EXISTS (SELECT 1 FROM public.tickets WHERE transaction_id = p_transaction_id LIMIT 1) THEN
    IF v_tx.user_id IS NOT NULL THEN
      UPDATE public.tickets
      SET user_id = COALESCE(user_id, v_tx.user_id),
          owner_id = COALESCE(owner_id, v_tx.user_id),
          claimed_by = COALESCE(claimed_by, v_tx.user_id),
          claimed = TRUE,
          claimed_at = COALESCE(claimed_at, NOW())
      WHERE transaction_id = p_transaction_id;
    END IF;
    RETURN QUERY SELECT * FROM public.tickets WHERE transaction_id = p_transaction_id;
    RETURN;
  END IF;

  UPDATE public.transactions SET frozen_at = NOW() WHERE id = p_transaction_id AND frozen_at IS NULL;

  SELECT s.first_name, s.last_name
  INTO v_first, v_last
  FROM public.split_buyer_display_name(v_tx.buyer_name) s;

  IF v_tx.checkout_lines IS NOT NULL AND jsonb_typeof(v_tx.checkout_lines) = 'array'
     AND jsonb_array_length(v_tx.checkout_lines) > 0 THEN
    v_n := jsonb_array_length(v_tx.checkout_lines);
    FOR v_i IN 0 .. v_n - 1 LOOP
      v_line := v_tx.checkout_lines -> v_i;
      v_type_id := COALESCE(
        (v_line->>'ticketTypeId')::UUID,
        (v_line->>'ticket_type_id')::UUID
      );
      v_seats := GREATEST(COALESCE((v_line->>'seats')::INTEGER, 1), 1);

      UPDATE public.ticket_types
      SET sold_count = sold_count + v_seats
      WHERE id = v_type_id
        AND (quantity IS NULL OR sold_count + v_seats <= quantity);
      IF NOT FOUND THEN
        RAISE EXCEPTION 'sold_out_after_payment';
      END IF;

      v_ticket_id := gen_random_uuid();
      v_token := replace(gen_random_uuid()::text, '-', '');
      v_code := 'TKT-' || upper(substr(replace(v_ticket_id::text, '-', ''), 1, 8));

      RETURN QUERY
      INSERT INTO public.tickets (
        id, event_id, ticket_type_id, qr_payload, status,
        unique_code, access_token, buyer_phone, buyer_email,
        buyer_first_name, buyer_last_name, transaction_id, payment_status, purchased_at,
        user_id, owner_id, claimed, claimed_by, claimed_at, seats_count
      )
      VALUES (
        v_ticket_id, v_tx.event_id, v_type_id, v_token, 'valid',
        v_code, v_token, v_tx.buyer_phone, v_tx.buyer_email,
        v_first, v_last, p_transaction_id, 'paid', NOW(),
        v_tx.user_id, v_tx.user_id,
        v_tx.user_id IS NOT NULL, v_tx.user_id,
        CASE WHEN v_tx.user_id IS NOT NULL THEN NOW() ELSE NULL END,
        v_seats
      )
      RETURNING *;
    END LOOP;
    RETURN;
  END IF;

  SELECT * INTO v_type FROM public.ticket_types WHERE id = v_tx.ticket_type_id;

  UPDATE public.ticket_types
  SET sold_count = sold_count + v_tx.quantity
  WHERE id = v_tx.ticket_type_id
    AND (quantity IS NULL OR sold_count + v_tx.quantity <= quantity);

  IF NOT FOUND THEN
    RAISE EXCEPTION 'sold_out_after_payment';
  END IF;

  FOR v_i IN 1..v_tx.quantity LOOP
    v_ticket_id := gen_random_uuid();
    v_token := replace(gen_random_uuid()::text, '-', '');
    v_code := 'TKT-' || upper(substr(replace(v_ticket_id::text, '-', ''), 1, 8));

    RETURN QUERY
    INSERT INTO public.tickets (
      id, event_id, ticket_type_id, qr_payload, status,
      unique_code, access_token, buyer_phone, buyer_email,
      buyer_first_name, buyer_last_name, transaction_id, payment_status, purchased_at,
      user_id, owner_id, claimed, claimed_by, claimed_at, seats_count
    )
    VALUES (
      v_ticket_id, v_tx.event_id, v_tx.ticket_type_id, v_token, 'valid',
      v_code, v_token, v_tx.buyer_phone, v_tx.buyer_email,
      v_first, v_last, p_transaction_id, 'paid', NOW(),
      v_tx.user_id, v_tx.user_id,
      v_tx.user_id IS NOT NULL, v_tx.user_id,
      CASE WHEN v_tx.user_id IS NOT NULL THEN NOW() ELSE NULL END,
      1
    )
    RETURNING *;
  END LOOP;
END;
$$;

CREATE OR REPLACE FUNCTION public.sync_universal_pass_from_ticket(p_ticket_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_t public.tickets%ROWTYPE;
  v_tt public.ticket_types%ROWTYPE;
  v_type public.universal_pass_type;
  v_zones public.pass_zone_code[];
  v_status public.universal_pass_status;
  v_ref TEXT;
  v_id UUID;
  v_sig TEXT;
  v_max INTEGER;
BEGIN
  SELECT * INTO v_t FROM public.tickets WHERE id = p_ticket_id;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT * INTO v_tt FROM public.ticket_types WHERE id = v_t.ticket_type_id;

  v_type := public.infer_universal_pass_type('ticket', v_tt.name);
  SELECT default_zones INTO v_zones FROM public.pass_types WHERE code = v_type;
  v_ref := coalesce(nullif(trim(v_t.unique_code), ''), v_t.access_token);
  v_max := GREATEST(COALESCE(v_t.seats_count, 1), COALESCE(v_tt.entries_allowed, 1), 1);

  v_status := CASE
    WHEN v_t.payment_status = 'refunded' THEN 'REFUNDED'::public.universal_pass_status
    WHEN v_t.payment_status IN ('failed') THEN 'CANCELLED'::public.universal_pass_status
    WHEN v_t.scanned_at IS NOT NULL AND v_max <= 1 THEN 'CHECKED_IN'::public.universal_pass_status
    WHEN v_t.payment_status NOT IN ('paid', 'free') THEN 'ISSUED'::public.universal_pass_status
    ELSE 'ACTIVE'::public.universal_pass_status
  END;

  INSERT INTO public.universal_passes (
    event_id, holder_name, holder_phone, holder_email, pass_type, zone_access,
    status, reference, qr_payload, signature, source_kind, source_id,
    max_entries, entry_count, access_type_label
  ) VALUES (
    v_t.event_id,
    trim(coalesce(v_t.buyer_first_name, '') || ' ' || coalesce(v_t.buyer_last_name, '')),
    v_t.buyer_phone, v_t.buyer_email, v_type, coalesce(v_zones, ARRAY['main_entrance']::public.pass_zone_code[]),
    v_status, v_ref, public.build_universal_qr_payload(v_ref, v_t.event_id, 'pending'), 'pending',
    'ticket', v_t.id,
    v_max,
    CASE WHEN v_t.scanned_at IS NOT NULL AND v_max <= 1 THEN 1 ELSE 0 END,
    v_tt.name
  )
  ON CONFLICT (source_kind, source_id) DO UPDATE SET
    holder_name = EXCLUDED.holder_name,
    holder_phone = EXCLUDED.holder_phone,
    holder_email = EXCLUDED.holder_email,
    pass_type = EXCLUDED.pass_type,
    zone_access = EXCLUDED.zone_access,
    status = CASE
      WHEN public.universal_passes.status IN ('CANCELLED', 'BLOCKED', 'REFUNDED', 'EXPIRED')
        THEN public.universal_passes.status
      WHEN EXCLUDED.status IN ('REFUNDED', 'CANCELLED') THEN EXCLUDED.status
      WHEN public.universal_passes.entry_count > 0 AND public.universal_passes.entry_count >= EXCLUDED.max_entries
        THEN 'CHECKED_IN'::public.universal_pass_status
      WHEN public.universal_passes.entry_count > 0 THEN 'ACTIVE'::public.universal_pass_status
      ELSE EXCLUDED.status
    END,
    reference = EXCLUDED.reference,
    max_entries = EXCLUDED.max_entries,
    entry_count = GREATEST(public.universal_passes.entry_count, EXCLUDED.entry_count),
    access_type_label = EXCLUDED.access_type_label,
    updated_at = NOW()
  RETURNING id INTO v_id;

  v_sig := public.compute_universal_pass_signature(v_id, v_ref, v_t.event_id);
  UPDATE public.universal_passes
  SET signature = v_sig, qr_payload = public.build_universal_qr_payload(v_ref, v_t.event_id, v_sig)
  WHERE id = v_id;
  RETURN v_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_ticket_basket_checkout(UUID, JSONB, TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.initiate_vendre_basket_checkout(UUID, JSONB, TEXT, TEXT, TEXT, TEXT, TEXT) TO authenticated;

COMMENT ON FUNCTION public.create_ticket_basket_checkout IS
  'Panier lieu : une carte (QR) par ligne, sold_count += seats. Montants recalculés serveur.';
COMMENT ON FUNCTION public.initiate_vendre_basket_checkout IS
  'Initie un checkout panier. Gratuit : émet immédiatement. Payant : payment_attempts inchangé (PayTech test).';
