-- Phase 9 — tests SQL dashboard organisateur
-- Exécuter : npx supabase db query --linked -f supabase/tests/phase9_organizer_dashboard.sql

WITH
sig_profile AS (
  SELECT
    'A_update_venue_profile'::text AS test_id,
    (
      EXISTS (
        SELECT 1
        FROM pg_proc p
        JOIN pg_namespace n ON n.oid = p.pronamespace
        WHERE n.nspname = 'public'
          AND p.proname = 'update_venue_profile'
          AND pg_get_function_identity_arguments(p.oid) LIKE '%p_gallery_urls%'
          AND pg_get_function_identity_arguments(p.oid) LIKE '%p_about%'
      )
    ) AS ok
),
sig_snap AS (
  SELECT
    'B_snapshot_signature'::text AS test_id,
    (
      EXISTS (
        SELECT 1
        FROM pg_proc p
        JOIN pg_namespace n ON n.oid = p.pronamespace
        WHERE n.nspname = 'public'
          AND p.proname = 'get_organizer_dashboard_snapshot'
          AND pg_get_function_identity_arguments(p.oid) = ''
      )
    ) AS ok
),
no_private AS (
  SELECT
    'C_snapshot_no_private'::text AS test_id,
    (
      pg_get_function_result(p.oid) NOT ILIKE '%organizer_id%'
      AND pg_get_function_result(p.oid) NOT ILIKE '%payout%'
      AND pg_get_function_result(p.oid) NOT ILIKE '%access_token%'
      AND pg_get_function_result(p.oid) NOT ILIKE '%secure_link%'
      AND pg_get_function_result(p.oid) NOT ILIKE '%paytech%'
      AND pg_get_function_result(p.oid) NOT ILIKE '%qr%'
      AND pg_get_function_result(p.oid) LIKE '%tickets_sold%'
      AND pg_get_function_result(p.oid) LIKE '%events_draft%'
    ) AS ok
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.proname = 'get_organizer_dashboard_snapshot'
  LIMIT 1
),
grant_auth AS (
  SELECT
    'D_snapshot_authenticated'::text AS test_id,
    has_function_privilege('authenticated', 'public.get_organizer_dashboard_snapshot()', 'EXECUTE') AS ok
),
grant_anon AS (
  SELECT
    'E_snapshot_anon_denied'::text AS test_id,
    NOT has_function_privilege('anon', 'public.get_organizer_dashboard_snapshot()', 'EXECUTE') AS ok
),
profile_auth AS (
  SELECT
    'F_profile_authenticated'::text AS test_id,
    has_function_privilege(
      'authenticated',
      'public.update_venue_profile(uuid, text, text, text, jsonb, text, text, text, text[], text, text)',
      'EXECUTE'
    ) AS ok
),
profile_anon AS (
  SELECT
    'G_profile_anon_denied'::text AS test_id,
    NOT has_function_privilege(
      'anon',
      'public.update_venue_profile(uuid, text, text, text, jsonb, text, text, text, text[], text, text)',
      'EXECUTE'
    ) AS ok
),
public_rpc AS (
  SELECT
    'H_public_venue_untouched'::text AS test_id,
    (
      EXISTS (
        SELECT 1
        FROM pg_proc p
        JOIN pg_namespace n ON n.oid = p.pronamespace
        WHERE n.nspname = 'public'
          AND p.proname = 'get_published_venue'
          AND pg_get_function_result(p.oid) LIKE '%gallery_urls%'
          AND pg_get_function_result(p.oid) NOT ILIKE '%organizer_id%'
      )
    ) AS ok
)
SELECT * FROM sig_profile
UNION ALL SELECT * FROM sig_snap
UNION ALL SELECT * FROM no_private
UNION ALL SELECT * FROM grant_auth
UNION ALL SELECT * FROM grant_anon
UNION ALL SELECT * FROM profile_auth
UNION ALL SELECT * FROM profile_anon
UNION ALL SELECT * FROM public_rpc
ORDER BY 1;
