-- Réutilise une commande encore ouverte, enregistre une demande d'annulation,
-- et n'accepte à la porte qu'un QR renouvelé (une photo figée ne suffit plus).
-- Aucun envoi d'argent vers PayTech.

CREATE TABLE IF NOT EXISTS public.access_cancellation_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  access_id UUID NOT NULL,
  pass_kind TEXT NOT NULL CHECK (pass_kind IN ('ticket')),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  requester_id UUID NOT NULL REFERENCES public.profiles (id),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'refused')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  decided_at TIMESTAMPTZ,
  decided_by UUID,
  UNIQUE (access_id, pass_kind)
);

ALTER TABLE public.access_cancellation_requests ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.request_access_cancellation(p_access_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_ticket public.tickets%ROWTYPE;
  v_start TIMESTAMPTZ;
  v_id UUID;
  v_status TEXT;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;

  SELECT * INTO v_ticket FROM public.tickets WHERE id = p_access_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'access_not_found';
  END IF;

  IF v_ticket.user_id IS DISTINCT FROM auth.uid()
     AND v_ticket.owner_id IS DISTINCT FROM auth.uid()
     AND v_ticket.claimed_by IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  IF v_ticket.scanned_at IS NOT NULL OR v_ticket.status IN ('used', 'cancelled') THEN
    RAISE EXCEPTION 'already_used';
  END IF;

  IF v_ticket.payment_status <> 'paid' THEN
    RAISE EXCEPTION 'not_paid';
  END IF;

  SELECT starts_at INTO v_start FROM public.events WHERE id = v_ticket.event_id;
  IF v_start IS NULL OR v_start < NOW() + INTERVAL '48 hours' THEN
    RAISE EXCEPTION 'too_late';
  END IF;

  INSERT INTO public.access_cancellation_requests (access_id, pass_kind, event_id, requester_id)
  VALUES (v_ticket.id, 'ticket', v_ticket.event_id, auth.uid())
  ON CONFLICT (access_id, pass_kind) DO UPDATE
    SET requester_id = public.access_cancellation_requests.requester_id
  RETURNING id, status INTO v_id, v_status;

  RETURN jsonb_build_object('id', v_id, 'status', v_status);
END;
$$;

CREATE OR REPLACE FUNCTION public.list_event_cancellation_requests(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_event_role(p_event_id, ARRAY['owner', 'organizer']) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  RETURN COALESCE((
    SELECT jsonb_agg(jsonb_build_object(
      'id', r.id,
      'accessId', r.access_id,
      'status', r.status,
      'createdAt', r.created_at,
      'holderName', trim(coalesce(t.buyer_first_name, '') || ' ' || coalesce(t.buyer_last_name, ''))
    ) ORDER BY r.created_at)
    FROM public.access_cancellation_requests r
    LEFT JOIN public.tickets t ON t.id = r.access_id
    WHERE r.event_id = p_event_id
      AND r.status = 'pending'
  ), '[]'::JSONB);
END;
$$;

CREATE OR REPLACE FUNCTION public.decide_access_cancellation(
  p_request_id UUID,
  p_accept BOOLEAN
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_req public.access_cancellation_requests%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;

  SELECT * INTO v_req
  FROM public.access_cancellation_requests
  WHERE id = p_request_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'request_not_found';
  END IF;

  IF NOT public.has_event_role(v_req.event_id, ARRAY['owner', 'organizer']) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  IF v_req.status <> 'pending' THEN
    RETURN jsonb_build_object('id', v_req.id, 'status', v_req.status);
  END IF;

  IF p_accept THEN
    UPDATE public.tickets
    SET status = 'cancelled'
    WHERE id = v_req.access_id
      AND scanned_at IS NULL;

    PERFORM public.sync_universal_pass_from_ticket(v_req.access_id);

    UPDATE public.universal_passes
    SET status = 'CANCELLED', updated_at = NOW()
    WHERE source_kind = 'ticket'
      AND source_id = v_req.access_id;
  END IF;

  UPDATE public.access_cancellation_requests
  SET status = CASE WHEN p_accept THEN 'accepted' ELSE 'refused' END,
      decided_at = NOW(),
      decided_by = auth.uid()
  WHERE id = v_req.id;

  RETURN jsonb_build_object(
    'id', v_req.id,
    'status', CASE WHEN p_accept THEN 'accepted' ELSE 'refused' END
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.live_entry_qr(p_access_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_ticket public.tickets%ROWTYPE;
  v_inv public.invitations%ROWTYPE;
  v_pass public.universal_passes%ROWTYPE;
  v_bucket BIGINT;
  v_sig TEXT;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;

  SELECT * INTO v_ticket FROM public.tickets WHERE id = p_access_id;
  IF FOUND THEN
    IF v_ticket.user_id IS DISTINCT FROM auth.uid()
       AND v_ticket.owner_id IS DISTINCT FROM auth.uid()
       AND v_ticket.claimed_by IS DISTINCT FROM auth.uid() THEN
      RAISE EXCEPTION 'forbidden';
    END IF;
    IF v_ticket.status = 'cancelled' OR v_ticket.scanned_at IS NOT NULL THEN
      RAISE EXCEPTION 'access_closed';
    END IF;
    PERFORM public.sync_universal_pass_from_ticket(v_ticket.id);
  ELSE
    SELECT * INTO v_inv FROM public.invitations WHERE id = p_access_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'access_not_found';
    END IF;
    IF v_inv.user_id IS DISTINCT FROM auth.uid()
       AND v_inv.claimed_by IS DISTINCT FROM auth.uid() THEN
      RAISE EXCEPTION 'forbidden';
    END IF;
    IF v_inv.status IN ('cancelled', 'expired', 'scanned') THEN
      RAISE EXCEPTION 'access_closed';
    END IF;
    PERFORM public.sync_universal_pass_from_invitation(v_inv.id);
  END IF;

  SELECT * INTO v_pass
  FROM public.universal_passes
  WHERE source_id = p_access_id
  LIMIT 1;

  IF NOT FOUND OR v_pass.status IN ('CANCELLED', 'BLOCKED', 'REFUNDED', 'EXPIRED', 'CHECKED_IN') THEN
    RAISE EXCEPTION 'access_closed';
  END IF;

  v_bucket := floor(extract(epoch FROM NOW()) / 60)::BIGINT;
  v_sig := encode(
    extensions.digest(
      v_pass.id::TEXT || ':' || v_pass.reference || ':' || v_pass.event_id::TEXT || ':' || v_bucket::TEXT,
      'sha256'
    ),
    'hex'
  );

  RETURN 'invora://pass/' || v_pass.reference || '?s=' || v_sig || '&t=' || v_bucket::TEXT;
END;
$$;

CREATE OR REPLACE FUNCTION public.claim_ticket_paytech_session(p_payment_attempt_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_attempt public.payment_attempts%ROWTYPE;
  v_claimed_at TIMESTAMPTZ;
BEGIN
  SELECT * INTO v_attempt
  FROM public.payment_attempts
  WHERE id = p_payment_attempt_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'payment_attempt_not_found';
  END IF;

  IF v_attempt.checkout_url IS NOT NULL AND v_attempt.checkout_url LIKE 'http%' THEN
    RETURN jsonb_build_object('claimed', FALSE, 'checkoutUrl', v_attempt.checkout_url);
  END IF;

  v_claimed_at := NULLIF(v_attempt.metadata->>'paytech_claim_at', '')::TIMESTAMPTZ;
  IF v_claimed_at IS NOT NULL AND v_claimed_at > NOW() - INTERVAL '2 minutes' THEN
    RETURN jsonb_build_object('claimed', FALSE, 'checkoutUrl', NULL);
  END IF;

  UPDATE public.payment_attempts
  SET metadata = metadata || jsonb_build_object('paytech_claim_at', NOW()),
      updated_at = NOW()
  WHERE id = p_payment_attempt_id;

  RETURN jsonb_build_object('claimed', TRUE, 'checkoutUrl', NULL);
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
  v_url TEXT;
BEGIN
  v_norm := public.normalize_phone_e164(p_buyer_phone);
  IF length(v_norm) < 8 THEN
    RAISE EXCEPTION 'invalid_phone';
  END IF;

  PERFORM pg_advisory_xact_lock(
    hashtextextended(p_event_id::TEXT || ':' || v_norm || ':' || p_lines::TEXT, 0::BIGINT)
  );

  SELECT t.id, pa.id, pa.checkout_url, t.amount_cents
  INTO v_tx_id, v_attempt_id, v_url, v_total
  FROM public.transactions t
  JOIN public.payment_attempts pa ON pa.transaction_id = t.id
  WHERE t.event_id = p_event_id
    AND t.payment_status = 'pending'
    AND t.checkout_lines = p_lines
    AND public.normalize_phone_e164(t.buyer_phone) = v_norm
    AND pa.payment_status = 'pending'
    AND (pa.expires_at IS NULL OR pa.expires_at > NOW())
  ORDER BY pa.created_at DESC
  LIMIT 1;

  IF v_attempt_id IS NOT NULL THEN
    RETURN jsonb_build_object(
      'transactionId', v_tx_id,
      'paymentAttemptId', v_attempt_id,
      'amountFcfa', v_total,
      'currency', 'XOF',
      'checkoutUrl', v_url,
      'free', FALSE,
      'reused', TRUE
    );
  END IF;

  SELECT t.id INTO v_tx_id
  FROM public.transactions t
  WHERE t.event_id = p_event_id
    AND t.payment_status = 'paid'
    AND t.amount_cents = 0
    AND t.checkout_lines = p_lines
    AND public.normalize_phone_e164(t.buyer_phone) = v_norm
    AND t.created_at > NOW() - INTERVAL '2 minutes'
  ORDER BY t.created_at DESC
  LIMIT 1;

  IF v_tx_id IS NOT NULL THEN
    RETURN jsonb_build_object(
      'transactionId', v_tx_id,
      'paymentAttemptId', NULL,
      'amountFcfa', 0,
      'currency', 'XOF',
      'checkoutUrl', NULL,
      'free', TRUE,
      'reused', TRUE
    );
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

  v_idem := 'vendre:' || v_tx_id::TEXT || ':' || replace(gen_random_uuid()::TEXT, '-', '');

  INSERT INTO public.payment_attempts (
    transaction_id, event_id, universe, provider_id, amount_fcfa,
    idempotency_key, expires_at, metadata
  ) VALUES (
    v_tx_id, p_event_id, 'vendre', p_provider_id, v_total,
    v_idem, NOW() + INTERVAL '30 minutes',
    jsonb_build_object(
      'buyer_name', p_buyer_name,
      'buyer_phone', p_buyer_phone,
      'buyer_phone_norm', v_norm,
      'device_id', p_device_id,
      'lines', p_lines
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
    'free', FALSE,
    'reused', FALSE
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.resolve_universal_pass(
  p_event_id UUID,
  p_reference TEXT
)
RETURNS public.universal_passes
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_parsed RECORD;
  v_ref TEXT;
  v_pass public.universal_passes%ROWTYPE;
  v_legacy RECORD;
  v_inv public.invitations%ROWTYPE;
  v_expected TEXT;
  v_bucket BIGINT;
  v_now_bucket BIGINT;
BEGIN
  SELECT * INTO v_parsed FROM public.parse_scan_reference(p_reference) LIMIT 1;
  v_ref := NULLIF(btrim(coalesce(v_parsed.reference, '')), '');

  IF v_parsed.payload_event_id IS NOT NULL AND v_parsed.payload_event_id IS DISTINCT FROM p_event_id THEN
    RETURN NULL;
  END IF;

  IF v_parsed.invite_token IS NOT NULL THEN
    SELECT i.* INTO v_inv
    FROM public.invitations i
    WHERE i.event_id = p_event_id
      AND i.token = v_parsed.invite_token
      AND i.status NOT IN ('cancelled', 'expired')
    LIMIT 1;
    IF NOT FOUND THEN
      RETURN NULL;
    END IF;
    PERFORM public.sync_universal_pass_from_invitation(v_inv.id);
    SELECT * INTO v_pass
    FROM public.universal_passes
    WHERE event_id = p_event_id AND source_kind = 'invitation' AND source_id = v_inv.id
    LIMIT 1;
    IF v_pass.id IS NULL THEN
      RETURN NULL;
    END IF;
    RETURN v_pass;
  END IF;

  IF v_ref IS NULL OR v_ref = '' THEN
    RETURN NULL;
  END IF;

  SELECT * INTO v_pass
  FROM public.universal_passes
  WHERE event_id = p_event_id
    AND (
      reference = v_ref
      OR qr_payload = v_parsed.raw_text
      OR qr_payload = 'invora://pass/' || v_ref
    )
  LIMIT 1;

  IF NOT FOUND THEN
    SELECT * INTO v_legacy FROM public.resolve_scan_pass(p_event_id, v_ref) LIMIT 1;
    IF NOT FOUND THEN
      RETURN NULL;
    END IF;
    IF v_legacy.pass_kind = 'invitation' THEN
      PERFORM public.sync_universal_pass_from_invitation(v_legacy.access_id);
    ELSE
      PERFORM public.sync_universal_pass_from_ticket(v_legacy.access_id);
    END IF;
    SELECT * INTO v_pass
    FROM public.universal_passes
    WHERE event_id = p_event_id AND source_id = v_legacy.access_id
    LIMIT 1;
  END IF;

  IF v_pass.id IS NULL THEN
    RETURN NULL;
  END IF;

  v_bucket := NULL;
  IF coalesce(v_parsed.raw_text, '') ~* '[?&]t=' THEN
    v_bucket := ((regexp_match(v_parsed.raw_text, '[?&]t=([0-9]+)'))[1])::BIGINT;
  END IF;

  IF v_bucket IS NULL THEN
    RETURN NULL;
  END IF;

  v_now_bucket := floor(extract(epoch FROM NOW()) / 60)::BIGINT;
  IF v_bucket < v_now_bucket - 15 OR v_bucket > v_now_bucket + 1 THEN
    RETURN NULL;
  END IF;

  v_expected := encode(
    extensions.digest(
      v_pass.id::TEXT || ':' || v_pass.reference || ':' || v_pass.event_id::TEXT || ':' || v_bucket::TEXT,
      'sha256'
    ),
    'hex'
  );

  IF v_parsed.signature IS NULL OR lower(v_parsed.signature) IS DISTINCT FROM lower(v_expected) THEN
    RETURN NULL;
  END IF;

  RETURN v_pass;
END;
$$;

CREATE OR REPLACE FUNCTION public.live_entry_qr_public(p_token TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_ticket public.tickets%ROWTYPE;
  v_inv public.invitations%ROWTYPE;
  v_pass public.universal_passes%ROWTYPE;
  v_bucket BIGINT;
  v_sig TEXT;
  v_token TEXT := NULLIF(btrim(coalesce(p_token, '')), '');
BEGIN
  IF v_token IS NULL OR length(v_token) < 8 THEN
    RAISE EXCEPTION 'access_not_found';
  END IF;

  SELECT * INTO v_ticket FROM public.tickets WHERE access_token = v_token LIMIT 1;
  IF FOUND THEN
    IF v_ticket.status = 'cancelled' OR v_ticket.scanned_at IS NOT NULL THEN
      RAISE EXCEPTION 'access_closed';
    END IF;
    PERFORM public.sync_universal_pass_from_ticket(v_ticket.id);
    SELECT * INTO v_pass
    FROM public.universal_passes
    WHERE source_kind = 'ticket' AND source_id = v_ticket.id
    LIMIT 1;
  ELSE
    SELECT * INTO v_inv FROM public.invitations WHERE token = v_token LIMIT 1;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'access_not_found';
    END IF;
    IF v_inv.status IN ('cancelled', 'expired', 'scanned') THEN
      RAISE EXCEPTION 'access_closed';
    END IF;
    PERFORM public.sync_universal_pass_from_invitation(v_inv.id);
    SELECT * INTO v_pass
    FROM public.universal_passes
    WHERE source_kind = 'invitation' AND source_id = v_inv.id
    LIMIT 1;
  END IF;

  IF NOT FOUND OR v_pass.status IN ('CANCELLED', 'BLOCKED', 'REFUNDED', 'EXPIRED', 'CHECKED_IN') THEN
    RAISE EXCEPTION 'access_closed';
  END IF;

  v_bucket := floor(extract(epoch FROM NOW()) / 60)::BIGINT;
  v_sig := encode(
    extensions.digest(
      v_pass.id::TEXT || ':' || v_pass.reference || ':' || v_pass.event_id::TEXT || ':' || v_bucket::TEXT,
      'sha256'
    ),
    'hex'
  );

  RETURN 'invora://pass/' || v_pass.reference || '?s=' || v_sig || '&t=' || v_bucket::TEXT;
END;
$$;

REVOKE ALL ON FUNCTION public.request_access_cancellation(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.list_event_cancellation_requests(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.decide_access_cancellation(UUID, BOOLEAN) FROM PUBLIC;
CREATE OR REPLACE VIEW public.wallet_access_unified AS
SELECT
  i.id AS access_id,
  i.event_id,
  e.title AS event_title,
  e.starts_at AS event_starts_at,
  e.location AS event_location,
  trim(COALESCE(i.guest_first_name, '') || ' ' || COALESCE(i.guest_last_name, '')) AS holder_name,
  i.guest_phone AS phone,
  i.guest_email AS email,
  i.access_type_code AS access_type,
  i.qr_payload AS qr_code,
  i.unique_code AS access_code,
  CASE
    WHEN i.status = 'scanned' THEN 'used'::public.invora_access_status
    ELSE i.status::text::public.invora_access_status
  END AS status,
  i.claimed,
  i.claimed_at,
  i.claimed_by,
  i.user_id,
  i.created_at,
  'inviter'::public.invora_access_universe AS universe,
  'invitation'::TEXT AS pass_kind,
  i.token AS public_token
FROM public.invitations i
JOIN public.events e ON e.id = i.event_id
UNION ALL
SELECT
  t.id,
  t.event_id,
  e.title,
  e.starts_at,
  e.location,
  trim(COALESCE(t.buyer_first_name, '') || ' ' || COALESCE(t.buyer_last_name, '')),
  t.buyer_phone,
  t.buyer_email,
  tt.name,
  t.qr_payload,
  t.unique_code,
  CASE
    WHEN t.status = 'cancelled' THEN 'cancelled'::public.invora_access_status
    WHEN t.scanned_at IS NOT NULL THEN 'used'::public.invora_access_status
    WHEN t.payment_status = 'refunded' THEN 'refunded'::public.invora_access_status
    WHEN t.payment_status = 'failed' THEN 'cancelled'::public.invora_access_status
    WHEN t.payment_status <> 'paid' THEN 'created'::public.invora_access_status
    WHEN tt.valid_until IS NOT NULL AND tt.valid_until < NOW() THEN 'expired'::public.invora_access_status
    WHEN t.claimed THEN 'claimed'::public.invora_access_status
    ELSE 'distributed'::public.invora_access_status
  END,
  t.claimed,
  t.claimed_at,
  t.claimed_by,
  t.user_id,
  COALESCE(t.purchased_at, t.created_at),
  'vendre'::public.invora_access_universe,
  'ticket'::TEXT,
  t.access_token
FROM public.tickets t
JOIN public.ticket_types tt ON tt.id = t.ticket_type_id
JOIN public.events e ON e.id = t.event_id;

REVOKE ALL ON FUNCTION public.live_entry_qr(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.live_entry_qr_public(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.claim_ticket_paytech_session(UUID) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.request_access_cancellation(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_event_cancellation_requests(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.decide_access_cancellation(UUID, BOOLEAN) TO authenticated;
GRANT EXECUTE ON FUNCTION public.live_entry_qr(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.live_entry_qr_public(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_ticket_paytech_session(UUID) TO service_role;
GRANT EXECUTE ON FUNCTION public.initiate_vendre_basket_checkout(UUID, JSONB, TEXT, TEXT, TEXT, TEXT, TEXT) TO authenticated, service_role;
