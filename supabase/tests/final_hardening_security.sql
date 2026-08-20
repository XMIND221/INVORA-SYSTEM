-- FINAL HARDENING — grants, ownership, projection publique, refund path.
-- Exécuter après 20260826000001 : npx supabase db query --linked -f supabase/tests/final_hardening_security.sql

WITH
tickets_anon AS (
  SELECT
    'A_tickets_anon_denied'::text AS test_id,
    (
      NOT has_function_privilege('anon', 'public.get_tickets_for_transaction(uuid)', 'EXECUTE')
      AND NOT has_function_privilege('anon', 'public.get_tickets_for_payment_attempt(uuid)', 'EXECUTE')
      AND NOT has_function_privilege('anon', 'public.reconcile_payment_attempt(uuid)', 'EXECUTE')
      AND NOT has_function_privilege('anon', 'public.complete_ticket_payment(uuid)', 'EXECUTE')
    ) AS ok
),
complete_auth AS (
  SELECT
    'B_complete_auth_denied'::text AS test_id,
    NOT has_function_privilege('authenticated', 'public.complete_ticket_payment(uuid)', 'EXECUTE') AS ok
),
tickets_auth AS (
  SELECT
    'C_tickets_auth_owner_only'::text AS test_id,
    (
      has_function_privilege('authenticated', 'public.get_tickets_for_transaction(uuid)', 'EXECUTE')
      AND has_function_privilege('authenticated', 'public.reconcile_payment_attempt(uuid)', 'EXECUTE')
      AND pg_get_functiondef(p.oid) ILIKE '%forbidden%'
      AND pg_get_functiondef(p.oid) ILIKE '%auth.uid()%'
    ) AS ok
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.proname = 'reconcile_payment_attempt'
  LIMIT 1
),
service_complete AS (
  SELECT
    'D_complete_service_role'::text AS test_id,
    has_function_privilege('service_role', 'public.complete_ticket_payment(uuid)', 'EXECUTE') AS ok
),
refund_path AS (
  SELECT
    'E_sold_out_refund'::text AS test_id,
    (
      EXISTS (
        SELECT 1 FROM pg_proc p
        JOIN pg_namespace n ON n.oid = p.pronamespace
        WHERE n.nspname = 'public' AND p.proname = 'mark_sold_out_after_payment'
      )
      AND pg_get_functiondef(c.oid) ILIKE '%sold_out_after_payment%'
      AND pg_get_functiondef(c.oid) ILIKE '%mark_sold_out_after_payment%'
      AND NOT has_function_privilege('anon', 'public.mark_sold_out_after_payment(uuid, uuid)', 'EXECUTE')
      AND NOT has_function_privilege('authenticated', 'public.mark_sold_out_after_payment(uuid, uuid)', 'EXECUTE')
    ) AS ok
  FROM pg_proc c
  JOIN pg_namespace n ON n.oid = c.pronamespace
  WHERE n.nspname = 'public' AND c.proname = 'confirm_payment_attempt'
  LIMIT 1
),
emit_userid AS (
  SELECT
    'F_emit_user_id'::text AS test_id,
    (
      pg_get_functiondef(p.oid) ILIKE '%user_id%'
      AND pg_get_functiondef(p.oid) ILIKE '%owner_id%'
    ) AS ok
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.proname = '_complete_ticket_payment_internal'
  LIMIT 1
),
public_event AS (
  SELECT
    'G_public_event_projection'::text AS test_id,
    (
      pg_get_functiondef(p.oid) ILIKE '%metrics%, NULL%'
      AND pg_get_functiondef(p.oid) NOT ILIKE '%organizer_revenue%'
      AND pg_get_functiondef(p.oid) ILIKE '%forbidden%'
      AND pg_get_functiondef(p.oid) ILIKE '%published%'
    ) AS ok
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.proname = 'get_event_by_slug_or_id'
  LIMIT 1
),
vendre_analytics AS (
  SELECT
    'H_vendre_analytics_owner'::text AS test_id,
    (
      pg_get_functiondef(p.oid) ILIKE '%is_event_organizer%'
      AND pg_get_functiondef(p.oid) ILIKE '%auth_required%'
      AND NOT has_function_privilege('anon', 'public.get_vendre_ticketing_analytics(uuid)', 'EXECUTE')
    ) AS ok
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.proname = 'get_vendre_ticketing_analytics'
  LIMIT 1
),
notif_analytics AS (
  SELECT
    'I_notif_analytics_owner'::text AS test_id,
    (
      pg_get_functiondef(p.oid) ILIKE '%is_event_organizer%'
      AND pg_get_functiondef(p.oid) NOT ILIKE '%auth.uid() IS NOT NULL%'
    ) AS ok
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.proname = 'get_notification_analytics'
  LIMIT 1
),
public_ticket AS (
  SELECT
    'J_public_ticket_paid'::text AS test_id,
    pg_get_functiondef(p.oid) ILIKE '%payment_status <> ''paid''%' AS ok
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.proname = 'get_public_ticket_by_token'
  LIMIT 1
),
events_rls AS (
  SELECT
    'K_events_select_published'::text AS test_id,
    pg_get_expr(pol.polqual, pol.polrelid) ILIKE '%published%' AS ok
  FROM pg_policy pol
  JOIN pg_class c ON c.oid = pol.polrelid
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relname = 'events' AND pol.polname = 'events_select'
),
storage_own AS (
  SELECT
    'L_event_media_owner'::text AS test_id,
    (
      EXISTS (
        SELECT 1 FROM pg_policy pol
        JOIN pg_class c ON c.oid = pol.polrelid
        JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'storage' AND c.relname = 'objects' AND pol.polname = 'event_media_insert_own'
      )
      AND NOT EXISTS (
        SELECT 1 FROM pg_policy pol
        JOIN pg_class c ON c.oid = pol.polrelid
        JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'storage' AND c.relname = 'objects' AND pol.polname = 'event_media_organizer'
      )
    ) AS ok
),
secret_col AS (
  SELECT
    'M_events_secret_column'::text AS test_id,
    (
      NOT has_column_privilege('authenticated', 'public.events', 'claim_secret_code', 'SELECT')
      AND NOT has_column_privilege('anon', 'public.events', 'claim_secret_code', 'SELECT')
      AND has_column_privilege('authenticated', 'public.events', 'title', 'SELECT')
      AND has_column_privilege('anon', 'public.events', 'title', 'SELECT')
    ) AS ok
),
media_prefix AS (
  SELECT
    'N_event_media_covers'::text AS test_id,
    pg_get_expr(pol.polqual, pol.polrelid) ILIKE '%covers%' AS ok
  FROM pg_policy pol
  JOIN pg_class c ON c.oid = pol.polrelid
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'storage' AND c.relname = 'objects' AND pol.polname = 'event_media_select_public'
)
SELECT * FROM tickets_anon
UNION ALL SELECT * FROM complete_auth
UNION ALL SELECT * FROM tickets_auth
UNION ALL SELECT * FROM service_complete
UNION ALL SELECT * FROM refund_path
UNION ALL SELECT * FROM emit_userid
UNION ALL SELECT * FROM public_event
UNION ALL SELECT * FROM vendre_analytics
UNION ALL SELECT * FROM notif_analytics
UNION ALL SELECT * FROM public_ticket
UNION ALL SELECT * FROM events_rls
UNION ALL SELECT * FROM storage_own
UNION ALL SELECT * FROM secret_col
UNION ALL SELECT * FROM media_prefix
ORDER BY 1;

DO $$
DECLARE
  v_msg TEXT;
BEGIN
  BEGIN
    PERFORM public.reconcile_payment_attempt('00000000-0000-0000-0000-000000000001');
    RAISE EXCEPTION 'expected_auth_or_not_found';
  EXCEPTION
    WHEN OTHERS THEN
      v_msg := SQLERRM;
      IF v_msg NOT ILIKE '%auth_required%'
         AND v_msg NOT ILIKE '%forbidden%'
         AND v_msg NOT ILIKE '%payment_attempt_not_found%' THEN
        RAISE EXCEPTION 'unexpected reconcile error: %', v_msg;
      END IF;
  END;
END $$;

SELECT 'M_reconcile_unauth_blocked'::text AS test_id, true AS ok;
