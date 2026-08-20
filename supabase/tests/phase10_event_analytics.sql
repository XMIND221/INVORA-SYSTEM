-- Phase 10 — tests SQL analytics événement
-- Exécuter : npx supabase db query --linked -f supabase/tests/phase10_event_analytics.sql

WITH
sig AS (
  SELECT
    'A_signature'::text AS test_id,
    (
      EXISTS (
        SELECT 1
        FROM pg_proc p
        JOIN pg_namespace n ON n.oid = p.pronamespace
        WHERE n.nspname = 'public'
          AND p.proname = 'get_event_analytics'
          AND pg_get_function_identity_arguments(p.oid) = 'p_event_id uuid, p_period text'
      )
    ) AS ok
),
src AS (
  SELECT
    'B_owner_guard'::text AS test_id,
    (
      pg_get_functiondef(p.oid) ILIKE '%is_event_organizer%'
      AND pg_get_functiondef(p.oid) ILIKE '%auth.uid()%'
      AND pg_get_functiondef(p.oid) ILIKE '%auth_required%'
      AND pg_get_functiondef(p.oid) ILIKE '%forbidden%'
    ) AS ok
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.proname = 'get_event_analytics'
  LIMIT 1
),
no_private AS (
  SELECT
    'C_no_private_columns'::text AS test_id,
    (
      pg_get_functiondef(p.oid) NOT ILIKE '%access_token%'
      AND pg_get_functiondef(p.oid) NOT ILIKE '%qr_payload%'
      AND pg_get_functiondef(p.oid) NOT ILIKE '%buyer_email%'
      AND pg_get_functiondef(p.oid) NOT ILIKE '%buyer_phone%'
      AND pg_get_functiondef(p.oid) NOT ILIKE '%paytech%'
      AND pg_get_functiondef(p.oid) NOT ILIKE '%secure_link%'
      AND pg_get_functiondef(p.oid) ILIKE '%ticketsSold%'
      AND pg_get_functiondef(p.oid) ILIKE '%organizer_revenue_fcfa%'
    ) AS ok
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.proname = 'get_event_analytics'
  LIMIT 1
),
grant_auth AS (
  SELECT
    'D_authenticated'::text AS test_id,
    has_function_privilege(
      'authenticated',
      'public.get_event_analytics(uuid, text)',
      'EXECUTE'
    ) AS ok
),
grant_anon AS (
  SELECT
    'E_anon_denied'::text AS test_id,
    NOT has_function_privilege(
      'anon',
      'public.get_event_analytics(uuid, text)',
      'EXECUTE'
    ) AS ok
),
grant_public AS (
  SELECT
    'F_public_denied'::text AS test_id,
    NOT EXISTS (
      SELECT 1
      FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
      CROSS JOIN LATERAL aclexplode(COALESCE(p.proacl, acldefault('f', p.proowner))) a
      WHERE n.nspname = 'public'
        AND p.proname = 'get_event_analytics'
        AND a.privilege_type = 'EXECUTE'
        AND a.grantee = 0
    ) AS ok
),
definer AS (
  SELECT
    'G_security_definer'::text AS test_id,
    (
      p.prosecdef
      AND (
        pg_get_functiondef(p.oid) ILIKE '%search_path = public%'
        OR pg_get_functiondef(p.oid) ILIKE '%search_path TO public%'
        OR pg_get_functiondef(p.oid) ILIKE '%search_path TO ''public''%'
      )
    ) AS ok
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.proname = 'get_event_analytics'
  LIMIT 1
),
paytech_untouched AS (
  SELECT
    'H_paytech_fn_untouched'::text AS test_id,
    EXISTS (
      SELECT 1
      FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
      WHERE n.nspname = 'public'
        AND p.proname IN (
          'initiate_vendre_checkout',
          'get_vendre_ticketing_analytics',
          'get_scanner_live_stats'
        )
    ) AS ok
)
SELECT * FROM sig
UNION ALL SELECT * FROM src
UNION ALL SELECT * FROM no_private
UNION ALL SELECT * FROM grant_auth
UNION ALL SELECT * FROM grant_anon
UNION ALL SELECT * FROM grant_public
UNION ALL SELECT * FROM definer
UNION ALL SELECT * FROM paytech_untouched
ORDER BY 1;

-- Appel sans JWT : auth.uid() NULL → auth_required (aucun leak)
DO $$
DECLARE
  v_msg TEXT;
BEGIN
  BEGIN
    PERFORM public.get_event_analytics('00000000-0000-0000-0000-000000000001', '7d');
    RAISE EXCEPTION 'expected_auth_required';
  EXCEPTION
    WHEN OTHERS THEN
      v_msg := SQLERRM;
      IF v_msg NOT ILIKE '%auth_required%' THEN
        RAISE EXCEPTION 'expected auth_required, got: %', v_msg;
      END IF;
  END;
END $$;
