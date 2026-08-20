-- Phase 4 — Scénario de test obligatoire 3 (billet gratuit 0 FCFA) a révélé
-- un vrai blocage structurel : payment_attempts.amount_fcfa a une contrainte
-- CHECK (amount_fcfa > 0) (20250601000010:79-91). Un billet à 0 FCFA n'a
-- rigoureusement rien à payer — il ne peut donc jamais produire de tentative
-- de paiement valide, et le chemin normal (initiate_vendre_checkout →
-- payment_attempts → PayTech → webhook → confirm_payment_attempt) ne peut
-- structurellement pas s'appliquer à ce cas, quel que soit le fournisseur.
--
-- Correction : lorsque le montant total (billet + frais visiteur, tous deux
-- à 0 pour un prix nul — calculate_visitor_fee renvoie déjà 0 si prix <= 0)
-- est nul, create_ticket_checkout finalise immédiatement la transaction et
-- émet le billet en appelant _complete_ticket_payment_internal (déjà réel,
-- déjà idempotent par transaction_id, déjà protégé contre la survente) —
-- sans jamais créer de payment_attempts ni contacter un fournisseur de
-- paiement. initiate_vendre_checkout détecte ce cas et renvoie directement
-- le résultat (checkoutUrl NULL, free: true) sans tenter d'insérer une
-- tentative de paiement à 0 FCFA.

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
    CASE WHEN v_total_gross <= 0 THEN 'completed' ELSE 'pending' END,
    CASE WHEN v_total_gross <= 0 THEN 'paid' ELSE 'pending' END,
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

CREATE OR REPLACE FUNCTION public.initiate_vendre_checkout(
  p_event_id UUID,
  p_ticket_type_id UUID,
  p_quantity INTEGER,
  p_buyer_name TEXT,
  p_buyer_phone TEXT,
  p_buyer_email TEXT DEFAULT NULL,
  p_provider_id TEXT DEFAULT 'wave',
  p_device_id TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tx_id UUID;
  v_tx public.transactions%ROWTYPE;
  v_attempt_id UUID;
  v_idem TEXT;
  v_total INTEGER;
  v_norm TEXT;
BEGIN
  IF p_quantity IS NULL OR p_quantity < 1 OR p_quantity > 20 THEN
    RAISE EXCEPTION 'invalid_quantity';
  END IF;

  v_norm := public.normalize_phone_e164(p_buyer_phone);
  IF length(v_norm) < 8 THEN
    RAISE EXCEPTION 'invalid_phone';
  END IF;

  IF NOT public.check_checkout_rate_limit(p_event_id, v_norm, p_device_id) THEN
    PERFORM public.log_payment_audit(
      'checkout_rate_limited', NULL, NULL, p_provider_id,
      NULL, NULL, NULL, 'failed'::public.payment_status,
      NULL, jsonb_build_object('event_id', p_event_id, 'phone_norm', v_norm)
    );
    RAISE EXCEPTION 'checkout_rate_limited';
  END IF;

  PERFORM public.log_checkout_attempt(p_event_id, v_norm, p_device_id, FALSE);

  v_tx_id := public.create_ticket_checkout(
    p_event_id, p_ticket_type_id, p_quantity,
    p_buyer_name, p_buyer_phone, p_buyer_email
  );

  SELECT * INTO v_tx FROM public.transactions WHERE id = v_tx_id;
  v_total := v_tx.amount_cents;

  PERFORM public.log_checkout_attempt(p_event_id, v_norm, p_device_id, TRUE);

  IF v_total <= 0 THEN
    PERFORM public.log_payment_audit(
      'checkout_free_completed', v_tx_id, NULL, p_provider_id,
      NULL, NULL, 0, 'paid'::public.payment_status
    );
    RETURN jsonb_build_object(
      'transactionId', v_tx_id,
      'paymentAttemptId', NULL,
      'amountFcfa', 0,
      'currency', 'XOF',
      'checkoutUrl', NULL,
      'free', TRUE
    );
  END IF;

  v_idem := 'vendre:' || v_tx_id::TEXT || ':' || replace(gen_random_uuid()::text, '-', '');

  INSERT INTO public.payment_attempts (
    transaction_id, event_id, universe, provider_id, amount_fcfa,
    idempotency_key, expires_at, metadata
  ) VALUES (
    v_tx_id, p_event_id, 'vendre', p_provider_id, v_total,
    v_idem, NOW() + INTERVAL '30 minutes',
    jsonb_build_object(
      'buyer_name', p_buyer_name,
      'buyer_phone', p_buyer_phone,
      'device_id', p_device_id
    )
  )
  RETURNING id INTO v_attempt_id;

  PERFORM public.log_payment_audit(
    'checkout_initiated', v_tx_id, v_attempt_id, p_provider_id,
    NULL, NULL, v_total, 'pending'::public.payment_status
  );

  RETURN jsonb_build_object(
    'transactionId', v_tx_id,
    'paymentAttemptId', v_attempt_id,
    'amountFcfa', v_total,
    'currency', 'XOF',
    'checkoutUrl', format('/checkout/%s', v_attempt_id),
    'free', FALSE
  );
END;
$$;

COMMENT ON FUNCTION public.create_ticket_checkout IS
  'Phase 4 — un total (billet + frais visiteur) nul finalise immédiatement la transaction '
  '(payment_status=paid, status=completed) et émet le billet via _complete_ticket_payment_internal, '
  'sans jamais créer de payment_attempts (CHECK amount_fcfa > 0 rend cela structurellement impossible '
  'pour un montant nul). gen_random_bytes remplacé par gen_random_uuid() (20260814000005).';

COMMENT ON FUNCTION public.initiate_vendre_checkout IS
  'Phase 4 — pour un checkout gratuit (montant total nul), renvoie directement '
  '{checkoutUrl: NULL, free: true} sans tenter de créer une tentative de paiement à 0 FCFA. '
  'Comportement inchangé pour tout montant positif.';
