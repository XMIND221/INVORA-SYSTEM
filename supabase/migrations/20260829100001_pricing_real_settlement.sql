-- Pricing réel vs grille PDF (PayTech reste en test).
-- 1) INVORA net = brut − frais PayTech (− partenaire ledger)
-- 2) Net lieu = P − 4 % — les frais PayTech ne sont PLUS pris sur le lieu
-- 3) Quotes : invoraNet provisoire (= brut) tant que PayTech inconnu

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
    -- Provisoire (= brut) tant que PayTech n'a pas communiqué ses frais
    'invoraNetFcfa', v_invora_gross,
    'invoraNetIsProvisional', true,
    'organizerNetFcfa', v_organizer_net,
    'paytechFeeFcfa', NULL,
    'venueAmountFcfa', v_organizer_net,
    'planCode', COALESCE(v_plan_code, 'pro'),
    'commissionRate', 0.0400,
    'professionalPackFcfa', 30000,
    'pricingVersion', 'vendre-v2',
    'commissionVersion', 'partner-vendre-v1',
    'currency', 'XOF'
  );
END;
$$;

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

  -- PDF : INVORA net = brut − PayTech ; partenaire reste une ligne ledger
  v_invora_net := GREATEST(v_invora - COALESCE(v_paytech_fee_fcfa, 0) - v_partner, 0);

  -- Net lieu = P − 4 % (jamais amputé des frais PayTech)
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

CREATE OR REPLACE FUNCTION public.record_paytech_fee(
  p_transaction_id UUID,
  p_paytech_fee_fcfa INTEGER
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_paytech_fee_fcfa IS NULL OR p_paytech_fee_fcfa < 0 THEN
    RAISE EXCEPTION 'invalid_paytech_fee';
  END IF;

  UPDATE public.transactions
  SET paytech_fee_fcfa = p_paytech_fee_fcfa
  WHERE id = p_transaction_id;

  -- Lieu intact ; INVORA net = commission − PayTech − partenaire
  UPDATE public.finance_settlements
  SET paytech_fee_fcfa = p_paytech_fee_fcfa,
      venue_amount_fcfa = organizer_net_fcfa,
      invora_net_fcfa = GREATEST(
        invora_commission_fcfa - p_paytech_fee_fcfa - COALESCE(partner_commission_fcfa, 0),
        0
      )
  WHERE transaction_id = p_transaction_id;
END;
$$;

REVOKE ALL ON FUNCTION public.record_paytech_fee(UUID, INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_paytech_fee(UUID, INTEGER) TO service_role;

-- Constantes exposées (UI / devis)
CREATE OR REPLACE FUNCTION public.get_pricing_constants()
RETURNS JSONB
LANGUAGE sql
STABLE
AS $$
  SELECT jsonb_build_object(
    'inviterPricingVersion', 'inviter-v2',
    'vendrePricingVersion', 'vendre-v2',
    'professionalPackFcfa', 30000,
    'visitorFeeRate', 0.10,
    'venueCommissionRate', 0.04,
    'currency', 'XOF',
    'paytechMode', 'test'
  );
$$;

GRANT EXECUTE ON FUNCTION public.get_pricing_constants() TO anon, authenticated;
