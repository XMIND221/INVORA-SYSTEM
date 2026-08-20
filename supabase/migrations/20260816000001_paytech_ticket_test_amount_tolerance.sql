-- PayTech mode test (billets/pass) : même tolérance que process_paytech_credit_webhook
-- (20250625000003) — IPN aléatoire 100–150 F acceptée UNIQUEMENT si
-- p_allow_test_amount=TRUE (posé par payments-paytech-ticket-webhook quand
-- PAYTECH_ENV=test). Production : défaut FALSE → égalité stricte inchangée.

DROP FUNCTION IF EXISTS public.confirm_payment_attempt(UUID, TEXT, TEXT, INTEGER, TEXT);
DROP FUNCTION IF EXISTS public.process_payment_webhook(TEXT, TEXT, TEXT, UUID, INTEGER, TEXT, JSONB);

CREATE OR REPLACE FUNCTION public.confirm_payment_attempt(
  p_payment_attempt_id UUID,
  p_provider_ref TEXT,
  p_provider_event_id TEXT,
  p_amount_fcfa INTEGER,
  p_provider_id TEXT DEFAULT NULL,
  p_allow_test_amount BOOLEAN DEFAULT FALSE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_attempt public.payment_attempts%ROWTYPE;
  v_payment_id UUID;
  v_settlement_id UUID;
  v_amount_ok BOOLEAN;
  v_test_meta JSONB := '{}'::JSONB;
BEGIN
  SELECT * INTO v_attempt FROM public.payment_attempts
  WHERE id = p_payment_attempt_id FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'payment_attempt_not_found'; END IF;

  IF v_attempt.payment_status = 'paid' THEN
    RETURN jsonb_build_object(
      'status', 'paid',
      'paymentAttemptId', v_attempt.id,
      'idempotent', TRUE
    );
  END IF;

  IF v_attempt.expires_at IS NOT NULL AND v_attempt.expires_at < NOW() THEN
    UPDATE public.payment_attempts SET payment_status = 'expired', updated_at = NOW()
    WHERE id = p_payment_attempt_id;
    RAISE EXCEPTION 'payment_expired';
  END IF;

  -- Parité crédits (20250625000003) : exact match, ou fenêtre test 100–150 F
  -- uniquement si p_allow_test_amount ET montant attendu > 150.
  v_amount_ok := p_amount_fcfa = v_attempt.amount_fcfa;

  IF NOT v_amount_ok AND p_allow_test_amount THEN
    IF p_amount_fcfa IS NOT NULL
       AND p_amount_fcfa BETWEEN 100 AND 150
       AND v_attempt.amount_fcfa > 150 THEN
      v_amount_ok := TRUE;
      v_test_meta := jsonb_build_object(
        'paytech_test_mode', TRUE,
        'paytech_charged_fcfa', p_amount_fcfa,
        'paytech_expected_fcfa', v_attempt.amount_fcfa
      );
    END IF;
  END IF;

  IF NOT v_amount_ok THEN
    PERFORM public.log_payment_audit(
      'amount_mismatch', v_attempt.transaction_id, v_attempt.id,
      COALESCE(p_provider_id, v_attempt.provider_id), p_provider_event_id,
      v_attempt.user_id, p_amount_fcfa, 'failed'::public.payment_status,
      NULL, jsonb_build_object(
        'expected', v_attempt.amount_fcfa,
        'received', p_amount_fcfa,
        'allowTestAmount', p_allow_test_amount
      )
    );
    RAISE EXCEPTION 'amount_mismatch';
  END IF;

  UPDATE public.payment_attempts
  SET payment_status = 'paid',
      provider_ref = p_provider_ref,
      paid_at = NOW(),
      updated_at = NOW(),
      metadata = COALESCE(metadata, '{}'::JSONB) || v_test_meta
  WHERE id = p_payment_attempt_id;

  UPDATE public.transactions
  SET payment_status = 'paid', status = 'completed', provider = COALESCE(p_provider_id, v_attempt.provider_id),
      provider_ref = p_provider_ref, gross_fcfa = v_attempt.amount_fcfa,
      universe = CASE
        WHEN v_attempt.universe IN ('inviter', 'vendre') THEN v_attempt.universe::TEXT::public.finance_universe
        ELSE 'vendre'::public.finance_universe
      END,
      commission_fcfa = CASE
        WHEN v_attempt.universe = 'inviter' THEN v_attempt.amount_fcfa
        ELSE commission_fcfa
      END,
      organizer_net_fcfa = CASE
        WHEN v_attempt.universe = 'inviter' THEN 0
        ELSE organizer_net_fcfa
      END
  WHERE id = v_attempt.transaction_id;

  INSERT INTO public.payments (
    transaction_id, payment_attempt_id, provider, provider_ref,
    amount_fcfa, payment_status, paid_at, universe, provider_event_id
  ) VALUES (
    v_attempt.transaction_id, v_attempt.id, COALESCE(p_provider_id, v_attempt.provider_id),
    p_provider_ref, v_attempt.amount_fcfa, 'paid', NOW(), v_attempt.universe, p_provider_event_id
  )
  RETURNING id INTO v_payment_id;

  IF v_attempt.universe = 'vendre' THEN
    PERFORM public.complete_ticket_payment(v_attempt.transaction_id);
  END IF;

  v_settlement_id := public.freeze_finance_settlement(v_attempt.transaction_id);

  PERFORM public.log_payment_audit(
    'payment_confirmed', v_attempt.transaction_id, v_attempt.id,
    COALESCE(p_provider_id, v_attempt.provider_id), p_provider_event_id,
    v_attempt.user_id, v_attempt.amount_fcfa, 'paid'::public.payment_status,
    NULL, v_test_meta
  );

  RETURN jsonb_build_object(
    'status', 'paid',
    'paymentId', v_payment_id,
    'paymentAttemptId', v_attempt.id,
    'transactionId', v_attempt.transaction_id,
    'settlementId', v_settlement_id,
    'universe', v_attempt.universe,
    'paytechTestMode', (v_test_meta ? 'paytech_test_mode')
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.process_payment_webhook(
  p_provider_id TEXT,
  p_provider_event_id TEXT,
  p_event_type TEXT,
  p_payment_attempt_id UUID,
  p_amount_fcfa INTEGER,
  p_provider_ref TEXT,
  p_payload JSONB DEFAULT '{}'::JSONB,
  p_allow_test_amount BOOLEAN DEFAULT FALSE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_webhook_id UUID;
  v_result JSONB;
BEGIN
  INSERT INTO public.webhook_events (
    provider_id, provider_event_id, event_type, payment_attempt_id, payload, processing_status
  ) VALUES (
    p_provider_id, p_provider_event_id, p_event_type, p_payment_attempt_id, p_payload, 'processing'
  )
  ON CONFLICT (provider_id, provider_event_id) DO UPDATE
  SET retry_count = webhook_events.retry_count + 1,
      processing_status = 'processing'
  RETURNING id INTO v_webhook_id;

  IF p_event_type IN ('payment.succeeded', 'charge.succeeded', 'checkout.completed') THEN
    v_result := public.confirm_payment_attempt(
      p_payment_attempt_id,
      p_provider_ref,
      p_provider_event_id,
      p_amount_fcfa,
      p_provider_id,
      p_allow_test_amount
    );
  ELSIF p_event_type IN ('payment.failed', 'charge.failed') THEN
    UPDATE public.payment_attempts
    SET payment_status = 'failed', failed_at = NOW(), updated_at = NOW()
    WHERE id = p_payment_attempt_id;
    UPDATE public.transactions SET payment_status = 'failed' WHERE id = (
      SELECT transaction_id FROM public.payment_attempts WHERE id = p_payment_attempt_id
    );
    v_result := jsonb_build_object('status', 'failed');
  ELSE
    UPDATE public.webhook_events SET processing_status = 'ignored', processed_at = NOW() WHERE id = v_webhook_id;
    RETURN jsonb_build_object('status', 'ignored');
  END IF;

  UPDATE public.webhook_events
  SET processing_status = 'processed', processed_at = NOW()
  WHERE id = v_webhook_id;

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.process_payment_webhook(TEXT, TEXT, TEXT, UUID, INTEGER, TEXT, JSONB, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.process_payment_webhook(TEXT, TEXT, TEXT, UUID, INTEGER, TEXT, JSONB, BOOLEAN) TO service_role;

REVOKE ALL ON FUNCTION public.confirm_payment_attempt(UUID, TEXT, TEXT, INTEGER, TEXT, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.confirm_payment_attempt(UUID, TEXT, TEXT, INTEGER, TEXT, BOOLEAN) TO service_role;

COMMENT ON FUNCTION public.confirm_payment_attempt(UUID, TEXT, TEXT, INTEGER, TEXT, BOOLEAN) IS
  'Confirme une payment_attempt. p_allow_test_amount=TRUE (PAYTECH_ENV=test uniquement côté edge) accepte IPN 100–150 F comme les crédits ; production laisse le défaut FALSE (égalité stricte).';

COMMENT ON FUNCTION public.process_payment_webhook(TEXT, TEXT, TEXT, UUID, INTEGER, TEXT, JSONB, BOOLEAN) IS
  'Webhook billets/pass idempotent. Transmet p_allow_test_amount à confirm_payment_attempt (défaut FALSE).';
