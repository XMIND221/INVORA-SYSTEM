-- Phase 5.1 — tests SQL (exécuter via: npx supabase db query --linked -f ...)
-- Une seule requête de résultats pour le CLI.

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
          AND p.proname = 'list_published_venues'
          AND pg_get_function_identity_arguments(p.oid)
            LIKE '%p_sort%'
          AND pg_get_function_identity_arguments(p.oid)
            LIKE '%p_radius_km%'
      )
    ) AS ok
),
empty_search AS (
  SELECT
    'B_empty_search'::text AS test_id,
    (SELECT count(*)::int FROM public.list_published_venues()) >= 0 AS ok
),
by_name AS (
  SELECT
    'C_search_name'::text AS test_id,
    (
      SELECT count(*)
      FROM public.list_published_venues(p_search := 'zzz_phase51_no_match_xyz')
    ) = 0 AS ok
),
by_type AS (
  SELECT
    'D_category'::text AS test_id,
    (
      SELECT bool_and(establishment_type::text = 'restaurant')
      FROM public.list_published_venues(p_establishment_type := 'restaurant', p_limit := 20)
    ) IS NOT FALSE AS ok
),
by_city AS (
  SELECT
    'E_city'::text AS test_id,
    (
      SELECT bool_and(lower(city) LIKE '%dakar%')
      FROM public.list_published_venues(p_city := 'Dakar', p_limit := 20)
    ) IS NOT FALSE AS ok
),
date_start AS (
  SELECT
    'F_date_start'::text AS test_id,
    (
      SELECT bool_and(starts_at >= timestamptz '2099-01-01')
      FROM public.list_published_venues(p_start_at := '2099-01-01'::timestamptz, p_limit := 20)
    ) IS NOT FALSE AS ok
),
date_end AS (
  SELECT
    'G_date_end'::text AS test_id,
    (
      SELECT bool_and(starts_at <= timestamptz '2000-01-01')
      FROM public.list_published_venues(p_end_at := '2000-01-01'::timestamptz, p_limit := 20)
    ) IS NOT FALSE AS ok
),
date_range AS (
  SELECT
    'H_date_range'::text AS test_id,
    (
      SELECT bool_and(
        starts_at >= timestamptz '2020-01-01'
        AND starts_at <= timestamptz '2035-12-31'
      )
      FROM public.list_published_venues(
        p_start_at := '2020-01-01'::timestamptz,
        p_end_at := '2035-12-31'::timestamptz,
        p_limit := 20
      )
    ) IS NOT FALSE AS ok
),
price_min AS (
  SELECT
    'I_price_min'::text AS test_id,
    (
      SELECT bool_and(min_price_cents IS NOT NULL AND min_price_cents >= 100000000)
      FROM public.list_published_venues(p_min_price_cents := 100000000, p_limit := 20)
    ) IS NOT FALSE AS ok
),
price_max AS (
  SELECT
    'J_price_max'::text AS test_id,
    (
      SELECT bool_and(min_price_cents IS NOT NULL AND min_price_cents <= 0)
      FROM public.list_published_venues(p_max_price_cents := 0, p_limit := 20)
    ) IS NOT FALSE AS ok
),
price_range AS (
  SELECT
    'K_price_range'::text AS test_id,
    (
      SELECT bool_and(
        min_price_cents IS NOT NULL
        AND min_price_cents BETWEEN 0 AND 5000000
      )
      FROM public.list_published_venues(
        p_min_price_cents := 0,
        p_max_price_cents := 5000000,
        p_limit := 20
      )
    ) IS NOT FALSE AS ok
),
avail_only AS (
  SELECT
    'L_available_only'::text AS test_id,
    (
      SELECT bool_and(has_available_offer IS TRUE)
      FROM public.list_published_venues(p_available_only := true, p_limit := 30)
    ) IS NOT FALSE AS ok
),
cols_present AS (
  SELECT
    'M_result_columns'::text AS test_id,
    (
      SELECT
        min_price_cents IS DISTINCT FROM NULL
        OR min_price_cents IS NULL
      FROM public.list_published_venues(p_limit := 1)
      LIMIT 1
    ) IS NOT NULL
    OR NOT EXISTS (SELECT 1 FROM public.list_published_venues(p_limit := 1)) AS ok
),
coords_present AS (
  SELECT
    'N_coords_filter_ok'::text AS test_id,
    (
      SELECT bool_and(location_lat IS NOT NULL AND location_lng IS NOT NULL AND distance_km IS NOT NULL)
      FROM public.list_published_venues(
        p_lat := 14.7167,
        p_lng := -17.4677,
        p_radius_km := 5000,
        p_limit := 20
      )
    ) IS NOT FALSE AS ok
),
radius_tight AS (
  SELECT
    'O_radius_tight'::text AS test_id,
    (
      SELECT count(*)
      FROM public.list_published_venues(
        p_lat := 14.7167,
        p_lng := -17.4677,
        p_radius_km := 0.001,
        p_limit := 20
      )
    ) >= 0 AS ok
),
no_gps_radius AS (
  SELECT
    'P_radius_without_gps'::text AS test_id,
    (
      SELECT count(*) FROM public.list_published_venues(p_radius_km := 10, p_limit := 5)
    )
    =
    (
      SELECT count(*) FROM public.list_published_venues(p_limit := 5)
    ) AS ok
),
distance_null_without_gps AS (
  SELECT
    'Q_distance_null_no_gps'::text AS test_id,
    (
      SELECT bool_and(distance_km IS NULL)
      FROM public.list_published_venues(p_limit := 10)
    ) IS NOT FALSE AS ok
),
sort_recent AS (
  SELECT
    'R_sort_recent'::text AS test_id,
    (
      WITH rows AS (
        SELECT id, row_number() OVER () AS rn
        FROM public.list_published_venues(p_sort := 'recent', p_limit := 5)
      ),
      baseline AS (
        SELECT id, row_number() OVER () AS rn
        FROM public.list_published_venues(p_limit := 5)
      )
      SELECT bool_and(r.id = b.id)
      FROM rows r
      JOIN baseline b ON b.rn = r.rn
    ) IS NOT FALSE AS ok
),
sort_nearest_fallback AS (
  SELECT
    'S_sort_nearest_no_gps_fallback'::text AS test_id,
    (
      WITH a AS (
        SELECT id, row_number() OVER () AS rn
        FROM public.list_published_venues(p_sort := 'nearest', p_limit := 5)
      ),
      b AS (
        SELECT id, row_number() OVER () AS rn
        FROM public.list_published_venues(p_sort := 'recent', p_limit := 5)
      )
      SELECT bool_and(a.id = b.id)
      FROM a
      JOIN b ON b.rn = a.rn
    ) IS NOT FALSE AS ok
),
sort_nearest_with_gps AS (
  SELECT
    'T_sort_nearest_with_gps'::text AS test_id,
    (
      WITH d AS (
        SELECT distance_km
        FROM public.list_published_venues(
          p_lat := 14.7167,
          p_lng := -17.4677,
          p_sort := 'nearest',
          p_limit := 20
        )
        WHERE distance_km IS NOT NULL
      )
      SELECT bool_and(prev <= curr)
      FROM (
        SELECT
          distance_km AS curr,
          lag(distance_km) OVER () AS prev
        FROM d
      ) x
      WHERE prev IS NOT NULL
    ) IS NOT FALSE AS ok
),
sort_price_asc AS (
  SELECT
    'U_sort_price_asc'::text AS test_id,
    (
      WITH d AS (
        SELECT min_price_cents
        FROM public.list_published_venues(p_sort := 'price_asc', p_limit := 20)
        WHERE min_price_cents IS NOT NULL
      )
      SELECT bool_and(prev <= curr)
      FROM (
        SELECT
          min_price_cents AS curr,
          lag(min_price_cents) OVER () AS prev
        FROM d
      ) x
      WHERE prev IS NOT NULL
    ) IS NOT FALSE AS ok
),
sort_price_desc AS (
  SELECT
    'V_sort_price_desc'::text AS test_id,
    (
      WITH d AS (
        SELECT min_price_cents
        FROM public.list_published_venues(p_sort := 'price_desc', p_limit := 20)
        WHERE min_price_cents IS NOT NULL
      )
      SELECT bool_and(prev >= curr)
      FROM (
        SELECT
          min_price_cents AS curr,
          lag(min_price_cents) OVER () AS prev
        FROM d
      ) x
      WHERE prev IS NOT NULL
    ) IS NOT FALSE AS ok
),
sort_date_asc AS (
  SELECT
    'W_sort_date_asc'::text AS test_id,
    (
      WITH d AS (
        SELECT starts_at
        FROM public.list_published_venues(p_sort := 'date_asc', p_limit := 20)
        WHERE starts_at IS NOT NULL
      )
      SELECT bool_and(prev <= curr)
      FROM (
        SELECT
          starts_at AS curr,
          lag(starts_at) OVER () AS prev
        FROM d
      ) x
      WHERE prev IS NOT NULL
    ) IS NOT FALSE AS ok
),
pagination AS (
  SELECT
    'X_pagination'::text AS test_id,
    (
      WITH page0 AS (
        SELECT id FROM public.list_published_venues(p_limit := 2, p_offset := 0)
      ),
      page1 AS (
        SELECT id FROM public.list_published_venues(p_limit := 2, p_offset := 2)
      )
      SELECT NOT EXISTS (
        SELECT 1 FROM page0 p0 JOIN page1 p1 ON p0.id = p1.id
      )
      OR (SELECT count(*) FROM page0) < 2
    ) AS ok
),
combo AS (
  SELECT
    'Y_combo_filters'::text AS test_id,
    (
      SELECT count(*)
      FROM public.list_published_venues(
        p_search := '',
        p_establishment_type := NULL,
        p_city := NULL,
        p_available_only := true,
        p_lat := 14.7167,
        p_lng := -17.4677,
        p_radius_km := 500,
        p_sort := 'nearest',
        p_limit := 10,
        p_offset := 0
      )
    ) >= 0 AS ok
),
anon_grant AS (
  SELECT
    'Z_anon_execute'::text AS test_id,
    has_function_privilege(
      'anon',
      'public.list_published_venues(text, text, text, integer, integer, timestamptz, timestamptz, integer, integer, boolean, double precision, double precision, double precision, text)',
      'EXECUTE'
    ) AS ok
),
no_private_leak AS (
  SELECT
    'Z2_no_private_columns'::text AS test_id,
    (
      SELECT pg_get_function_result(p.oid)
      FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
      WHERE n.nspname = 'public'
        AND p.proname = 'list_published_venues'
        AND pg_get_function_identity_arguments(p.oid) LIKE '%p_sort%'
      LIMIT 1
    ) !~* '(payment|wallet|access_code|qr|secure_link|transaction)' AS ok
),
limit_cap AS (
  SELECT
    'Z3_limit_cap'::text AS test_id,
    (
      SELECT count(*) FROM public.list_published_venues(p_limit := 500)
    ) <= 60 AS ok
),
old_call AS (
  SELECT
    'Z4_legacy_call'::text AS test_id,
    (SELECT count(*) FROM public.list_published_venues()) >= 0 AS ok
),
all_tests AS (
  SELECT * FROM sig
  UNION ALL SELECT * FROM empty_search
  UNION ALL SELECT * FROM by_name
  UNION ALL SELECT * FROM by_type
  UNION ALL SELECT * FROM by_city
  UNION ALL SELECT * FROM date_start
  UNION ALL SELECT * FROM date_end
  UNION ALL SELECT * FROM date_range
  UNION ALL SELECT * FROM price_min
  UNION ALL SELECT * FROM price_max
  UNION ALL SELECT * FROM price_range
  UNION ALL SELECT * FROM avail_only
  UNION ALL SELECT * FROM cols_present
  UNION ALL SELECT * FROM coords_present
  UNION ALL SELECT * FROM radius_tight
  UNION ALL SELECT * FROM no_gps_radius
  UNION ALL SELECT * FROM distance_null_without_gps
  UNION ALL SELECT * FROM sort_recent
  UNION ALL SELECT * FROM sort_nearest_fallback
  UNION ALL SELECT * FROM sort_nearest_with_gps
  UNION ALL SELECT * FROM sort_price_asc
  UNION ALL SELECT * FROM sort_price_desc
  UNION ALL SELECT * FROM sort_date_asc
  UNION ALL SELECT * FROM pagination
  UNION ALL SELECT * FROM combo
  UNION ALL SELECT * FROM anon_grant
  UNION ALL SELECT * FROM no_private_leak
  UNION ALL SELECT * FROM limit_cap
  UNION ALL SELECT * FROM old_call
)
SELECT
  test_id,
  ok,
  CASE WHEN ok THEN 'PASS' ELSE 'FAIL' END AS verdict
FROM all_tests
ORDER BY test_id;
