-- Vague 1+2 : rate limit checkout + mise à jour session PSP

CREATE TABLE IF NOT EXISTS public.checkout_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES public.events (id) ON DELETE SET NULL,
  phone_norm TEXT,
  device_id TEXT,
  attempt_created BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_checkout_attempts_device
  ON public.checkout_attempts (device_id, created_at DESC)
  WHERE device_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_checkout_attempts_phone_event
  ON public.checkout_attempts (event_id, phone_norm, created_at DESC)
  WHERE phone_norm IS NOT NULL;

ALTER TABLE public.checkout_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "checkout_attempts_deny" ON public.checkout_attempts
  FOR ALL USING (FALSE);

CREATE OR REPLACE FUNCTION public.check_checkout_rate_limit(
  p_event_id UUID,
  p_phone_norm TEXT DEFAULT NULL,
  p_device_id TEXT DEFAULT NULL,
  p_max_per_device INTEGER DEFAULT 10,
  p_max_per_phone_event INTEGER DEFAULT 5
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_device_count INTEGER := 0;
  v_phone_count INTEGER := 0;
BEGIN
  IF p_device_id IS NOT NULL AND length(trim(p_device_id)) > 0 THEN
    SELECT COUNT(*) INTO v_device_count
    FROM public.checkout_attempts
    WHERE device_id = p_device_id
      AND created_at > NOW() - INTERVAL '1 hour';
    IF v_device_count >= p_max_per_device THEN
      RETURN FALSE;
    END IF;
  END IF;

  IF p_event_id IS NOT NULL AND p_phone_norm IS NOT NULL AND length(p_phone_norm) >= 8 THEN
    SELECT COUNT(*) INTO v_phone_count
    FROM public.checkout_attempts
    WHERE event_id = p_event_id
      AND phone_norm = p_phone_norm
      AND created_at > NOW() - INTERVAL '1 hour';
    IF v_phone_count >= p_max_per_phone_event THEN
      RETURN FALSE;
    END IF;
  END IF;

  RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION public.log_checkout_attempt(
  p_event_id UUID,
  p_phone_norm TEXT DEFAULT NULL,
  p_device_id TEXT DEFAULT NULL,
  p_attempt_created BOOLEAN DEFAULT FALSE
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO public.checkout_attempts (event_id, phone_norm, device_id, attempt_created)
  VALUES (p_event_id, p_phone_norm, p_device_id, p_attempt_created)
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_payment_attempt_checkout(
  p_payment_attempt_id UUID,
  p_checkout_url TEXT,
  p_provider_ref TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_attempt public.payment_attempts%ROWTYPE;
BEGIN
  SELECT * INTO v_attempt FROM public.payment_attempts
  WHERE id = p_payment_attempt_id FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'payment_attempt_not_found';
  END IF;

  IF v_attempt.payment_status <> 'pending' THEN
    RAISE EXCEPTION 'payment_attempt_not_pending';
  END IF;

  UPDATE public.payment_attempts
  SET checkout_url = p_checkout_url,
      provider_ref = COALESCE(p_provider_ref, provider_ref),
      updated_at = NOW()
  WHERE id = p_payment_attempt_id;

  RETURN jsonb_build_object(
    'paymentAttemptId', p_payment_attempt_id,
    'checkoutUrl', p_checkout_url,
    'providerRef', p_provider_ref
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.initiate_vendre_checkout(
  p_event_id UUID,
  p_ticket_type_id UUID,
  p_quantity INTEGER,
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
  IF p_quantity IS NULL OR p_quantity < 1 OR p_quantity > 20 THEN
    RAISE EXCEPTION 'invalid_quantity';
  END IF;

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

  v_tx_id := public.create_ticket_checkout(
    p_event_id, p_ticket_type_id, p_quantity,
    p_buyer_name, p_buyer_phone, p_buyer_email
  );

  SELECT * INTO v_tx FROM public.transactions WHERE id = v_tx_id;
  v_total := v_tx.amount_cents;

  v_idem := 'vendre:' || v_tx_id::TEXT || ':' || encode(gen_random_bytes(4), 'hex');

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

  PERFORM public.log_checkout_attempt(p_event_id, v_norm, p_device_id, TRUE);

  PERFORM public.log_payment_audit(
    'checkout_initiated', v_tx_id, v_attempt_id, p_provider_id,
    NULL, NULL, v_total, 'pending'::public.payment_status
  );

  RETURN jsonb_build_object(
    'transactionId', v_tx_id,
    'paymentAttemptId', v_attempt_id,
    'amountFcfa', v_total,
    'currency', 'XOF',
    'checkoutUrl', format('/checkout/%s', v_attempt_id)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.update_payment_attempt_checkout(UUID, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_payment_attempt_checkout(UUID, TEXT, TEXT) TO service_role;

GRANT EXECUTE ON FUNCTION public.check_checkout_rate_limit(UUID, TEXT, TEXT, INTEGER, INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.log_checkout_attempt(UUID, TEXT, TEXT, BOOLEAN) TO anon, authenticated;
