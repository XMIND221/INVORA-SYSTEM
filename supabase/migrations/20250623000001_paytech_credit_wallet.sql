-- INVORA V1 — Achat de crédits via PayTech (wallet organisateur INVITER)

INSERT INTO public.payment_providers (id, display_name, provider_type, phase, config)
VALUES (
  'paytech',
  'PayTech',
  'aggregator',
  1,
  '{"adapter":"paytech","purpose":"credit_purchase"}'::JSONB
)
ON CONFLICT (id) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  is_active = TRUE,
  config = EXCLUDED.config;

CREATE TYPE public.credit_transaction_type AS ENUM (
  'purchase',
  'consumption',
  'adjustment',
  'refund'
);

CREATE TYPE public.credit_payment_status AS ENUM (
  'pending',
  'processing',
  'completed',
  'failed',
  'cancelled',
  'expired'
);

CREATE TYPE public.credit_webhook_status AS ENUM (
  'received',
  'processing',
  'processed',
  'failed',
  'ignored'
);

CREATE TABLE IF NOT EXISTS public.credit_packs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  credits INTEGER NOT NULL CHECK (credits > 0),
  price_fcfa INTEGER NOT NULL CHECK (price_fcfa > 0),
  label TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (credits)
);

CREATE TABLE IF NOT EXISTS public.credit_wallets (
  user_id UUID PRIMARY KEY REFERENCES public.profiles (id) ON DELETE CASCADE,
  balance INTEGER NOT NULL DEFAULT 0 CHECK (balance >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.credit_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  tx_type public.credit_transaction_type NOT NULL,
  credits INTEGER NOT NULL CHECK (credits <> 0),
  balance_after INTEGER NOT NULL CHECK (balance_after >= 0),
  reference_type TEXT,
  reference_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_credit_transactions_user_created
  ON public.credit_transactions (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.payment_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  provider_id TEXT NOT NULL REFERENCES public.payment_providers (id),
  credit_pack_id UUID REFERENCES public.credit_packs (id) ON DELETE SET NULL,
  credits INTEGER NOT NULL CHECK (credits > 0),
  amount_fcfa INTEGER NOT NULL CHECK (amount_fcfa > 0),
  currency TEXT NOT NULL DEFAULT 'XOF',
  ref_command TEXT NOT NULL UNIQUE,
  provider_token TEXT,
  status public.credit_payment_status NOT NULL DEFAULT 'pending',
  checkout_url TEXT,
  paid_at TIMESTAMPTZ,
  failed_at TIMESTAMPTZ,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payment_transactions_user_created
  ON public.payment_transactions (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_payment_transactions_status
  ON public.payment_transactions (status, created_at DESC);

CREATE TABLE IF NOT EXISTS public.payment_webhooks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id TEXT NOT NULL,
  provider_event_id TEXT NOT NULL,
  payment_transaction_id UUID REFERENCES public.payment_transactions (id) ON DELETE SET NULL,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::JSONB,
  processing_status public.credit_webhook_status NOT NULL DEFAULT 'received',
  last_error TEXT,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (provider_id, provider_event_id)
);

CREATE INDEX IF NOT EXISTS idx_payment_webhooks_tx
  ON public.payment_webhooks (payment_transaction_id);

-- Offres V1 (modifiables en base)
INSERT INTO public.credit_packs (credits, price_fcfa, label, description, sort_order)
VALUES
  (15, 18750, '15 crédits', 'Pack découverte', 10),
  (30, 30000, '30 crédits', 'Pack essentiel', 20),
  (100, 85000, '100 crédits', 'Pack événement', 30),
  (150, 127500, '150 crédits', 'Pack premium', 40),
  (300, 240000, '300 crédits', 'Pack pro', 50),
  (500, 375000, '500 crédits', 'Pack volume', 60)
ON CONFLICT (credits) DO UPDATE SET
  price_fcfa = EXCLUDED.price_fcfa,
  label = EXCLUDED.label,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  is_active = TRUE,
  updated_at = NOW();

ALTER TABLE public.credit_packs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_webhooks ENABLE ROW LEVEL SECURITY;

CREATE POLICY credit_packs_read ON public.credit_packs
  FOR SELECT TO authenticated, anon
  USING (is_active = TRUE);

CREATE POLICY credit_wallets_own ON public.credit_wallets
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY credit_transactions_own ON public.credit_transactions
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY payment_transactions_own ON public.payment_transactions
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- Webhooks : service role uniquement (pas de policy client)

CREATE OR REPLACE FUNCTION public._credit_used_for_user(p_user_id UUID)
RETURNS INTEGER
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(SUM(em.invitations_sent), 0)::INTEGER
  FROM public.events e
  JOIN public.event_metrics em ON em.event_id = e.id
  WHERE e.organizer_id = p_user_id
    AND e.universe = 'inviter';
$$;

CREATE OR REPLACE FUNCTION public.list_credit_packs()
RETURNS TABLE (
  id UUID,
  credits INTEGER,
  price_fcfa INTEGER,
  label TEXT,
  description TEXT,
  sort_order INTEGER
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT cp.id, cp.credits, cp.price_fcfa, cp.label, cp.description, cp.sort_order
  FROM public.credit_packs cp
  WHERE cp.is_active = TRUE
  ORDER BY cp.sort_order ASC, cp.credits ASC;
$$;

CREATE OR REPLACE FUNCTION public.get_credit_wallet_summary()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_balance INTEGER := 0;
  v_used INTEGER := 0;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  SELECT COALESCE(cw.balance, 0) INTO v_balance
  FROM public.credit_wallets cw
  WHERE cw.user_id = v_user_id;

  v_used := public._credit_used_for_user(v_user_id);

  RETURN jsonb_build_object(
    'purchased', v_balance,
    'used', v_used,
    'remaining', GREATEST(v_balance - v_used, 0)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.list_credit_transactions(p_limit INTEGER DEFAULT 20)
RETURNS SETOF public.credit_transactions
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT ct.*
  FROM public.credit_transactions ct
  WHERE ct.user_id = auth.uid()
  ORDER BY ct.created_at DESC
  LIMIT GREATEST(1, LEAST(COALESCE(p_limit, 20), 100));
$$;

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
  pack_label TEXT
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
    cp.label AS pack_label
  FROM public.payment_transactions pt
  LEFT JOIN public.credit_packs cp ON cp.id = pt.credit_pack_id
  WHERE pt.user_id = auth.uid()
  ORDER BY pt.created_at DESC
  LIMIT GREATEST(1, LEAST(COALESCE(p_limit, 20), 100));
$$;

CREATE OR REPLACE FUNCTION public.create_credit_purchase(p_pack_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_pack public.credit_packs%ROWTYPE;
  v_tx_id UUID;
  v_ref TEXT;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  SELECT * INTO v_pack
  FROM public.credit_packs
  WHERE id = p_pack_id AND is_active = TRUE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'credit_pack_not_found';
  END IF;

  v_ref := 'INVORA-CR-' || replace(gen_random_uuid()::TEXT, '-', '');

  INSERT INTO public.payment_transactions (
    user_id,
    provider_id,
    credit_pack_id,
    credits,
    amount_fcfa,
    currency,
    ref_command,
    status,
    metadata
  ) VALUES (
    v_user_id,
    'paytech',
    v_pack.id,
    v_pack.credits,
    v_pack.price_fcfa,
    'XOF',
    v_ref,
    'pending',
    jsonb_build_object('pack_label', v_pack.label)
  )
  RETURNING id INTO v_tx_id;

  RETURN jsonb_build_object(
    'paymentTransactionId', v_tx_id,
    'refCommand', v_ref,
    'credits', v_pack.credits,
    'amountFcfa', v_pack.price_fcfa,
    'currency', 'XOF',
    'packLabel', v_pack.label
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.update_credit_payment_checkout(
  p_payment_transaction_id UUID,
  p_checkout_url TEXT,
  p_provider_token TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.payment_transactions
  SET
    checkout_url = p_checkout_url,
    provider_token = COALESCE(p_provider_token, provider_token),
    status = CASE WHEN status = 'pending' THEN 'processing'::public.credit_payment_status ELSE status END,
    updated_at = NOW()
  WHERE id = p_payment_transaction_id
    AND status IN ('pending', 'processing');
END;
$$;

CREATE OR REPLACE FUNCTION public.get_credit_purchase_status(p_payment_transaction_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_row public.payment_transactions%ROWTYPE;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  SELECT * INTO v_row
  FROM public.payment_transactions
  WHERE id = p_payment_transaction_id AND user_id = v_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'payment_transaction_not_found';
  END IF;

  RETURN jsonb_build_object(
    'id', v_row.id,
    'status', v_row.status,
    'credits', v_row.credits,
    'amountFcfa', v_row.amount_fcfa,
    'checkoutUrl', v_row.checkout_url,
    'paidAt', v_row.paid_at,
    'refCommand', v_row.ref_command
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
BEGIN
  IF p_provider_event_id IS NULL OR trim(p_provider_event_id) = '' THEN
    RAISE EXCEPTION 'provider_event_id_required';
  END IF;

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
        provider_token = COALESCE(p_provider_token, provider_token)
    WHERE id = v_tx.id AND status IN ('pending', 'processing');

    UPDATE public.payment_webhooks
    SET processing_status = 'processed', processed_at = NOW()
    WHERE id = v_webhook_id;

    RETURN jsonb_build_object('status', 'cancelled', 'paymentTransactionId', v_tx.id);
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
    updated_at = NOW()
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
    jsonb_build_object('ref_command', v_tx.ref_command, 'provider', 'paytech')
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

REVOKE ALL ON FUNCTION public.process_paytech_credit_webhook FROM PUBLIC;
REVOKE ALL ON FUNCTION public.update_credit_payment_checkout FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.list_credit_packs() TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.get_credit_wallet_summary() TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_credit_transactions(INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_credit_purchase_history(INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_credit_purchase(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_credit_purchase_status(UUID) TO authenticated;
