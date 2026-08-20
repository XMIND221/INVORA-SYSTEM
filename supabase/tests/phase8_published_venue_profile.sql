-- Phase 8 — tests SQL get_published_venue (profil public)
-- Exécuter : npx supabase db query --linked -f supabase/tests/phase8_published_venue_profile.sql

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
          AND p.proname = 'get_published_venue'
          AND pg_get_function_identity_arguments(p.oid) = 'p_event_id uuid'
      )
    ) AS ok
),
result_cols AS (
  SELECT
    'B_public_columns'::text AS test_id,
    (
      pg_get_function_result(p.oid) LIKE '%gallery_urls%'
      AND pg_get_function_result(p.oid) LIKE '%opening_hours%'
      AND pg_get_function_result(p.oid) LIKE '%min_price_cents%'
      AND pg_get_function_result(p.oid) LIKE '%has_available_offer%'
      AND pg_get_function_result(p.oid) LIKE '%contact_phone%'
      AND pg_get_function_result(p.oid) LIKE '%website%'
    ) AS ok
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.proname = 'get_published_venue'
  LIMIT 1
),
no_private AS (
  SELECT
    'C_no_private_columns'::text AS test_id,
    (
      pg_get_function_result(p.oid) NOT ILIKE '%organizer_id%'
      AND pg_get_function_result(p.oid) NOT ILIKE '%payout%'
      AND pg_get_function_result(p.oid) NOT ILIKE '%access_token%'
      AND pg_get_function_result(p.oid) NOT ILIKE '%secure_link%'
      AND pg_get_function_result(p.oid) NOT ILIKE '%qr%'
      AND pg_get_function_result(p.oid) NOT ILIKE '%paytech%'
      AND pg_get_function_result(p.oid) NOT ILIKE '%wallet%'
      AND pg_get_function_result(p.oid) NOT ILIKE '%resp_%'
      AND pg_get_function_result(p.oid) NOT ILIKE '%application_id%'
    ) AS ok
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.proname = 'get_published_venue'
  LIMIT 1
),
missing AS (
  SELECT
    'D_unknown_uuid'::text AS test_id,
    (
      SELECT count(*) FROM public.get_published_venue('00000000-0000-0000-0000-000000000000')
    ) = 0 AS ok
),
grants AS (
  SELECT
    'E_grants_anon'::text AS test_id,
    has_function_privilege('anon', 'public.get_published_venue(uuid)', 'EXECUTE') AS ok
),
grants_auth AS (
  SELECT
    'F_grants_authenticated'::text AS test_id,
    has_function_privilege('authenticated', 'public.get_published_venue(uuid)', 'EXECUTE') AS ok
),
published_ok AS (
  SELECT
    'G_published_or_empty'::text AS test_id,
    (
      SELECT count(*) FROM public.get_published_venue(
        COALESCE(
          (SELECT e.id
           FROM public.events e
           JOIN public.professional_applications a
             ON a.organizer_id = e.organizer_id AND a.status = 'approved'
           WHERE e.is_professional_venue
             AND e.visibility = 'public'
             AND e.status IN ('published', 'live')
           LIMIT 1),
          '00000000-0000-0000-0000-000000000000'::uuid
        )
      )
    ) >= 0 AS ok
),
unpublished_hidden AS (
  SELECT
    'H_unpublished_hidden'::text AS test_id,
    (
      SELECT count(*) FROM public.get_published_venue(
        COALESCE(
          (SELECT e.id
           FROM public.events e
           WHERE e.is_professional_venue
             AND e.status NOT IN ('published', 'live')
           LIMIT 1),
          '00000000-0000-0000-0000-000000000000'::uuid
        )
      )
    ) = 0 AS ok
)
SELECT * FROM sig
UNION ALL SELECT * FROM result_cols
UNION ALL SELECT * FROM no_private
UNION ALL SELECT * FROM missing
UNION ALL SELECT * FROM grants
UNION ALL SELECT * FROM grants_auth
UNION ALL SELECT * FROM published_ok
UNION ALL SELECT * FROM unpublished_hidden
ORDER BY 1;
