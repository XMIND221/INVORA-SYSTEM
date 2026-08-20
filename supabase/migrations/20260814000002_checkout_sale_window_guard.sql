-- Phase 4 (paiement) — Étape 4 exige explicitement que sale_starts_at/
-- sale_ends_at soient vérifiés côté serveur avant d'autoriser un paiement
-- ("Ne jamais faire confiance au mobile pour ces contrôles"). Le rapport de
-- Phase 3 avait sciemment reporté cette vérification à la phase paiement
-- (aucun checkout n'était encore construit) ; elle l'est maintenant.
--
-- Ajoute deux contrôles à create_ticket_checkout, entre la vérification de
-- l'offre active et celle du stock. Comportement, signature et erreurs
-- existantes strictement inchangés sinon.

CREATE OR REPLACE FUNCTION public.create_ticket_checkout(
  p_event_id UUID,
  p_ticket_type_id UUID,
  p_quantity INTEGER,
  p_buyer_name TEXT,
  p_buyer_phone TEXT,
  p_buyer_email TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_type public.ticket_types%ROWTYPE;
  v_event public.events%ROWTYPE;
  v_breakdown JSONB;
  v_unit_ticket_price INTEGER;
  v_unit_visitor_fee INTEGER;
  v_unit_gross INTEGER;
  v_unit_commission INTEGER;
  v_unit_organizer_net INTEGER;
  v_tx_id UUID;
  v_total_ticket_price INTEGER;
  v_total_visitor_fee INTEGER;
  v_total_gross INTEGER;
  v_plan_code TEXT;
BEGIN
  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'event_not_found'; END IF;

  IF v_event.is_professional_venue THEN
    IF NOT (v_event.visibility = 'public' AND v_event.status IN ('published', 'live')) THEN
      RAISE EXCEPTION 'venue_not_published';
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM public.professional_applications a
      WHERE a.organizer_id = v_event.organizer_id AND a.status = 'approved'
    ) THEN
      RAISE EXCEPTION 'venue_not_authorized';
    END IF;
  END IF;

  SELECT * INTO v_type FROM public.ticket_types
  WHERE id = p_ticket_type_id AND event_id = p_event_id
  FOR UPDATE;
  IF NOT FOUND OR NOT v_type.is_active THEN
    RAISE EXCEPTION 'ticket_type_unavailable';
  END IF;

  IF v_type.sale_starts_at IS NOT NULL AND v_type.sale_starts_at > NOW() THEN
    RAISE EXCEPTION 'sale_not_started';
  END IF;
  IF v_type.sale_ends_at IS NOT NULL AND v_type.sale_ends_at < NOW() THEN
    RAISE EXCEPTION 'sale_ended';
  END IF;

  IF v_type.quantity IS NOT NULL AND (v_type.sold_count + p_quantity) > v_type.quantity THEN
    RAISE EXCEPTION 'insufficient_stock';
  END IF;

  v_breakdown := public.calculate_vendre_commission_breakdown(v_type.price_cents, p_event_id);
  v_unit_ticket_price := (v_breakdown->>'ticketPriceFcfa')::INTEGER;
  v_unit_visitor_fee := (v_breakdown->>'visitorFeeFcfa')::INTEGER;
  v_unit_gross := (v_breakdown->>'grossAmountFcfa')::INTEGER;
  v_unit_commission := (v_breakdown->>'invoraGrossFcfa')::INTEGER;
  v_unit_organizer_net := (v_breakdown->>'organizerNetFcfa')::INTEGER;
  v_plan_code := v_breakdown->>'planCode';

  v_total_ticket_price := v_unit_ticket_price * p_quantity;
  v_total_visitor_fee := v_unit_visitor_fee * p_quantity;
  v_total_gross := v_unit_gross * p_quantity;

  INSERT INTO public.transactions (
    event_id, amount_cents, currency, status, payment_status,
    ticket_type_id, quantity, commission_fcfa, organizer_net_fcfa,
    ticket_price_fcfa, visitor_fee_fcfa, gross_fcfa, plan_code_snapshot,
    buyer_name, buyer_phone, buyer_email, ticket_token
  )
  VALUES (
    p_event_id,
    v_total_gross,
    'XOF',
    'pending',
    'pending',
    p_ticket_type_id,
    p_quantity,
    v_unit_commission * p_quantity,
    v_unit_organizer_net * p_quantity,
    v_total_ticket_price,
    v_total_visitor_fee,
    v_total_gross,
    v_plan_code,
    p_buyer_name,
    p_buyer_phone,
    p_buyer_email,
    encode(gen_random_bytes(12), 'hex')
  )
  RETURNING id INTO v_tx_id;

  RETURN v_tx_id;
END;
$$;

COMMENT ON FUNCTION public.create_ticket_checkout IS
  'Phase 4 — ajoute la vérification serveur de sale_starts_at/sale_ends_at (sale_not_started/sale_ended). '
  'Conserve la garde professionnelle (venue_not_published/venue_not_authorized) et le verrou FOR UPDATE (Phase 3). '
  'Comportement inchangé pour le reste.';
