-- Le compte affiché « jobcorsor » est le compte QA de ce job Cursor.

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
      OR p.email ILIKE '%jobcorsor%'
      OR replace(lower(coalesce(p.full_name, '')), ' ', '') LIKE '%jobcorsor%'
      OR replace(lower(coalesce(p.public_name, '')), ' ', '') LIKE '%jobcorsor%'
      OR EXISTS (
        SELECT 1
        FROM auth.users u
        WHERE u.id = p.id
          AND (
            u.email ILIKE '%jobcorsor%'
            OR replace(lower(coalesce(u.raw_user_meta_data ->> 'full_name', '')), ' ', '') LIKE '%jobcorsor%'
          )
      )
    FROM public.profiles p
    WHERE p.id = p_user_id
  ), FALSE);
$$;

UPDATE public.profiles
SET is_test_account = TRUE
WHERE public.is_invora_test_account(id)
  AND is_test_account = FALSE;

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
  jsonb_build_object('reason', 'seed_jobcorsor', 'source', 'migration')
FROM upd u;
