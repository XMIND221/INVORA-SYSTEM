-- Compte test : recharge crédits sans PayTech (parcours QA).
-- Gated : profiles.is_test_account OU e-mail allowlist / domaine @invora.test|dev.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_test_account BOOLEAN NOT NULL DEFAULT FALSE;

COMMENT ON COLUMN public.profiles.is_test_account IS
  'Compte QA : peut s’auto-créditer via claim_test_credits (jamais en prod pour un client réel).';

CREATE OR REPLACE FUNCTION public.is_invora_test_account(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((
    SELECT
      p.is_test_account
      OR lower(p.email) IN (
        'invoratest@1.com',
        'organisateur@invora.test',
        'test.orga@invora.dev',
        'doumomo96@gmail.com',
        'admin@invora.sn'
      )
      OR p.email ILIKE '%@invora.test'
      OR p.email ILIKE '%@invora.dev'
    FROM public.profiles p
    WHERE p.id = p_user_id
  ), FALSE);
$$;

REVOKE ALL ON FUNCTION public.is_invora_test_account(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_invora_test_account(UUID) TO authenticated, service_role;

UPDATE public.profiles
SET is_test_account = TRUE
WHERE is_test_account = FALSE
  AND (
    lower(email) IN (
      'invoratest@1.com',
      'organisateur@invora.test',
      'test.orga@invora.dev',
      'doumomo96@gmail.com',
      'admin@invora.sn'
    )
    OR email ILIKE '%@invora.test'
    OR email ILIKE '%@invora.dev'
  );

INSERT INTO public.credit_wallets (user_id, balance)
SELECT p.id, 0
FROM public.profiles p
WHERE public.is_invora_test_account(p.id)
ON CONFLICT (user_id) DO NOTHING;

WITH needy AS (
  SELECT cw.user_id
  FROM public.credit_wallets cw
  WHERE public.is_invora_test_account(cw.user_id)
    AND cw.balance < 150
),
upd AS (
  UPDATE public.credit_wallets cw
  SET balance = cw.balance + 500,
      updated_at = NOW()
  FROM needy n
  WHERE cw.user_id = n.user_id
  RETURNING cw.user_id, cw.balance
)
INSERT INTO public.credit_transactions (
  user_id, tx_type, credits, balance_after, reference_type, metadata
)
SELECT
  u.user_id,
  'adjustment',
  500,
  u.balance,
  'test_recharge',
  jsonb_build_object('reason', 'seed_test_account', 'source', 'migration')
FROM upd u;

CREATE OR REPLACE FUNCTION public.claim_test_credits(p_credits INTEGER DEFAULT 150)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_credits INTEGER := GREATEST(1, LEAST(COALESCE(p_credits, 150), 500));
  v_today INTEGER := 0;
  v_balance INTEGER := 0;
  v_new_balance INTEGER;
  v_tx_id UUID;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  IF NOT public.is_invora_test_account(v_uid) THEN
    RAISE EXCEPTION 'not_test_account';
  END IF;

  SELECT COALESCE(SUM(ct.credits), 0)::INTEGER
  INTO v_today
  FROM public.credit_transactions ct
  WHERE ct.user_id = v_uid
    AND ct.reference_type = 'test_recharge'
    AND ct.created_at >= date_trunc('day', NOW());

  IF v_today + v_credits > 2000 THEN
    RAISE EXCEPTION 'test_credit_daily_cap';
  END IF;

  INSERT INTO public.credit_wallets (user_id, balance)
  VALUES (v_uid, 0)
  ON CONFLICT (user_id) DO NOTHING;

  SELECT balance INTO v_balance
  FROM public.credit_wallets
  WHERE user_id = v_uid
  FOR UPDATE;

  v_new_balance := v_balance + v_credits;

  UPDATE public.credit_wallets
  SET balance = v_new_balance, updated_at = NOW()
  WHERE user_id = v_uid;

  INSERT INTO public.credit_transactions (
    user_id, tx_type, credits, balance_after, reference_type, metadata
  )
  VALUES (
    v_uid,
    'adjustment',
    v_credits,
    v_new_balance,
    'test_recharge',
    jsonb_build_object('reason', 'claim_test_credits', 'source', 'app')
  )
  RETURNING id INTO v_tx_id;

  RETURN jsonb_build_object(
    'ok', TRUE,
    'credits', v_credits,
    'balanceAfter', v_new_balance,
    'transactionId', v_tx_id
  );
END;
$$;

REVOKE ALL ON FUNCTION public.claim_test_credits(INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.claim_test_credits(INTEGER) TO authenticated;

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
  v_held INTEGER := 0;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  SELECT COALESCE(cw.balance, 0) INTO v_balance
  FROM public.credit_wallets cw
  WHERE cw.user_id = v_user_id;

  v_used := public._credit_used_for_user(v_user_id);
  v_held := public._credit_held_for_user(v_user_id);

  RETURN jsonb_build_object(
    'purchased', v_balance,
    'used', v_used,
    'reserved', v_held,
    'remaining', GREATEST(v_balance - v_used - v_held, 0),
    'canClaimTestCredits', public.is_invora_test_account(v_user_id)
  );
END;
$$;
