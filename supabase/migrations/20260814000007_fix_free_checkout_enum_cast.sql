-- Correction de 20260814000006 : l'expression
-- `CASE WHEN v_total_gross <= 0 THEN 'paid' ELSE 'pending' END` prend le
-- type text par défaut (contrairement à un littéral seul dans une liste
-- VALUES, que Postgres convertit implicitement vers le type de la colonne
-- cible) — l'INSERT échouait avec "column payment_status is of type
-- payment_status but expression is of type text", révélé par le premier
-- test réel de ce chemin. Correction : cast explicite ::public.payment_status
-- / ::public.transaction_status sur les deux expressions CASE.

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
    (CASE WHEN v_total_gross <= 0 THEN 'completed' ELSE 'pending' END),
    (CASE WHEN v_total_gross <= 0 THEN 'paid' ELSE 'pending' END)::public.payment_status,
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
    replace(gen_random_uuid()::text, '-', '')
  )
  RETURNING id INTO v_tx_id;

  IF v_total_gross <= 0 THEN
    PERFORM public._complete_ticket_payment_internal(v_tx_id);
  END IF;

  RETURN v_tx_id;
END;
$$;
