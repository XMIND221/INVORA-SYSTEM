-- Phase 4 — bug pré-existant révélé par le premier test réel de bout en bout
-- de create_ticket_checkout (jamais exécuté avec succès avant aujourd'hui,
-- toutes phases confondues) : ERROR 42883 "function gen_random_bytes(integer)
-- does not exist".
--
-- Cause : gen_random_bytes (pgcrypto) est installée dans le schéma
-- `extensions` sur ce projet, jamais dans `public`. Toute fonction
-- SECURITY DEFINER avec SET search_path = public (pratique de sécurité
-- correcte, qui neutralise volontairement le search_path de l'appelant)
-- perd donc l'accès à extensions.gen_random_bytes, quel que soit l'appelant.
-- Confirmé en direct : `SELECT n.nspname FROM pg_proc p JOIN pg_namespace n
-- ON n.oid = p.pronamespace WHERE p.proname = 'gen_random_bytes'` → extensions.
--
-- Ce même bug avait déjà été rencontré une fois et corrigé pour
-- create_experience/duplicate_experience (20250601000018_fix_create_
-- experience_gen_random.sql), avec la même solution reprise ici :
-- remplacer gen_random_bytes(n) par gen_random_uuid() (fonction native
-- PostgreSQL, toujours résolue quel que soit search_path). D'autres
-- fonctions du projet utilisent encore gen_random_bytes sous SECURITY
-- DEFINER + SET search_path = public (team management, scanner sharing,
-- collaborateurs, passes universels, auth passwordless — non corrigées ici,
-- hors périmètre de cette phase paiement ; à auditer séparément).
--
-- Corrige uniquement les deux fonctions du chemin de paiement réellement
-- exercées par cette phase. replace(gen_random_uuid()::text, '-', '') donne
-- 32 caractères hexadécimaux (au lieu de 24 pour gen_random_bytes(12) ou 32
-- pour gen_random_bytes(16)) — entropie égale ou supérieure, jamais réduite.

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
    replace(gen_random_uuid()::text, '-', '')
  )
  RETURNING id INTO v_tx_id;

  RETURN v_tx_id;
END;
$$;

CREATE OR REPLACE FUNCTION public._complete_ticket_payment_internal(p_transaction_id UUID)
RETURNS SETOF public.tickets
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tx public.transactions%ROWTYPE;
  v_type public.ticket_types%ROWTYPE;
  v_i INTEGER;
  v_ticket_id UUID;
  v_token TEXT;
  v_code TEXT;
BEGIN
  SELECT * INTO v_tx FROM public.transactions WHERE id = p_transaction_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'transaction_not_found'; END IF;

  IF EXISTS (SELECT 1 FROM public.tickets WHERE transaction_id = p_transaction_id LIMIT 1) THEN
    RETURN QUERY SELECT * FROM public.tickets WHERE transaction_id = p_transaction_id;
    RETURN;
  END IF;

  SELECT * INTO v_type FROM public.ticket_types WHERE id = v_tx.ticket_type_id;

  UPDATE public.ticket_types
  SET sold_count = sold_count + v_tx.quantity
  WHERE id = v_tx.ticket_type_id
    AND (quantity IS NULL OR sold_count + v_tx.quantity <= quantity);

  IF NOT FOUND THEN
    RAISE EXCEPTION 'sold_out_after_payment';
  END IF;

  UPDATE public.transactions SET frozen_at = NOW() WHERE id = p_transaction_id AND frozen_at IS NULL;

  FOR v_i IN 1..v_tx.quantity LOOP
    v_ticket_id := gen_random_uuid();
    v_token := replace(gen_random_uuid()::text, '-', '');
    v_code := 'TKT-' || upper(substr(replace(v_ticket_id::text, '-', ''), 1, 8));

    RETURN QUERY
    INSERT INTO public.tickets (
      id, event_id, ticket_type_id, qr_payload, status,
      unique_code, access_token, buyer_phone, buyer_email,
      buyer_first_name, transaction_id, payment_status, purchased_at
    )
    VALUES (
      v_ticket_id, v_tx.event_id, v_tx.ticket_type_id, v_token, 'valid',
      v_code, v_token, v_tx.buyer_phone, v_tx.buyer_email,
      split_part(v_tx.buyer_name, ' ', 1), p_transaction_id, 'paid', NOW()
    )
    RETURNING *;
  END LOOP;
END;
$$;

COMMENT ON FUNCTION public.create_ticket_checkout IS
  'Phase 4 — remplace encode(gen_random_bytes(12),''hex'') par gen_random_uuid() : gen_random_bytes '
  '(pgcrypto, schéma extensions) n''était jamais résolu sous SET search_path=public, rendant cette '
  'fonction inutilisable pour TOUT appelant depuis sa création (confirmé par le premier test réel). '
  'Même correction déjà appliquée par le passé à create_experience/duplicate_experience.';

COMMENT ON FUNCTION public._complete_ticket_payment_internal IS
  'Phase 4 — même correction gen_random_bytes -> gen_random_uuid() que create_ticket_checkout, '
  'en plus de la garde de stock atomique déjà ajoutée par 20260814000004.';
