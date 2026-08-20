-- PRICING COHERENCE — INVITER quantity-flat + VENDRE 10%/4% + pack pro unique
--
-- Ne modifie aucune migration déjà appliquée.
-- Ne touche PAS calculate_partner_commission_inviter / _vendre ni commission_versions.

-- ─────────────────────────────────────────────────────────────────────────
-- 1) Versions documentaires (les RPC ne lisent pas cette table)
-- ─────────────────────────────────────────────────────────────────────────

UPDATE public.pricing_versions
SET is_active = FALSE, effective_to = COALESCE(effective_to, NOW())
WHERE version_code IN ('inviter-v1', 'vendre-v1') AND is_active = TRUE;

INSERT INTO public.pricing_versions (version_code, universe, grid, is_active)
VALUES
  (
    'inviter-v2',
    'inviter',
    jsonb_build_object(
      'model', 'quantity_flat',
      'rule', 'total = quantity × unit_price_for_quantity(quantity)',
      'tiers', jsonb_build_array(
        jsonb_build_object('min', 1, 'max', 15, 'unitFcfa', 950),
        jsonb_build_object('min', 16, 'max', 30, 'unitFcfa', 900),
        jsonb_build_object('min', 31, 'max', 99, 'unitFcfa', 850),
        jsonb_build_object('min', 100, 'max', 150, 'unitFcfa', 750),
        jsonb_build_object('min', 151, 'max', 300, 'unitFcfa', 650),
        jsonb_build_object('min', 301, 'max', 500, 'unitFcfa', 550),
        jsonb_build_object('min', 501, 'max', NULL, 'unitFcfa', 300)
      )
    ),
    TRUE
  ),
  (
    'vendre-v2',
    'vendre',
    jsonb_build_object(
      'visitorFeeRate', 0.10,
      'venueCommissionRate', 0.04,
      'professionalPackFcfa', 30000,
      'rounding', 'round_integer_fcfa'
    ),
    TRUE
  )
ON CONFLICT (version_code) DO UPDATE SET
  grid = EXCLUDED.grid,
  is_active = TRUE,
  effective_to = NULL;

-- ─────────────────────────────────────────────────────────────────────────
-- 2) INVITER — source unique : palier de la quantité de commande
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.inviter_unit_price_for_quantity(p_quantity INTEGER)
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_quantity IS NULL OR p_quantity < 1 THEN 0
    WHEN p_quantity >= 501 THEN 300
    WHEN p_quantity >= 301 THEN 550
    WHEN p_quantity >= 151 THEN 650
    WHEN p_quantity >= 100 THEN 750
    WHEN p_quantity >= 31 THEN 850
    WHEN p_quantity >= 16 THEN 900
    ELSE 950
  END;
$$;

CREATE OR REPLACE FUNCTION public.inviter_total(p_quantity INTEGER)
RETURNS INTEGER
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v_qty INTEGER := COALESCE(p_quantity, 0);
BEGIN
  IF v_qty < 1 THEN
    RETURN 0;
  END IF;
  IF v_qty > 100000 THEN
    RAISE EXCEPTION 'invalid_quantity';
  END IF;
  RETURN v_qty * public.inviter_unit_price_for_quantity(v_qty);
END;
$$;

-- Signature conservée. L'argument est désormais la quantité de commande,
-- plus un rang d'accès cumulé. Les appels existants restent valides.
CREATE OR REPLACE FUNCTION public.calculate_inviter_unit_price(p_access_index INTEGER)
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT public.inviter_unit_price_for_quantity(p_access_index);
$$;

CREATE OR REPLACE FUNCTION public.inviter_tier_label(p_access_index INTEGER)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_access_index IS NULL OR p_access_index < 1 THEN '—'
    WHEN p_access_index >= 501 THEN '501+'
    WHEN p_access_index >= 301 THEN '301–500'
    WHEN p_access_index >= 151 THEN '151–300'
    WHEN p_access_index >= 100 THEN '100–150'
    WHEN p_access_index >= 31 THEN '31–99'
    WHEN p_access_index >= 16 THEN '16–30'
    ELSE '1–15'
  END;
$$;

CREATE OR REPLACE FUNCTION public.inviter_next_threshold(p_after_index INTEGER)
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_after_index IS NULL OR p_after_index < 1 THEN 1
    WHEN p_after_index < 15 THEN 16
    WHEN p_after_index < 30 THEN 31
    WHEN p_after_index < 99 THEN 100
    WHEN p_after_index < 150 THEN 151
    WHEN p_after_index < 300 THEN 301
    WHEN p_after_index < 500 THEN 501
    ELSE NULL
  END;
$$;

CREATE OR REPLACE FUNCTION public.inviter_next_tier_hint(p_next_index INTEGER)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v_th INTEGER;
  v_price INTEGER;
  v_until INTEGER;
BEGIN
  v_th := public.inviter_next_threshold(p_next_index);
  IF v_th IS NULL THEN RETURN NULL; END IF;
  v_until := v_th - GREATEST(COALESCE(p_next_index, 0), 0);
  v_price := public.inviter_unit_price_for_quantity(v_th);
  IF v_until <= 0 THEN RETURN NULL; END IF;
  RETURN format('Encore %s accès pour débloquer %s FCFA.', v_until, v_price);
END;
$$;

CREATE OR REPLACE FUNCTION public.calculate_inviter_pricing_quote(
  p_quantity INTEGER,
  p_existing_count INTEGER DEFAULT 0
)
RETURNS JSONB
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v_qty INTEGER := COALESCE(p_quantity, 0);
  v_existing INTEGER := GREATEST(COALESCE(p_existing_count, 0), 0);
  v_unit INTEGER;
  v_total INTEGER;
  v_next_threshold INTEGER;
  v_next_price INTEGER;
  v_until INTEGER;
BEGIN
  IF v_qty > 100000 THEN
    RAISE EXCEPTION 'invalid_quantity';
  END IF;
  IF v_qty < 1 THEN
    RETURN jsonb_build_object(
      'quantity', GREATEST(v_qty, 0),
      'existingCount', v_existing,
      'totalFcfa', 0,
      'unitPriceFcfa', 0,
      'averageUnitFcfa', 0,
      'tierLabel', public.inviter_tier_label(0),
      'nextTierHint', public.inviter_next_tier_hint(0),
      'currency', 'XOF',
      'pricingVersion', 'inviter-v2',
      'volume', 0,
      'unitPrice', 0,
      'totalAmount', 0
    );
  END IF;

  v_unit := public.inviter_unit_price_for_quantity(v_qty);
  v_total := public.inviter_total(v_qty);
  v_next_threshold := public.inviter_next_threshold(v_qty);
  v_next_price := CASE WHEN v_next_threshold IS NOT NULL
    THEN public.inviter_unit_price_for_quantity(v_next_threshold)
    ELSE NULL END;
  v_until := CASE WHEN v_next_threshold IS NOT NULL
    THEN v_next_threshold - v_qty
    ELSE NULL END;

  RETURN jsonb_build_object(
    'quantity', v_qty,
    'existingCount', v_existing,
    'totalFcfa', v_total,
    'unitPriceFcfa', v_unit,
    'averageUnitFcfa', v_unit,
    'tierLabel', public.inviter_tier_label(v_qty),
    'nextTierHint', CASE
      WHEN v_until IS NOT NULL AND v_until > 0 AND v_next_price IS NOT NULL THEN
        format('Encore %s accès pour débloquer %s FCFA.', v_until, v_next_price)
      ELSE NULL
    END,
    'currency', 'XOF',
    'pricingVersion', 'inviter-v2',
    'volume', v_qty,
    'unitPrice', v_unit,
    'totalAmount', v_total
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.inviter_unit_price_for_quantity(INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.inviter_total(INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.calculate_inviter_unit_price(INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.calculate_inviter_pricing_quote(INTEGER, INTEGER) TO anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- 3) Packs crédits — prix = inviter_total(credits), plus la colonne stockée
-- ─────────────────────────────────────────────────────────────────────────

UPDATE public.credit_packs SET
  price_fcfa = public.inviter_total(credits),
  updated_at = NOW()
WHERE is_active = TRUE;

CREATE OR REPLACE FUNCTION public.list_credit_packs()
RETURNS TABLE (
  id UUID,
  credits INTEGER,
  price_fcfa INTEGER,
  label TEXT,
  description TEXT,
  sort_order INTEGER
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    cp.id,
    cp.credits,
    public.inviter_total(cp.credits),
    cp.label,
    cp.description,
    cp.sort_order
  FROM public.credit_packs cp
  WHERE cp.is_active = TRUE
  ORDER BY cp.sort_order ASC, cp.credits ASC;
$$;

CREATE OR REPLACE FUNCTION public.create_credit_purchase(p_pack_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_pack public.credit_packs%ROWTYPE;
  v_tx_id UUID;
  v_ref TEXT;
  v_amount INTEGER;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  SELECT * INTO v_pack
  FROM public.credit_packs
  WHERE id = p_pack_id AND is_active = TRUE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'credit_pack_not_found';
  END IF;

  v_amount := public.inviter_total(v_pack.credits);
  IF v_amount <= 0 THEN
    RAISE EXCEPTION 'invalid_quantity';
  END IF;

  v_ref := 'INVORA-CR-' || replace(gen_random_uuid()::TEXT, '-', '');

  INSERT INTO public.payment_transactions (
    user_id,
    provider_id,
    credit_pack_id,
    credits,
    amount_fcfa,
    currency,
    ref_command,
    status,
    metadata
  ) VALUES (
    v_user_id,
    'paytech',
    v_pack.id,
    v_pack.credits,
    v_amount,
    'XOF',
    v_ref,
    'pending',
    jsonb_build_object(
      'pack_label', v_pack.label,
      'pricingVersion', 'inviter-v2',
      'unitPriceFcfa', public.inviter_unit_price_for_quantity(v_pack.credits)
    )
  )
  RETURNING id INTO v_tx_id;

  RETURN jsonb_build_object(
    'paymentTransactionId', v_tx_id,
    'refCommand', v_ref,
    'credits', v_pack.credits,
    'amountFcfa', v_amount,
    'currency', 'XOF',
    'packLabel', v_pack.label
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.list_credit_packs() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_credit_purchase(UUID) TO authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- 4) VENDRE — un pack 30 000 F/mois ; commission lieu 4 % ; frais visiteur 10 %
-- ─────────────────────────────────────────────────────────────────────────

UPDATE public.professional_plans
SET
  is_active = FALSE,
  updated_at = NOW()
WHERE code = 'starter';

UPDATE public.professional_plans
SET
  label = 'Pack professionnel',
  monthly_price_fcfa = 30000,
  commission_rate = 0.0400,
  is_active = TRUE,
  updated_at = NOW()
WHERE code = 'pro';

UPDATE public.organizer_subscriptions
SET plan_code = 'pro', updated_at = NOW()
WHERE plan_code = 'starter';

CREATE OR REPLACE FUNCTION public.get_organizer_plan(p_organizer_id UUID)
RETURNS public.professional_plans
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT pp.*
  FROM public.professional_plans pp
  WHERE pp.code = COALESCE(
    (
      SELECT os.plan_code FROM public.organizer_subscriptions os
      WHERE os.organizer_id = p_organizer_id AND os.status = 'active'
    ),
    'pro'
  );
$$;

CREATE OR REPLACE FUNCTION public.set_organizer_professional_plan(p_plan_code TEXT)
RETURNS public.organizer_subscriptions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_row public.organizer_subscriptions;
  v_code TEXT := CASE WHEN p_plan_code = 'starter' THEN 'pro' ELSE p_plan_code END;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.professional_plans WHERE code = v_code AND is_active) THEN
    RAISE EXCEPTION 'invalid_plan_code';
  END IF;

  INSERT INTO public.organizer_subscriptions (organizer_id, plan_code, status)
  VALUES (v_uid, v_code, 'active')
  ON CONFLICT (organizer_id) DO UPDATE SET
    plan_code = EXCLUDED.plan_code,
    status = 'active',
    updated_at = NOW()
  RETURNING * INTO v_row;

  PERFORM public.log_payment_audit(
    'organizer_plan_changed', NULL, NULL, NULL, NULL, v_uid, NULL, NULL,
    NULL, jsonb_build_object('plan_code', v_code)
  );

  RETURN v_row;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_organizer_plan(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_organizer_professional_plan(TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION public.calculate_visitor_fee(p_ticket_price_fcfa INTEGER)
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_ticket_price_fcfa IS NULL OR p_ticket_price_fcfa <= 0 THEN 0
    ELSE ROUND((p_ticket_price_fcfa * 10)::numeric / 100)::INTEGER
  END;
$$;

CREATE OR REPLACE FUNCTION public.calculate_venue_commission(p_ticket_price_fcfa INTEGER)
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_ticket_price_fcfa IS NULL OR p_ticket_price_fcfa <= 0 THEN 0
    ELSE ROUND((p_ticket_price_fcfa * 4)::numeric / 100)::INTEGER
  END;
$$;

CREATE OR REPLACE FUNCTION public.calculate_visitor_total(p_ticket_price_fcfa INTEGER)
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_ticket_price_fcfa IS NULL OR p_ticket_price_fcfa <= 0 THEN 0
    ELSE p_ticket_price_fcfa + public.calculate_visitor_fee(p_ticket_price_fcfa)
  END;
$$;

CREATE OR REPLACE FUNCTION public.calculate_venue_net(p_ticket_price_fcfa INTEGER)
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_ticket_price_fcfa IS NULL OR p_ticket_price_fcfa <= 0 THEN 0
    ELSE p_ticket_price_fcfa - public.calculate_venue_commission(p_ticket_price_fcfa)
  END;
$$;

CREATE OR REPLACE FUNCTION public.calculate_invora_gross(p_ticket_price_fcfa INTEGER)
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_ticket_price_fcfa IS NULL OR p_ticket_price_fcfa <= 0 THEN 0
    ELSE public.calculate_visitor_fee(p_ticket_price_fcfa)
       + public.calculate_venue_commission(p_ticket_price_fcfa)
  END;
$$;

GRANT EXECUTE ON FUNCTION public.calculate_visitor_fee(INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.calculate_venue_commission(INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.calculate_visitor_total(INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.calculate_venue_net(INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.calculate_invora_gross(INTEGER) TO anon, authenticated;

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
  v_commission INTEGER;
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

  v_commission := public.calculate_venue_commission(p_price_fcfa);

  RETURN QUERY
  SELECT
    p_price_fcfa,
    v_commission,
    public.calculate_venue_net(p_price_fcfa),
    'XOF'::TEXT,
    v_plan.code,
    0.0400::NUMERIC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.calculate_invora_commission(INTEGER, UUID) TO anon, authenticated;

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
  v_partner INTEGER;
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
  v_partner := public.calculate_partner_commission_vendre(p_ticket_price_fcfa);

  RETURN jsonb_build_object(
    'ticketPriceFcfa', p_ticket_price_fcfa,
    'visitorFeeFcfa', v_visitor_fee,
    'visitorTotalFcfa', v_gross_amount,
    'venueCommissionFcfa', v_venue_commission,
    'venueNetFcfa', v_organizer_net,
    'grossAmountFcfa', v_gross_amount,
    'invoraGrossFcfa', v_invora_gross,
    'partnerFcfa', v_partner,
    'invoraNetFcfa', GREATEST(v_invora_gross - v_partner, 0),
    'organizerNetFcfa', v_organizer_net,
    'paytechFeeFcfa', NULL,
    'venueAmountFcfa', v_organizer_net,
    'planCode', COALESCE(v_plan_code, 'pro'),
    'commissionRate', 0.0400,
    'pricingVersion', 'vendre-v2',
    'commissionVersion', 'partner-vendre-v1',
    'currency', 'XOF'
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.calculate_vendre_commission_breakdown(INTEGER, UUID) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.calculate_ticket_commission(
  p_ticket_price_fcfa INTEGER,
  p_event_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE sql
STABLE
AS $$
  SELECT public.calculate_vendre_commission_breakdown(p_ticket_price_fcfa, p_event_id);
$$;

GRANT EXECUTE ON FUNCTION public.calculate_ticket_commission(INTEGER, UUID) TO anon, authenticated;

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
    'commissionRate', 0.0400,
    'pricingVersion', v_breakdown->>'pricingVersion',
    'commissionVersion', v_breakdown->>'commissionVersion',
    'currency', 'XOF'
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.calculate_vendre_pricing_quote(INTEGER, INTEGER, UUID) TO anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- 5) Settlement — versions v2 + fallback net = P − 4 % (pas P − 14 %)
-- ─────────────────────────────────────────────────────────────────────────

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
  v_organizer_id UUID;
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

  SELECT organizer_id INTO v_organizer_id FROM public.events WHERE id = v_tx.event_id;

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
    v_pricing_version := 'vendre-v2';
    v_commission_version := 'partner-vendre-v1';

    v_campaign_code := COALESCE(v_attempt.metadata->>'campaign_code', v_attempt.metadata->>'campaignCode');
    IF v_campaign_code IS NOT NULL AND v_campaign_code <> '' THEN
      PERFORM public.attribute_partner_vendre_sale(p_transaction_id, v_campaign_code, v_unit_price);
    END IF;
  END IF;

  SELECT COALESCE(SUM(commission_fcfa), 0)::INTEGER INTO v_partner
  FROM public.partner_commission_ledger
  WHERE transaction_id = p_transaction_id;

  v_invora_net := GREATEST(v_invora - v_partner, 0);

  v_venue_amount_fcfa := CASE
    WHEN v_paytech_fee_fcfa IS NOT NULL THEN GREATEST(v_organizer_net - v_paytech_fee_fcfa, 0)
    ELSE v_organizer_net
  END;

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
