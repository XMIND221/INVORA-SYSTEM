-- Phase 7 — tests SQL structurels (émission N, stock guard, qty bounds)
-- Run: npx supabase db query --linked -f supabase/tests/phase7_multi_tickets.sql

WITH
fn_loop AS (
  SELECT
    'A_complete_fn_exists'::text AS test_id,
    EXISTS (
      SELECT 1 FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
      WHERE n.nspname = 'public' AND p.proname = '_complete_ticket_payment_internal'
    ) AS ok
),
fn_init AS (
  SELECT
    'B_initiate_checkout_exists'::text AS test_id,
    EXISTS (
      SELECT 1 FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
      WHERE n.nspname = 'public' AND p.proname = 'initiate_vendre_checkout'
    ) AS ok
),
src_loop AS (
  SELECT
    'C_issuance_loop'::text AS test_id,
    (
      SELECT pg_get_functiondef(p.oid)
      FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
      WHERE n.nspname = 'public' AND p.proname = '_complete_ticket_payment_internal'
      LIMIT 1
    ) ILIKE '%FOR%v_i%quantity%' AS ok
),
src_stock AS (
  SELECT
    'D_atomic_stock_guard'::text AS test_id,
    (
      SELECT pg_get_functiondef(p.oid)
      FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
      WHERE n.nspname = 'public' AND p.proname = '_complete_ticket_payment_internal'
      LIMIT 1
    ) ILIKE '%sold_count + v_tx.quantity <= quantity%' AS ok
),
src_qty_bound AS (
  SELECT
    'E_qty_bounds_in_initiate'::text AS test_id,
    (
      SELECT pg_get_functiondef(p.oid)
      FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
      WHERE n.nspname = 'public' AND p.proname = 'initiate_vendre_checkout'
      LIMIT 1
    ) ILIKE '%invalid_quantity%' AS ok
),
notif_tpl AS (
  SELECT
    'F_notif_plural_template'::text AS test_id,
    EXISTS (
      SELECT 1 FROM public.notification_templates
      WHERE slug = 'ticket_purchased'
        AND body_template ILIKE '%{{quantity}}%'
    ) AS ok
),
quote_fn AS (
  SELECT
    'G_pricing_quote'::text AS test_id,
    EXISTS (
      SELECT 1 FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
      WHERE n.nspname = 'public' AND p.proname = 'calculate_vendre_pricing_quote'
    ) AS ok
),
tickets_unique AS (
  SELECT
    'H_ticket_access_token_unique'::text AS test_id,
    EXISTS (
      SELECT 1
      FROM pg_constraint c
      JOIN pg_class t ON t.oid = c.conrelid
      WHERE t.relname = 'tickets'
        AND c.contype IN ('u', 'p')
        AND pg_get_constraintdef(c.oid) ILIKE '%access_token%'
    )
    OR EXISTS (
      SELECT 1 FROM pg_indexes
      WHERE tablename = 'tickets' AND indexdef ILIKE '%UNIQUE%access_token%'
    ) AS ok
),
all_tests AS (
  SELECT * FROM fn_loop
  UNION ALL SELECT * FROM fn_init
  UNION ALL SELECT * FROM src_loop
  UNION ALL SELECT * FROM src_stock
  UNION ALL SELECT * FROM src_qty_bound
  UNION ALL SELECT * FROM notif_tpl
  UNION ALL SELECT * FROM quote_fn
  UNION ALL SELECT * FROM tickets_unique
)
SELECT test_id, ok, CASE WHEN ok THEN 'PASS' ELSE 'FAIL' END AS verdict
FROM all_tests
ORDER BY test_id;
