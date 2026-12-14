-- Compte fondateur : recharge test pour distribuer et voir les cartes.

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
        'mamadoundiaye88@gmail.com',
        'admin@invora.sn'
      )
      OR p.email ILIKE '%@invora.test'
      OR p.email ILIKE '%@invora.dev'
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
