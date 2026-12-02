-- Pricing coherence — INVITER quantity-flat + VENDRE 10 % visiteur, 0 % lieu
-- Run: npx supabase db query --linked -f supabase/tests/pricing_coherence.sql

WITH
inviter_cases(qty, unit, total) AS (
  VALUES
    (1, 950, 950),
    (15, 950, 14250),
    (16, 900, 14400),
    (17, 900, 15300),
    (30, 900, 27000),
    (31, 875, 27125),
    (99, 875, 86625),
    (100, 870, 87000),
    (150, 870, 130500),
    (151, 865, 130615),
    (300, 865, 259500),
    (301, 863, 259763),
    (500, 863, 431500),
    (501, 862, 431862),
    (1000, 862, 862000)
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
    (500, 50, 550, 0, 500, 50),
    (1000, 100, 1100, 0, 1000, 100),
    (2000, 200, 2200, 0, 2000, 200),
    (5000, 500, 5500, 0, 5000, 500),
    (10000, 1000, 11000, 0, 10000, 1000),
    (20000, 2000, 22000, 0, 20000, 2000),
    (50000, 5000, 55000, 0, 50000, 5000),
    (100000, 10000, 110000, 0, 100000, 10000),
    (15, 2, 17, 0, 15, 2),
    (25, 3, 28, 0, 25, 3),
    (12, 1, 13, 0, 12, 1),
    (13, 1, 14, 0, 13, 1)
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
      WHERE code = 'pro' AND is_active AND monthly_price_fcfa = 0 AND commission_rate = 0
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
    AND EXISTS (SELECT 1 FROM public.pricing_versions WHERE version_code = 'vendre-v3' AND is_active)
    AND EXISTS (SELECT 1 FROM public.pricing_versions WHERE version_code = 'vendre-v2' AND is_active = FALSE)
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
partner_vendre_zero AS (
  SELECT
    'PARTNER_VENDRE_ZERO'::text AS test_id,
    public.calculate_partner_commission_vendre(8000) = 0
      AND public.calculate_partner_commission_vendre(10000) = 0
      AND public.calculate_partner_commission_vendre(100000) = 0
      AND COALESCE((public.calculate_vendre_commission_breakdown(10000, NULL)->>'partnerFcfa')::INTEGER, -1) = 0
      AND COALESCE((public.get_pricing_constants()->>'partnerTicketFcfa')::INTEGER, -1) = 0
      AND pg_get_functiondef('public.attribute_partner_vendre_sale(uuid, text, integer)'::regprocedure)
        LIKE '%RETURN NULL%'
      AND pg_get_functiondef('public.freeze_finance_settlement(uuid)'::regprocedure)
        LIKE '%referral-credits-v1%'
      AND pg_get_functiondef('public.freeze_finance_settlement(uuid)'::regprocedure)
        NOT LIKE '%attribute_partner_vendre_sale%'
    AS ok
),
test_account_qa_only AS (
  SELECT
    'TEST_ACCOUNT_QA_ONLY'::text AS test_id,
    pg_get_functiondef('public.is_invora_test_account(uuid)'::regprocedure)
      LIKE '%@invora.test%'
    AND pg_get_functiondef('public.is_invora_test_account(uuid)'::regprocedure)
      NOT LIKE '%gmail%'
    AND pg_get_functiondef('public.is_invora_test_account(uuid)'::regprocedure)
      NOT LIKE '%admin@invora.sn%'
    AND pg_get_functiondef('public.is_invora_test_account(uuid)'::regprocedure)
      NOT LIKE '%jobcorsor%'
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
scanner_seats AS (
  SELECT
    'SCANNER_SEAT_TARIFF'::text AS test_id,
    EXISTS (
      SELECT 1 FROM public.scanner_seat_tariff(FALSE) t
      WHERE t.amount_fcfa = 1000 AND t.credits = 1
    )
    AND EXISTS (
      SELECT 1 FROM public.scanner_seat_tariff(TRUE) t
      WHERE t.amount_fcfa = 2000 AND t.credits = 1
    )
    AS ok
),
scanner_rpc AS (
  SELECT
    'SCANNER_RPC_USES_TARIFF'::text AS test_id,
    pg_get_functiondef(
      'public.register_security_member(uuid, text, text, text, text, text, integer)'::regprocedure
    ) LIKE '%scanner_seat_tariff%'
    AS ok
),
venue_keeps_ticket AS (
  SELECT
    'VENUE_KEEPS_TICKET'::text AS test_id,
    public.calculate_venue_commission(10000) = 0
      AND public.calculate_venue_net(10000) = 10000
      AND public.calculate_invora_gross(10000) = 1000
      AND public.calculate_visitor_fee(5000) = 500
      AND public.calculate_venue_net(5000) = 5000
      AND COALESCE((public.get_pricing_constants()->>'venueCommissionRate')::NUMERIC, 1) = 0
      AND pg_get_functiondef('public.calculate_venue_commission(integer)'::regprocedure) NOT LIKE '%* 4%'
    AS ok
),
brief_fee AS (
  SELECT
    'BRIEF_FEE_ONCE'::text AS test_id,
    public.brief_order_fee_fcfa() = 2000
      AND COALESCE((public.get_pricing_constants()->>'briefOrderFeeFcfa')::INTEGER, -1) = 2000
      AND pg_get_functiondef('public.process_paytech_credit_webhook(text, text, text, text, integer, jsonb, boolean)'::regprocedure)
        LIKE '%brief_order_fee%'
      AND pg_get_functiondef('public.process_paytech_credit_webhook(text, text, text, text, integer, jsonb, boolean)'::regprocedure)
        LIKE '%creditsAdded'', 0%'
    AS ok
),
referral_edges AS (
  SELECT
    'REFERRAL_CREDIT_EDGES'::text AS test_id,
    public.referral_discount_bps(15) = 500
      AND public.referral_discount_bps(99) = 500
      AND public.referral_discount_bps(100) = 700
      AND public.referral_discount_bps(300) = 700
      AND public.referral_discount_bps(301) = 1000
      AND public.referral_commission_bps(15) = 900
      AND public.referral_commission_bps(16) = 1100
      AND public.referral_commission_bps(31) = 1300
      AND public.referral_commission_bps(99) = 1300
      AND public.referral_commission_bps(100) = 2000
      AND public.referral_commission_bps(150) = 2000
      AND public.referral_commission_bps(151) = 2200
      AND public.referral_commission_bps(300) = 2200
      AND public.referral_commission_bps(301) = 2400
      AND public.referral_commission_bps(500) = 2400
      AND public.referral_commission_bps(501) = 2600
      AND public.calculate_partner_commission_vendre(10000) = 0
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
  UNION ALL SELECT * FROM partner_vendre_zero
  UNION ALL SELECT * FROM test_account_qa_only
  UNION ALL SELECT * FROM approval_plan
  UNION ALL SELECT * FROM scanner_seats
  UNION ALL SELECT * FROM scanner_rpc
  UNION ALL SELECT * FROM venue_keeps_ticket
  UNION ALL SELECT * FROM brief_fee
  UNION ALL SELECT * FROM referral_edges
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
