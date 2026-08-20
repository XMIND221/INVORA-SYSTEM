-- Pricing coherence — INVITER quantity-flat + VENDRE 10%/4%
-- Run: npx supabase db query --linked -f supabase/tests/pricing_coherence.sql

WITH
inviter_cases(qty, unit, total) AS (
  VALUES
    (1, 950, 950),
    (15, 950, 14250),
    (16, 900, 14400),
    (17, 900, 15300),
    (30, 900, 27000),
    (31, 850, 26350),
    (99, 850, 84150),
    (100, 750, 75000),
    (150, 750, 112500),
    (151, 650, 98150),
    (300, 650, 195000),
    (301, 550, 165550),
    (500, 550, 275000),
    (501, 300, 150300),
    (1000, 300, 300000)
),
inviter_got AS (
  SELECT
    'INVITER_' || c.qty::text AS test_id,
    public.inviter_unit_price_for_quantity(c.qty) = c.unit
      AND public.inviter_total(c.qty) = c.total
      AND (public.calculate_inviter_pricing_quote(c.qty, 0)->>'totalFcfa')::INTEGER = c.total
      AND (public.calculate_inviter_pricing_quote(c.qty, 999)->>'totalFcfa')::INTEGER = c.total
      AND (public.calculate_inviter_pricing_quote(c.qty, 0)->>'unitPriceFcfa')::INTEGER = c.unit
    AS ok
  FROM inviter_cases c
),
inviter_zero AS (
  SELECT
    'INVITER_zero'::text AS test_id,
    public.inviter_total(0) = 0
      AND public.inviter_total(-4) = 0
      AND public.inviter_unit_price_for_quantity(0) = 0
      AND (public.calculate_inviter_pricing_quote(0, 10)->>'totalFcfa')::INTEGER = 0
    AS ok
),
vendre_cases(price, fee, visitor_total, venue_fee, venue_net, invora_gross) AS (
  VALUES
    (0, 0, 0, 0, 0, 0),
    (500, 50, 550, 20, 480, 70),
    (1000, 100, 1100, 40, 960, 140),
    (2000, 200, 2200, 80, 1920, 280),
    (5000, 500, 5500, 200, 4800, 700),
    (10000, 1000, 11000, 400, 9600, 1400),
    (20000, 2000, 22000, 800, 19200, 2800),
    (50000, 5000, 55000, 2000, 48000, 7000),
    (100000, 10000, 110000, 4000, 96000, 14000),
    (15, 2, 17, 1, 14, 3),
    (25, 3, 28, 1, 24, 4),
    (12, 1, 13, 0, 12, 1),
    (13, 1, 14, 1, 12, 2)
),
vendre_got AS (
  SELECT
    'VENDRE_' || c.price::text AS test_id,
    public.calculate_visitor_fee(c.price) = c.fee
      AND public.calculate_visitor_total(c.price) = c.visitor_total
      AND public.calculate_venue_commission(c.price) = c.venue_fee
      AND public.calculate_venue_net(c.price) = c.venue_net
      AND public.calculate_invora_gross(c.price) = c.invora_gross
      AND (public.calculate_vendre_commission_breakdown(c.price, NULL)->>'visitorFeeFcfa')::INTEGER = c.fee
      AND (public.calculate_vendre_commission_breakdown(c.price, NULL)->>'invoraGrossFcfa')::INTEGER = c.invora_gross
      AND (public.calculate_vendre_commission_breakdown(c.price, NULL)->>'organizerNetFcfa')::INTEGER = c.venue_net
      AND (public.calculate_vendre_pricing_quote(c.price, 1, NULL)->>'clientTotalFcfa')::INTEGER = c.visitor_total
    AS ok
  FROM vendre_cases c
),
packs AS (
  SELECT
    'PACKS_ALIGNED'::text AS test_id,
    NOT EXISTS (
      SELECT 1 FROM public.credit_packs
      WHERE is_active AND price_fcfa <> public.inviter_total(credits)
    )
    AS ok
),
plan_row AS (
  SELECT
    'PLAN_PRO_ONLY'::text AS test_id,
    EXISTS (
      SELECT 1 FROM public.professional_plans
      WHERE code = 'pro' AND is_active AND monthly_price_fcfa = 30000 AND commission_rate = 0.0400
    )
    AND EXISTS (
      SELECT 1 FROM public.professional_plans
      WHERE code = 'starter' AND is_active = FALSE
    )
    AS ok
),
versions AS (
  SELECT
    'PRICING_VERSIONS'::text AS test_id,
    EXISTS (SELECT 1 FROM public.pricing_versions WHERE version_code = 'inviter-v2' AND is_active)
    AND EXISTS (SELECT 1 FROM public.pricing_versions WHERE version_code = 'vendre-v2' AND is_active)
    AND EXISTS (SELECT 1 FROM public.pricing_versions WHERE version_code = 'inviter-v1' AND is_active = FALSE)
    AND EXISTS (SELECT 1 FROM public.pricing_versions WHERE version_code = 'vendre-v1' AND is_active = FALSE)
    AND EXISTS (SELECT 1 FROM public.commission_versions WHERE version_code = 'partner-inviter-v1')
    AND EXISTS (SELECT 1 FROM public.commission_versions WHERE version_code = 'partner-vendre-v1')
    AS ok
),
partner_untouched AS (
  SELECT
    'PARTNER_FNS'::text AS test_id,
    EXISTS (
      SELECT 1 FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
      WHERE n.nspname = 'public' AND p.proname = 'calculate_partner_commission_inviter'
    )
    AND EXISTS (
      SELECT 1 FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
      WHERE n.nspname = 'public' AND p.proname = 'calculate_partner_commission_vendre'
    )
    AS ok
),
approval_plan AS (
  SELECT
    'APPROVAL_PRO_PLAN'::text AS test_id,
    pg_get_functiondef('public.review_professional_application(uuid, text, text)'::regprocedure)
      LIKE '%''pro''%'
    AND pg_get_functiondef('public.review_professional_application(uuid, text, text)'::regprocedure)
      NOT LIKE '%''starter''%'
    AND NOT EXISTS (
      SELECT 1 FROM public.organizer_subscriptions WHERE plan_code = 'starter'
    )
    AS ok
),
all_tests AS (
  SELECT * FROM inviter_got
  UNION ALL SELECT * FROM inviter_zero
  UNION ALL SELECT * FROM vendre_got
  UNION ALL SELECT * FROM packs
  UNION ALL SELECT * FROM plan_row
  UNION ALL SELECT * FROM versions
  UNION ALL SELECT * FROM partner_untouched
  UNION ALL SELECT * FROM approval_plan
)
SELECT test_id, ok FROM all_tests ORDER BY test_id;

DO $$
BEGIN
  BEGIN
    PERFORM public.inviter_total(100001);
    RAISE EXCEPTION 'expected_invalid_quantity';
  EXCEPTION
    WHEN others THEN
      IF SQLERRM NOT LIKE '%invalid_quantity%' THEN
        RAISE;
      END IF;
  END;
END $$;
