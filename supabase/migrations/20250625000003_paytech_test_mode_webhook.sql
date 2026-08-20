-- PayTech mode test : montant IPN aléatoire (100–150 F) ≠ prix pack → crédits quand même si autorisé.
-- Admin : réconciliation manuelle des paiements test bloqués par amount_mismatch.

DROP FUNCTION IF EXISTS public.process_paytech_credit_webhook(TEXT, TEXT, TEXT, TEXT, INTEGER, JSONB);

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
    provider_id,
    provider_event_id,
    event_type,
    payload,
    processing_status
  ) VALUES (
    'paytech',
    p_provider_event_id,
    p_event_type,
    COALESCE(p_payload, '{}'::JSONB),
    'processing'
  )
  ON CONFLICT (provider_id, provider_event_id) DO NOTHING
  RETURNING id INTO v_webhook_id;

  IF v_webhook_id IS NULL THEN
    RETURN jsonb_build_object('duplicate', TRUE, 'status', 'ignored');
  END IF;

  SELECT * INTO v_tx
  FROM public.payment_transactions
  WHERE ref_command = p_ref_command
  FOR UPDATE;

  IF NOT FOUND THEN
    UPDATE public.payment_webhooks
    SET processing_status = 'failed', last_error = 'payment_transaction_not_found', processed_at = NOW()
    WHERE provider_id = 'paytech' AND provider_event_id = p_provider_event_id;

    RAISE EXCEPTION 'payment_transaction_not_found';
  END IF;

  UPDATE public.payment_webhooks
  SET payment_transaction_id = v_tx.id
  WHERE id = v_webhook_id;

  IF p_event_type = 'sale_canceled' THEN
    UPDATE public.payment_transactions
    SET status = 'cancelled', failed_at = NOW(), updated_at = NOW(),
        provider_token = COALESCE(p_provider_token, provider_token),
        metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object('payment_method', v_payment_method)
    WHERE id = v_tx.id AND status IN ('pending', 'processing');

    UPDATE public.payment_webhooks
    SET processing_status = 'processed', processed_at = NOW()
    WHERE id = v_webhook_id;

    RETURN jsonb_build_object('status', 'cancelled', 'paymentTransactionId', v_tx.id);
  END IF;

  IF p_event_type IN ('sale_failed', 'payment_failed') THEN
    UPDATE public.payment_transactions
    SET status = 'failed', failed_at = NOW(), updated_at = NOW(),
        provider_token = COALESCE(p_provider_token, provider_token),
        metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object('payment_method', v_payment_method)
    WHERE id = v_tx.id AND status IN ('pending', 'processing');

    UPDATE public.payment_webhooks
    SET processing_status = 'processed', processed_at = NOW()
    WHERE id = v_webhook_id;

    RETURN jsonb_build_object('status', 'failed', 'paymentTransactionId', v_tx.id);
  END IF;

  IF p_event_type <> 'sale_complete' THEN
    UPDATE public.payment_webhooks
    SET processing_status = 'ignored', processed_at = NOW()
    WHERE id = v_webhook_id;

    RETURN jsonb_build_object('status', 'ignored', 'eventType', p_event_type);
  END IF;

  IF v_tx.status = 'completed' THEN
    UPDATE public.payment_webhooks
    SET processing_status = 'processed', processed_at = NOW()
    WHERE id = v_webhook_id;

    RETURN jsonb_build_object('status', 'already_completed', 'paymentTransactionId', v_tx.id);
  END IF;

  v_amount_ok := p_amount_fcfa IS NULL OR p_amount_fcfa = v_tx.amount_fcfa;

  IF NOT v_amount_ok AND p_allow_test_amount THEN
    IF p_amount_fcfa IS NOT NULL
       AND p_amount_fcfa BETWEEN 100 AND 150
       AND v_tx.amount_fcfa > 150 THEN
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
  SET
    status = 'completed',
    paid_at = NOW(),
    provider_token = COALESCE(p_provider_token, provider_token),
    updated_at = NOW(),
    metadata = COALESCE(metadata, '{}'::jsonb)
      || jsonb_build_object('payment_method', v_payment_method)
      || v_test_meta
  WHERE id = v_tx.id;

  INSERT INTO public.credit_wallets (user_id, balance)
  VALUES (v_tx.user_id, v_tx.credits)
  ON CONFLICT (user_id) DO UPDATE
  SET balance = public.credit_wallets.balance + EXCLUDED.balance,
      updated_at = NOW()
  RETURNING * INTO v_wallet;

  v_new_balance := v_wallet.balance;

  INSERT INTO public.credit_transactions (
    user_id,
    tx_type,
    credits,
    balance_after,
    reference_type,
    reference_id,
    metadata
  ) VALUES (
    v_tx.user_id,
    'purchase',
    v_tx.credits,
    v_new_balance,
    'payment_transaction',
    v_tx.id,
    jsonb_build_object(
      'ref_command', v_tx.ref_command,
      'provider', 'paytech',
      'payment_method', v_payment_method
    ) || v_test_meta
  )
  RETURNING id INTO v_credit_tx_id;

  UPDATE public.payment_webhooks
  SET processing_status = 'processed', processed_at = NOW()
  WHERE id = v_webhook_id;

  RETURN jsonb_build_object(
    'status', 'completed',
    'paymentTransactionId', v_tx.id,
    'creditsAdded', v_tx.credits,
    'balance', v_new_balance,
    'creditTransactionId', v_credit_tx_id,
    'testMode', (v_test_meta <> '{}'::jsonb)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.process_paytech_credit_webhook(TEXT, TEXT, TEXT, TEXT, INTEGER, JSONB, BOOLEAN) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.admin_reconcile_paytech_test_payment(p_ref_command TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tx public.payment_transactions%ROWTYPE;
  v_wallet public.credit_wallets%ROWTYPE;
  v_new_balance INTEGER;
  v_credit_tx_id UUID;
BEGIN
  PERFORM public.assert_permission('admin.global');

  IF p_ref_command IS NULL OR trim(p_ref_command) = '' THEN
    RAISE EXCEPTION 'ref_command_required';
  END IF;

  SELECT * INTO v_tx
  FROM public.payment_transactions
  WHERE ref_command = trim(p_ref_command)
    AND provider_id = 'paytech'
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'payment_transaction_not_found';
  END IF;

  IF v_tx.status = 'completed' THEN
    RETURN jsonb_build_object('status', 'already_completed', 'paymentTransactionId', v_tx.id);
  END IF;

  IF v_tx.status NOT IN ('pending', 'processing') THEN
    RAISE EXCEPTION 'invalid_payment_status';
  END IF;

  UPDATE public.payment_transactions
  SET
    status = 'completed',
    paid_at = COALESCE(paid_at, NOW()),
    updated_at = NOW(),
    metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object(
      'paytech_test_mode', TRUE,
      'paytech_manual_reconcile', TRUE
    )
  WHERE id = v_tx.id;

  INSERT INTO public.credit_wallets (user_id, balance)
  VALUES (v_tx.user_id, v_tx.credits)
  ON CONFLICT (user_id) DO UPDATE
  SET balance = public.credit_wallets.balance + EXCLUDED.balance,
      updated_at = NOW()
  RETURNING * INTO v_wallet;

  v_new_balance := v_wallet.balance;

  INSERT INTO public.credit_transactions (
    user_id,
    tx_type,
    credits,
    balance_after,
    reference_type,
    reference_id,
    metadata
  ) VALUES (
    v_tx.user_id,
    'purchase',
    v_tx.credits,
    v_new_balance,
    'payment_transaction',
    v_tx.id,
    jsonb_build_object(
      'ref_command', v_tx.ref_command,
      'provider', 'paytech',
      'paytech_test_mode', TRUE,
      'paytech_manual_reconcile', TRUE
    )
  )
  RETURNING id INTO v_credit_tx_id;

  RETURN jsonb_build_object(
    'status', 'completed',
    'paymentTransactionId', v_tx.id,
    'creditsAdded', v_tx.credits,
    'balance', v_new_balance,
    'creditTransactionId', v_credit_tx_id
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_reconcile_paytech_test_payment(TEXT) TO authenticated;
