-- Admin dashboard PayTech crédits + historique enrichi (moyen de paiement)

DROP FUNCTION IF EXISTS public.list_credit_purchase_history(INTEGER);

CREATE OR REPLACE FUNCTION public.list_credit_purchase_history(p_limit INTEGER DEFAULT 20)
RETURNS TABLE (
  id UUID,
  credits INTEGER,
  amount_fcfa INTEGER,
  currency TEXT,
  status public.credit_payment_status,
  provider_id TEXT,
  ref_command TEXT,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ,
  pack_label TEXT,
  payment_method TEXT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    pt.id,
    pt.credits,
    pt.amount_fcfa,
    pt.currency,
    pt.status,
    pt.provider_id,
    pt.ref_command,
    pt.paid_at,
    pt.created_at,
    cp.label AS pack_label,
    COALESCE(
      NULLIF(trim(pt.metadata->>'payment_method'), ''),
      CASE WHEN pt.provider_id = 'paytech' THEN 'PayTech' ELSE pt.provider_id END
    ) AS payment_method
  FROM public.payment_transactions pt
  LEFT JOIN public.credit_packs cp ON cp.id = pt.credit_pack_id
  WHERE pt.user_id = auth.uid()
  ORDER BY pt.created_at DESC
  LIMIT GREATEST(1, LEAST(COALESCE(p_limit, 20), 100));
$$;

GRANT EXECUTE ON FUNCTION public.list_credit_purchase_history(INTEGER) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_paytech_credit_admin_dashboard()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_today_start TIMESTAMPTZ := date_trunc('day', NOW() AT TIME ZONE 'Africa/Dakar') AT TIME ZONE 'Africa/Dakar';
  v_month_start TIMESTAMPTZ := date_trunc('month', NOW() AT TIME ZONE 'Africa/Dakar') AT TIME ZONE 'Africa/Dakar';
BEGIN
  PERFORM public.assert_permission('admin.global');

  RETURN (
    SELECT jsonb_build_object(
      'paymentsToday', COALESCE(SUM(CASE WHEN pt.status = 'completed' AND pt.paid_at >= v_today_start THEN 1 ELSE 0 END), 0),
      'paymentsMonth', COALESCE(SUM(CASE WHEN pt.status = 'completed' AND pt.paid_at >= v_month_start THEN 1 ELSE 0 END), 0),
      'revenueTodayFcfa', COALESCE(SUM(CASE WHEN pt.status = 'completed' AND pt.paid_at >= v_today_start THEN pt.amount_fcfa ELSE 0 END), 0),
      'revenueMonthFcfa', COALESCE(SUM(CASE WHEN pt.status = 'completed' AND pt.paid_at >= v_month_start THEN pt.amount_fcfa ELSE 0 END), 0),
      'successfulMonth', COALESCE(SUM(CASE WHEN pt.status = 'completed' AND pt.created_at >= v_month_start THEN 1 ELSE 0 END), 0),
      'failedMonth', COALESCE(SUM(CASE WHEN pt.status IN ('failed', 'cancelled', 'expired') AND pt.created_at >= v_month_start THEN 1 ELSE 0 END), 0),
      'creditsSoldToday', COALESCE(SUM(CASE WHEN pt.status = 'completed' AND pt.paid_at >= v_today_start THEN pt.credits ELSE 0 END), 0),
      'creditsSoldMonth', COALESCE(SUM(CASE WHEN pt.status = 'completed' AND pt.paid_at >= v_month_start THEN pt.credits ELSE 0 END), 0),
      'currency', 'XOF'
    )
    FROM public.payment_transactions pt
    WHERE pt.provider_id = 'paytech'
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.process_paytech_credit_webhook(
  p_provider_event_id TEXT,
  p_event_type TEXT,
  p_ref_command TEXT,
  p_provider_token TEXT,
  p_amount_fcfa INTEGER,
  p_payload JSONB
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

  IF p_amount_fcfa IS NOT NULL AND p_amount_fcfa <> v_tx.amount_fcfa THEN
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
    metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object('payment_method', v_payment_method)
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
    jsonb_build_object('ref_command', v_tx.ref_command, 'provider', 'paytech', 'payment_method', v_payment_method)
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
    'creditTransactionId', v_credit_tx_id
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_paytech_credit_admin_dashboard() TO authenticated;
