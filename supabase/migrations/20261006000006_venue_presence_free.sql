-- Établissements : plus de pack 30 000 F/mois.
-- Inscription, profil et présence = 0 F. INVORA se rémunère sur les transactions (10 % / 4 %).

UPDATE public.professional_plans
SET
  label = 'Présence gratuite',
  monthly_price_fcfa = 0,
  updated_at = NOW()
WHERE code = 'pro';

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
    'invoraNetFcfa', v_invora_gross,
    'invoraNetIsProvisional', true,
    'organizerNetFcfa', v_organizer_net,
    'paytechFeeFcfa', NULL,
    'venueAmountFcfa', v_organizer_net,
    'planCode', COALESCE(v_plan_code, 'pro'),
    'commissionRate', 0.0400,
    'professionalPackFcfa', 0,
    'pricingVersion', 'vendre-v2',
    'commissionVersion', 'partner-vendre-v1',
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
    'vendrePricingVersion', 'vendre-v2',
    'professionalPackFcfa', 0,
    'visitorFeeRate', 0.10,
    'venueCommissionRate', 0.04,
    'currency', 'XOF',
    'paytechMode', 'test'
  );
$$;
