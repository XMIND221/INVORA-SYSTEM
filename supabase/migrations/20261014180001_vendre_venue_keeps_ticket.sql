-- VENDRE : l'établissement conserve 100 % du prix du billet.
-- Les frais visiteur restent à 10 %. INVORA ne prélève plus 4 % sur le billet.
-- Les règlements déjà figés dans finance_settlements ne sont pas réécrits.
-- Création rapide : 2 000 FCFA une fois par événement, hors solde de crédits.

-- ─────────────────────────────────────────────────────────────────────────
-- 1) Calculs actifs — commission lieu = 0
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.calculate_venue_commission(p_ticket_price_fcfa INTEGER)
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT 0;
$$;

COMMENT ON FUNCTION public.calculate_venue_commission(INTEGER) IS
  'Toujours 0. L''établissement conserve 100 % du prix. Les ventes déjà soldées gardent leur snapshot.';

CREATE OR REPLACE FUNCTION public.calculate_venue_net(p_ticket_price_fcfa INTEGER)
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_ticket_price_fcfa IS NULL OR p_ticket_price_fcfa <= 0 THEN 0
    ELSE p_ticket_price_fcfa
  END;
$$;

CREATE OR REPLACE FUNCTION public.calculate_invora_gross(p_ticket_price_fcfa INTEGER)
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT public.calculate_visitor_fee(p_ticket_price_fcfa);
$$;

COMMENT ON FUNCTION public.calculate_invora_gross(INTEGER) IS
  'Revenu brut INVORA = frais de service visiteur (10 %). PayTech est déduit ensuite, jamais du net lieu.';

CREATE OR REPLACE FUNCTION public.calculate_invora_commission(
  p_price_fcfa INTEGER,
  p_event_id UUID DEFAULT NULL
)
RETURNS TABLE (
  price_fcfa INTEGER,
  commission_fcfa INTEGER,
  organizer_net_fcfa INTEGER,
  currency TEXT,
  plan_code TEXT,
  commission_rate NUMERIC
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_organizer_id UUID;
  v_plan public.professional_plans;
BEGIN
  IF p_price_fcfa IS NULL OR p_price_fcfa < 0 THEN
    RAISE EXCEPTION 'invalid_price';
  END IF;

  IF p_event_id IS NOT NULL THEN
    SELECT organizer_id INTO v_organizer_id FROM public.events WHERE id = p_event_id;
  END IF;

  IF v_organizer_id IS NOT NULL THEN
    v_plan := public.get_organizer_plan(v_organizer_id);
  ELSE
    SELECT * INTO v_plan FROM public.professional_plans WHERE code = 'pro';
  END IF;

  RETURN QUERY
  SELECT
    p_price_fcfa,
    public.calculate_venue_commission(p_price_fcfa),
    public.calculate_venue_net(p_price_fcfa),
    'XOF'::TEXT,
    v_plan.code,
    0::NUMERIC;
END;
$$;

CREATE OR REPLACE FUNCTION public.calculate_vendre_commission_breakdown(
  p_ticket_price_fcfa INTEGER,
  p_event_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_venue_commission INTEGER;
  v_organizer_net INTEGER;
  v_visitor_fee INTEGER;
  v_gross_amount INTEGER;
  v_invora_gross INTEGER;
  v_plan_code TEXT;
BEGIN
  IF p_ticket_price_fcfa IS NULL OR p_ticket_price_fcfa < 0 THEN
    RAISE EXCEPTION 'invalid_price';
  END IF;

  SELECT plan_code
  INTO v_plan_code
  FROM public.calculate_invora_commission(p_ticket_price_fcfa, p_event_id);

  v_venue_commission := public.calculate_venue_commission(p_ticket_price_fcfa);
  v_organizer_net := public.calculate_venue_net(p_ticket_price_fcfa);
  v_visitor_fee := public.calculate_visitor_fee(p_ticket_price_fcfa);
  v_gross_amount := public.calculate_visitor_total(p_ticket_price_fcfa);
  v_invora_gross := public.calculate_invora_gross(p_ticket_price_fcfa);

  RETURN jsonb_build_object(
    'ticketPriceFcfa', p_ticket_price_fcfa,
    'visitorFeeFcfa', v_visitor_fee,
    'visitorTotalFcfa', v_gross_amount,
    'venueCommissionFcfa', v_venue_commission,
    'venueNetFcfa', v_organizer_net,
    'grossAmountFcfa', v_gross_amount,
    'invoraGrossFcfa', v_invora_gross,
    'partnerFcfa', 0,
    'invoraNetFcfa', v_invora_gross,
    'invoraNetIsProvisional', true,
    'paytechBorneBy', 'invora',
    'organizerNetFcfa', v_organizer_net,
    'paytechFeeFcfa', NULL,
    'venueAmountFcfa', v_organizer_net,
    'planCode', COALESCE(v_plan_code, 'pro'),
    'commissionRate', 0,
    'professionalPackFcfa', 0,
    'pricingVersion', 'vendre-v3',
    'commissionVersion', 'referral-credits-v1',
    'currency', 'XOF'
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.calculate_vendre_pricing_quote(
  p_price_fcfa INTEGER,
  p_quantity INTEGER DEFAULT 1,
  p_event_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  v_breakdown JSONB;
  v_qty INTEGER := GREATEST(COALESCE(p_quantity, 1), 1);
  v_visitor_fee INTEGER;
  v_gross INTEGER;
  v_venue_commission INTEGER;
  v_venue_net INTEGER;
  v_invora_gross INTEGER;
BEGIN
  IF p_quantity IS NOT NULL AND p_quantity < 1 THEN
    RAISE EXCEPTION 'invalid_quantity';
  END IF;
  IF v_qty > 100000 THEN
    RAISE EXCEPTION 'invalid_quantity';
  END IF;

  v_breakdown := public.calculate_vendre_commission_breakdown(p_price_fcfa, p_event_id);
  v_visitor_fee := (v_breakdown->>'visitorFeeFcfa')::INTEGER;
  v_gross := (v_breakdown->>'grossAmountFcfa')::INTEGER;
  v_venue_commission := (v_breakdown->>'venueCommissionFcfa')::INTEGER;
  v_venue_net := (v_breakdown->>'venueNetFcfa')::INTEGER;
  v_invora_gross := (v_breakdown->>'invoraGrossFcfa')::INTEGER;

  RETURN jsonb_build_object(
    'priceFcfa', p_price_fcfa,
    'visitorFeeFcfa', v_visitor_fee,
    'visitorTotalFcfa', v_gross,
    'totalPerTicketFcfa', v_gross,
    'quantity', v_qty,
    'clientTotalFcfa', v_gross * v_qty,
    'venueCommissionFcfa', v_venue_commission,
    'venueNetFcfa', v_venue_net,
    'invoraGrossFcfa', v_invora_gross,
    'commissionFcfa', v_invora_gross * v_qty,
    'organizerNetFcfa', v_venue_net * v_qty,
    'commissionPerTicketFcfa', v_invora_gross,
    'partnerCommissionPerTicketFcfa', (v_breakdown->>'partnerFcfa')::INTEGER,
    'invoraNetPerTicketFcfa', (v_breakdown->>'invoraNetFcfa')::INTEGER,
    'planCode', v_breakdown->>'planCode',
    'commissionRate', (v_breakdown->>'commissionRate')::NUMERIC,
    'pricingVersion', v_breakdown->>'pricingVersion',
    'commissionVersion', v_breakdown->>'commissionVersion',
    'currency', 'XOF'
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.get_pricing_constants()
RETURNS JSONB
LANGUAGE sql
STABLE
AS $$
  SELECT jsonb_build_object(
    'inviterPricingVersion', 'inviter-v2',
    'vendrePricingVersion', 'vendre-v3',
    'professionalPackFcfa', 0,
    'visitorFeeRate', 0.10,
    'venueCommissionRate', 0,
    'partnerTicketFcfa', 0,
    'briefOrderFeeFcfa', 2000,
    'paytechBorneBy', 'invora',
    'currency', 'XOF',
    'paytechMode', 'test'
  );
$$;

UPDATE public.professional_plans
SET commission_rate = 0
WHERE code = 'pro' AND commission_rate <> 0;

UPDATE public.pricing_versions
SET is_active = FALSE, effective_to = COALESCE(effective_to, NOW())
WHERE version_code = 'vendre-v2' AND is_active = TRUE;

INSERT INTO public.pricing_versions (version_code, universe, grid, is_active)
VALUES (
  'vendre-v3',
  'vendre',
  jsonb_build_object(
    'visitorFeeRate', 0.10,
    'venueCommissionRate', 0,
    'venueKeepsRate', 1,
    'professionalPackFcfa', 0,
    'partnerTicketFcfa', 0,
    'paytechBorneBy', 'invora',
    'rounding', 'round_integer_fcfa'
  ),
  TRUE
)
ON CONFLICT (version_code) DO UPDATE SET
  grid = EXCLUDED.grid,
  is_active = TRUE,
  effective_to = NULL;

-- Les nouveaux settlements portent vendre-v3 seulement si le snapshot
-- n'a pas déjà la commission 4 % (commission > frais visiteur).
CREATE OR REPLACE FUNCTION public.freeze_finance_settlement(p_transaction_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tx public.transactions%ROWTYPE;
  v_attempt public.payment_attempts%ROWTYPE;
  v_settlement_id UUID;
  v_gross INTEGER;
  v_invora INTEGER;
  v_partner INTEGER;
  v_organizer_net INTEGER;
  v_invora_net INTEGER;
  v_universe public.finance_universe;
  v_pricing_version TEXT;
  v_commission_version TEXT;
  v_unit_price INTEGER;
  v_qty INTEGER;
  v_campaign_code TEXT;
  v_ticket_price_fcfa INTEGER;
  v_visitor_fee_fcfa INTEGER;
  v_paytech_fee_fcfa INTEGER;
  v_venue_amount_fcfa INTEGER;
  v_plan_code TEXT;
  v_breakdown JSONB;
BEGIN
  SELECT * INTO v_tx FROM public.transactions WHERE id = p_transaction_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'transaction_not_found'; END IF;
  IF v_tx.payment_status <> 'paid' THEN
    RAISE EXCEPTION 'payment_not_paid';
  END IF;

  SELECT * INTO v_attempt FROM public.payment_attempts
  WHERE transaction_id = p_transaction_id AND payment_status = 'paid'
  ORDER BY paid_at DESC NULLS LAST LIMIT 1;

  v_gross := COALESCE(v_tx.gross_fcfa, v_tx.amount_cents);
  v_universe := COALESCE(v_tx.universe, 'vendre'::public.finance_universe);
  v_qty := GREATEST(COALESCE(v_tx.quantity, 1), 1);
  v_ticket_price_fcfa := COALESCE(v_tx.ticket_price_fcfa, v_gross);
  v_visitor_fee_fcfa := COALESCE(v_tx.visitor_fee_fcfa, 0);
  v_paytech_fee_fcfa := v_tx.paytech_fee_fcfa;
  v_plan_code := v_tx.plan_code_snapshot;

  IF v_universe = 'inviter' THEN
    v_invora := v_gross;
    v_organizer_net := 0;
    v_pricing_version := 'inviter-v2';
    v_commission_version := 'partner-inviter-v1';

    UPDATE public.transactions
    SET commission_fcfa = v_invora,
        organizer_net_fcfa = 0,
        universe = 'inviter'
    WHERE id = p_transaction_id;

    v_campaign_code := COALESCE(v_attempt.metadata->>'campaign_code', v_attempt.metadata->>'campaignCode');
    IF v_campaign_code IS NOT NULL AND v_campaign_code <> '' THEN
      PERFORM public.record_partner_conversion(
        v_campaign_code,
        'inviter_batch',
        p_transaction_id,
        COALESCE((v_attempt.metadata->>'quantity')::INTEGER, v_qty),
        p_transaction_id,
        'inviter_payment'
      );
    END IF;

    SELECT COALESCE(SUM(commission_fcfa), 0)::INTEGER INTO v_partner
    FROM public.partner_commission_ledger
    WHERE transaction_id = p_transaction_id;

    v_invora_net := GREATEST(v_invora - COALESCE(v_paytech_fee_fcfa, 0) - v_partner, 0);
  ELSE
    v_unit_price := COALESCE(
      (SELECT tt.price_cents FROM public.ticket_types tt WHERE tt.id = v_tx.ticket_type_id),
      CASE WHEN v_qty > 0 THEN v_ticket_price_fcfa / v_qty ELSE v_ticket_price_fcfa END
    );
    v_breakdown := public.calculate_vendre_commission_breakdown(v_unit_price, v_tx.event_id);
    v_invora := COALESCE(v_tx.commission_fcfa, (v_breakdown->>'invoraGrossFcfa')::INTEGER * v_qty);
    v_organizer_net := COALESCE(
      v_tx.organizer_net_fcfa,
      (v_breakdown->>'organizerNetFcfa')::INTEGER * v_qty
    );
    -- Snapshot 4 % déjà écrit sur la transaction : on ne le recalcule pas.
    IF v_tx.commission_fcfa IS NOT NULL AND v_tx.commission_fcfa > COALESCE(v_tx.visitor_fee_fcfa, 0) THEN
      v_pricing_version := 'vendre-v2';
    ELSE
      v_pricing_version := 'vendre-v3';
    END IF;
    v_commission_version := 'referral-credits-v1';
    v_partner := 0;
    v_invora_net := GREATEST(v_invora - COALESCE(v_paytech_fee_fcfa, 0), 0);
  END IF;

  v_venue_amount_fcfa := v_organizer_net;

  INSERT INTO public.finance_settlements (
    transaction_id,
    event_id,
    universe,
    gross_fcfa,
    invora_commission_fcfa,
    partner_commission_fcfa,
    organizer_net_fcfa,
    invora_net_fcfa,
    reference_code,
    payment_status,
    pricing_version,
    commission_version,
    ticket_price_fcfa,
    visitor_fee_fcfa,
    paytech_fee_fcfa,
    venue_amount_fcfa,
    plan_code_snapshot
  ) VALUES (
    v_tx.id,
    v_tx.event_id,
    v_universe,
    v_gross,
    v_invora,
    v_partner,
    v_organizer_net,
    v_invora_net,
    v_tx.reference_code,
    v_tx.payment_status,
    v_pricing_version,
    v_commission_version,
    v_ticket_price_fcfa,
    v_visitor_fee_fcfa,
    v_paytech_fee_fcfa,
    v_venue_amount_fcfa,
    v_plan_code
  )
  ON CONFLICT (transaction_id) DO NOTHING
  RETURNING id INTO v_settlement_id;

  IF v_settlement_id IS NULL THEN
    SELECT id INTO v_settlement_id FROM public.finance_settlements WHERE transaction_id = p_transaction_id;
    RETURN v_settlement_id;
  END IF;

  RETURN v_settlement_id;
END;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 2) Création rapide — 2 000 FCFA une fois, sans crédit wallet
-- ─────────────────────────────────────────────────────────────────────────

DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT con.conname
    FROM pg_constraint con
    WHERE con.conrelid = 'public.payment_transactions'::regclass
      AND con.contype = 'c'
      AND pg_get_constraintdef(con.oid) ILIKE '%credits%'
  LOOP
    EXECUTE format('ALTER TABLE public.payment_transactions DROP CONSTRAINT %I', r.conname);
  END LOOP;
END $$;

ALTER TABLE public.payment_transactions
  ADD CONSTRAINT payment_transactions_credits_check
  CHECK (
    credits > 0
    OR COALESCE(metadata->>'kind', '') = 'brief_order_fee'
  );

CREATE OR REPLACE FUNCTION public.brief_order_fee_fcfa()
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT 2000;
$$;

COMMENT ON FUNCTION public.brief_order_fee_fcfa() IS
  'Frais fixes de création rapide. Une fois par événement, jamais multipliés par les invitations.';

CREATE TABLE IF NOT EXISTS public.brief_order_fees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL UNIQUE REFERENCES public.events (id) ON DELETE CASCADE,
  organizer_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  amount_fcfa INTEGER NOT NULL DEFAULT 2000 CHECK (amount_fcfa = 2000),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid')),
  payment_transaction_id UUID UNIQUE REFERENCES public.payment_transactions (id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  paid_at TIMESTAMPTZ
);

ALTER TABLE public.brief_order_fees ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS brief_order_fees_select_own ON public.brief_order_fees;
CREATE POLICY brief_order_fees_select_own ON public.brief_order_fees
  FOR SELECT TO authenticated
  USING (organizer_id = auth.uid());

CREATE OR REPLACE FUNCTION public.create_brief_order_fee_checkout(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_owner UUID;
  v_fee public.brief_order_fees%ROWTYPE;
  v_tx public.payment_transactions%ROWTYPE;
  v_tx_id UUID;
  v_ref TEXT;
  v_amount INTEGER := public.brief_order_fee_fcfa();
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  IF p_event_id IS NULL THEN RAISE EXCEPTION 'event_required'; END IF;

  SELECT organizer_id INTO v_owner FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'event_not_found'; END IF;
  IF v_owner <> v_user THEN RAISE EXCEPTION 'not_event_owner'; END IF;

  INSERT INTO public.brief_order_fees (event_id, organizer_id, amount_fcfa)
  VALUES (p_event_id, v_user, v_amount)
  ON CONFLICT (event_id) DO NOTHING;

  SELECT * INTO v_fee FROM public.brief_order_fees WHERE event_id = p_event_id FOR UPDATE;
  IF v_fee.status = 'paid' THEN
    RETURN jsonb_build_object(
      'alreadyPaid', TRUE,
      'paymentTransactionId', v_fee.payment_transaction_id,
      'amountFcfa', v_fee.amount_fcfa,
      'credits', 0,
      'packLabel', 'Frais de création rapide'
    );
  END IF;

  IF v_fee.payment_transaction_id IS NOT NULL THEN
    SELECT * INTO v_tx FROM public.payment_transactions WHERE id = v_fee.payment_transaction_id FOR UPDATE;
    IF FOUND AND v_tx.status = 'completed' THEN
      UPDATE public.brief_order_fees
      SET status = 'paid', paid_at = COALESCE(paid_at, v_tx.paid_at, NOW())
      WHERE id = v_fee.id AND status <> 'paid';
      RETURN jsonb_build_object(
        'alreadyPaid', TRUE,
        'paymentTransactionId', v_tx.id,
        'refCommand', v_tx.ref_command,
        'amountFcfa', v_tx.amount_fcfa,
        'credits', 0,
        'packLabel', 'Frais de création rapide'
      );
    END IF;
    IF FOUND AND v_tx.status IN ('pending', 'processing') THEN
      RETURN jsonb_build_object(
        'alreadyPaid', FALSE,
        'paymentTransactionId', v_tx.id,
        'refCommand', v_tx.ref_command,
        'amountFcfa', v_tx.amount_fcfa,
        'credits', 0,
        'packLabel', 'Frais de création rapide'
      );
    END IF;
  END IF;

  v_ref := 'INVORA-BRIEF-' || replace(gen_random_uuid()::TEXT, '-', '');
  INSERT INTO public.payment_transactions (
    user_id, provider_id, credit_pack_id, credits, amount_fcfa,
    currency, ref_command, status, metadata
  ) VALUES (
    v_user, 'paytech', NULL, 0, v_amount, 'XOF', v_ref, 'pending',
    jsonb_build_object(
      'kind', 'brief_order_fee',
      'eventId', p_event_id,
      'pack_label', 'Frais de création rapide',
      'pricingVersion', 'brief-fee-v1'
    )
  )
  RETURNING id INTO v_tx_id;

  UPDATE public.brief_order_fees
  SET payment_transaction_id = v_tx_id
  WHERE id = v_fee.id;

  RETURN jsonb_build_object(
    'alreadyPaid', FALSE,
    'paymentTransactionId', v_tx_id,
    'refCommand', v_ref,
    'amountFcfa', v_amount,
    'credits', 0,
    'packLabel', 'Frais de création rapide'
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_brief_order_fee_checkout(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_brief_order_fee_checkout(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.brief_order_fee_fcfa() TO anon, authenticated, service_role;

-- Webhook crédits : un frais brief ne crédite pas le wallet et ne crée pas de commission parrain.
CREATE OR REPLACE FUNCTION public.process_paytech_credit_webhook(
  p_provider_event_id TEXT,
  p_event_type TEXT,
  p_ref_command TEXT,
  p_provider_token TEXT,
  p_amount_fcfa INTEGER,
  p_payload JSONB,
  p_allow_test_amount BOOLEAN DEFAULT FALSE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_webhook_id UUID;
  v_tx public.payment_transactions%ROWTYPE;
  v_wallet public.credit_wallets%ROWTYPE;
  v_new_balance INTEGER;
  v_credit_tx_id UUID;
  v_payment_method TEXT;
  v_amount_ok BOOLEAN;
  v_test_meta JSONB := '{}'::jsonb;
  v_brief BOOLEAN;
BEGIN
  IF p_provider_event_id IS NULL OR trim(p_provider_event_id) = '' THEN
    RAISE EXCEPTION 'provider_event_id_required';
  END IF;

  v_payment_method := COALESCE(
    NULLIF(trim(p_payload->>'payment_method'), ''),
    NULLIF(trim(p_payload->>'payment_type'), ''),
    'PayTech'
  );

  INSERT INTO public.payment_webhooks (
    provider_id, provider_event_id, event_type, payload, processing_status
  ) VALUES (
    'paytech', p_provider_event_id, p_event_type, COALESCE(p_payload, '{}'::JSONB), 'processing'
  )
  ON CONFLICT (provider_id, provider_event_id) DO NOTHING
  RETURNING id INTO v_webhook_id;

  IF v_webhook_id IS NULL THEN
    RETURN jsonb_build_object('duplicate', TRUE, 'status', 'ignored');
  END IF;

  SELECT * INTO v_tx FROM public.payment_transactions WHERE ref_command = p_ref_command FOR UPDATE;

  IF NOT FOUND THEN
    UPDATE public.payment_webhooks
    SET processing_status = 'failed', last_error = 'payment_transaction_not_found', processed_at = NOW()
    WHERE provider_id = 'paytech' AND provider_event_id = p_provider_event_id;
    RAISE EXCEPTION 'payment_transaction_not_found';
  END IF;

  UPDATE public.payment_webhooks SET payment_transaction_id = v_tx.id WHERE id = v_webhook_id;

  v_brief := COALESCE(v_tx.metadata->>'kind', '') = 'brief_order_fee';

  IF p_event_type = 'sale_canceled' THEN
    UPDATE public.payment_transactions
    SET status = 'cancelled', failed_at = NOW(), updated_at = NOW(),
        provider_token = COALESCE(p_provider_token, provider_token),
        metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object('payment_method', v_payment_method)
    WHERE id = v_tx.id AND status IN ('pending', 'processing');
    IF NOT v_brief THEN
      PERFORM public.referral_cancel_credit_purchase(v_tx.id);
    END IF;
    UPDATE public.payment_webhooks SET processing_status = 'processed', processed_at = NOW() WHERE id = v_webhook_id;
    RETURN jsonb_build_object('status', 'cancelled', 'paymentTransactionId', v_tx.id, 'briefOrderFee', v_brief);
  END IF;

  IF p_event_type IN ('sale_failed', 'payment_failed') THEN
    UPDATE public.payment_transactions
    SET status = 'failed', failed_at = NOW(), updated_at = NOW(),
        provider_token = COALESCE(p_provider_token, provider_token),
        metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object('payment_method', v_payment_method)
    WHERE id = v_tx.id AND status IN ('pending', 'processing');
    IF NOT v_brief THEN
      PERFORM public.referral_cancel_credit_purchase(v_tx.id);
    END IF;
    UPDATE public.payment_webhooks SET processing_status = 'processed', processed_at = NOW() WHERE id = v_webhook_id;
    RETURN jsonb_build_object('status', 'failed', 'paymentTransactionId', v_tx.id, 'briefOrderFee', v_brief);
  END IF;

  IF p_event_type <> 'sale_complete' THEN
    UPDATE public.payment_webhooks SET processing_status = 'ignored', processed_at = NOW() WHERE id = v_webhook_id;
    RETURN jsonb_build_object('status', 'ignored', 'eventType', p_event_type);
  END IF;

  IF v_tx.status = 'completed' THEN
    UPDATE public.payment_webhooks SET processing_status = 'processed', processed_at = NOW() WHERE id = v_webhook_id;
    RETURN jsonb_build_object(
      'status', 'already_completed',
      'paymentTransactionId', v_tx.id,
      'creditsAdded', CASE WHEN v_brief THEN 0 ELSE v_tx.credits END,
      'briefOrderFee', v_brief
    );
  END IF;

  v_amount_ok := p_amount_fcfa IS NULL OR p_amount_fcfa = v_tx.amount_fcfa;

  IF NOT v_amount_ok AND p_allow_test_amount THEN
    IF p_amount_fcfa IS NOT NULL AND p_amount_fcfa BETWEEN 100 AND 150 AND v_tx.amount_fcfa > 150 THEN
      v_amount_ok := TRUE;
      v_test_meta := jsonb_build_object(
        'paytech_test_mode', TRUE,
        'paytech_charged_fcfa', p_amount_fcfa,
        'paytech_expected_fcfa', v_tx.amount_fcfa
      );
    END IF;
  END IF;

  IF NOT v_amount_ok THEN
    UPDATE public.payment_webhooks
    SET processing_status = 'failed', last_error = 'amount_mismatch', processed_at = NOW()
    WHERE id = v_webhook_id;
    RAISE EXCEPTION 'amount_mismatch';
  END IF;

  UPDATE public.payment_transactions
  SET status = 'completed', paid_at = NOW(),
      provider_token = COALESCE(p_provider_token, provider_token),
      updated_at = NOW(),
      metadata = COALESCE(metadata, '{}'::jsonb)
        || jsonb_build_object('payment_method', v_payment_method)
        || v_test_meta
  WHERE id = v_tx.id;

  SELECT * INTO v_tx FROM public.payment_transactions WHERE id = v_tx.id;

  IF v_brief THEN
    UPDATE public.brief_order_fees
    SET status = 'paid', paid_at = NOW()
    WHERE payment_transaction_id = v_tx.id
      AND status <> 'paid';

    UPDATE public.payment_webhooks SET processing_status = 'processed', processed_at = NOW() WHERE id = v_webhook_id;

    RETURN jsonb_build_object(
      'status', 'completed',
      'paymentTransactionId', v_tx.id,
      'creditsAdded', 0,
      'briefOrderFee', TRUE,
      'testMode', (v_test_meta <> '{}'::jsonb)
    );
  END IF;

  INSERT INTO public.credit_wallets (user_id, balance)
  VALUES (v_tx.user_id, v_tx.credits)
  ON CONFLICT (user_id) DO UPDATE
  SET balance = public.credit_wallets.balance + EXCLUDED.balance, updated_at = NOW()
  RETURNING * INTO v_wallet;

  v_new_balance := v_wallet.balance;

  INSERT INTO public.credit_transactions (
    user_id, tx_type, credits, balance_after, reference_type, reference_id, metadata
  ) VALUES (
    v_tx.user_id, 'purchase', v_tx.credits, v_new_balance, 'payment_transaction', v_tx.id,
    jsonb_build_object('ref_command', v_tx.ref_command, 'provider', 'paytech', 'payment_method', v_payment_method) || v_test_meta
  )
  RETURNING id INTO v_credit_tx_id;

  PERFORM public.referral_settle_credit_purchase(v_tx);

  UPDATE public.payment_webhooks SET processing_status = 'processed', processed_at = NOW() WHERE id = v_webhook_id;

  RETURN jsonb_build_object(
    'status', 'completed',
    'paymentTransactionId', v_tx.id,
    'creditsAdded', v_tx.credits,
    'balance', v_new_balance,
    'creditTransactionId', v_credit_tx_id,
    'briefOrderFee', FALSE,
    'testMode', (v_test_meta <> '{}'::jsonb)
  );
END;
$$;
