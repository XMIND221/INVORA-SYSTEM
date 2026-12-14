-- =============================================================================
-- Packs de messages WhatsApp dans le récapitulatif de distribution.
--
-- Comme les crédits : l'organisateur choisit un pack de messages dans son
-- récapitulatif ; la facture WhatsApp l'inclut ; le paiement confirmé
-- (webhook Bictorys) crédite son portefeuille de messages.
-- Sur iPhone, c'est le seul moyen d'en obtenir (règle App Store 3.1.1).
--
-- Les anciennes signatures restent valables (elles gardent le pack déjà choisi).
-- =============================================================================

ALTER TABLE public.organizer_invoices
  ADD COLUMN IF NOT EXISTS message_pack TEXT;

/** Pack du catalogue, ou NULL si le code est vide ou inconnu. */
CREATE OR REPLACE FUNCTION public.message_pack_by_code(p_code TEXT)
RETURNS JSONB
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT p FROM jsonb_array_elements(public.message_pack_catalog()) p
  WHERE p->>'code' = NULLIF(trim(COALESCE(p_code, '')), '')
  LIMIT 1;
$$;
REVOKE ALL ON FUNCTION public.message_pack_by_code(TEXT) FROM PUBLIC, anon, authenticated;

/** Calcul complet (avec pack de messages). */
CREATE OR REPLACE FUNCTION public.compute_event_invoice(
  p_event_id UUID,
  p_organizer UUID,
  p_invitations INTEGER,
  p_scanner_seats INTEGER,
  p_seating BOOLEAN,
  p_message_pack TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_calc JSONB := public.compute_event_invoice(p_event_id, p_organizer, p_invitations, p_scanner_seats, p_seating);
  v_pack JSONB := public.message_pack_by_code(p_message_pack);
  v_pack_fcfa INTEGER := COALESCE((v_pack->>'amountFcfa')::INTEGER, 0);
  v_lines JSONB := v_calc->'lines';
BEGIN
  IF v_pack IS NOT NULL THEN
    v_lines := v_lines || jsonb_build_object(
      'key', 'messages', 'label', 'Messages WhatsApp',
      'quantity', (v_pack->>'messages')::INTEGER, 'amountFcfa', v_pack_fcfa,
      'code', v_pack->>'code'
    );
  END IF;

  RETURN v_calc || jsonb_build_object(
    'lines', v_lines,
    'messagePack', v_pack->>'code',
    'messages', COALESCE((v_pack->>'messages')::INTEGER, 0),
    'messagePacks', public.message_pack_catalog(),
    'totalFcfa', (v_calc->>'totalFcfa')::INTEGER + v_pack_fcfa
  );
END;
$$;
REVOKE ALL ON FUNCTION public.compute_event_invoice(UUID, UUID, INTEGER, INTEGER, BOOLEAN, TEXT) FROM PUBLIC, anon, authenticated;

/** Aperçu dans l'app (organisateur propriétaire). */
CREATE OR REPLACE FUNCTION public.preview_event_invoice(
  p_event_id UUID,
  p_invitations INTEGER,
  p_scanner_seats INTEGER,
  p_seating BOOLEAN,
  p_message_pack TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_owner UUID;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  SELECT organizer_id INTO v_owner FROM public.events WHERE id = p_event_id;
  IF v_owner IS NULL THEN RAISE EXCEPTION 'event_not_found'; END IF;
  IF v_owner <> auth.uid() THEN RAISE EXCEPTION 'not_event_owner'; END IF;
  RETURN public.compute_event_invoice(p_event_id, v_owner, p_invitations, p_scanner_seats, p_seating, p_message_pack);
END;
$$;
REVOKE ALL ON FUNCTION public.preview_event_invoice(UUID, INTEGER, INTEGER, BOOLEAN, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.preview_event_invoice(UUID, INTEGER, INTEGER, BOOLEAN, TEXT) TO authenticated;

/** Facture publique : ajoute le pack choisi. */
CREATE OR REPLACE FUNCTION public.organizer_invoice_public_json(p_inv public.organizer_invoices)
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'id', p_inv.id,
    'number', p_inv.number,
    'token', p_inv.pay_token,
    'status', p_inv.status,
    'revision', p_inv.revision,
    'eventId', p_inv.event_id,
    'eventTitle', COALESCE((SELECT e.title FROM public.events e WHERE e.id = p_inv.event_id), 'Événement'),
    'organizerName', COALESCE((SELECT NULLIF(trim(p.full_name), '') FROM public.profiles p WHERE p.id = p_inv.organizer_id), 'Organisateur'),
    'whatsappMasked', CASE WHEN length(COALESCE(p_inv.whatsapp, '')) >= 6
      THEN left(p_inv.whatsapp, 4) || repeat('•', GREATEST(length(p_inv.whatsapp) - 6, 0)) || right(p_inv.whatsapp, 2)
      ELSE NULL END,
    'invitations', p_inv.invitations,
    'scannerSeats', p_inv.scanner_seats,
    'seating', p_inv.seating,
    'messagePack', p_inv.message_pack,
    'lines', p_inv.lines,
    'creditsToBuy', p_inv.credits_to_buy,
    'totalFcfa', p_inv.total_fcfa,
    'createdAt', p_inv.created_at,
    'updatedAt', p_inv.updated_at,
    'paidAt', p_inv.paid_at
  );
$$;
REVOKE ALL ON FUNCTION public.organizer_invoice_public_json(public.organizer_invoices) FROM PUBLIC, anon, authenticated;

/** Finalise (ou remplace) la facture ouverte, avec pack de messages. */
CREATE OR REPLACE FUNCTION public.finalize_event_invoice(
  p_event_id UUID,
  p_invitations INTEGER,
  p_scanner_seats INTEGER,
  p_seating BOOLEAN,
  p_whatsapp TEXT,
  p_message_pack TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_owner UUID;
  v_calc JSONB;
  v_phone TEXT := regexp_replace(COALESCE(p_whatsapp, ''), '[^0-9+]', '', 'g');
  v_inv public.organizer_invoices%ROWTYPE;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  SELECT organizer_id INTO v_owner FROM public.events WHERE id = p_event_id;
  IF v_owner IS NULL THEN RAISE EXCEPTION 'event_not_found'; END IF;
  IF v_owner <> v_user THEN RAISE EXCEPTION 'not_event_owner'; END IF;
  IF length(regexp_replace(v_phone, '\D', '', 'g')) < 8 THEN RAISE EXCEPTION 'whatsapp_required'; END IF;

  v_calc := public.compute_event_invoice(p_event_id, v_user, p_invitations, p_scanner_seats, p_seating, p_message_pack);
  IF (v_calc->>'totalFcfa')::INTEGER <= 0 THEN
    RETURN jsonb_build_object('ok', TRUE, 'nothingToPay', TRUE, 'calc', v_calc);
  END IF;
  IF (v_calc->>'totalFcfa')::INTEGER < 100 THEN RAISE EXCEPTION 'amount_below_minimum'; END IF;

  UPDATE public.organizer_invoices
  SET status = 'cancelled', updated_at = NOW()
  WHERE event_id = p_event_id AND status = 'sent';

  INSERT INTO public.organizer_invoices (
    number, event_id, organizer_id, whatsapp, invitations, scanner_seats, seating, message_pack,
    lines, credits_to_buy, total_fcfa, status, sent_at
  ) VALUES (
    'F-' || to_char(NOW(), 'YYYY') || '-' || lpad(nextval('public.organizer_invoice_seq')::TEXT, 4, '0'),
    p_event_id, v_user, v_phone,
    (v_calc->>'invitations')::INTEGER, (v_calc->>'scannerSeats')::INTEGER, COALESCE(p_seating, FALSE),
    v_calc->>'messagePack',
    v_calc->'lines', (v_calc->>'creditsToBuy')::INTEGER, (v_calc->>'totalFcfa')::INTEGER, 'sent', NOW()
  )
  RETURNING * INTO v_inv;

  IF COALESCE(p_seating, FALSE) THEN
    UPDATE public.events
    SET seating_config = COALESCE(seating_config, '{}'::jsonb)
      || jsonb_build_object('option', COALESCE(seating_config->'option', '{}'::jsonb)
           || jsonb_build_object('choice', 'selected')),
        updated_at = NOW()
    WHERE id = p_event_id
      AND COALESCE(seating_config->'option'->>'paymentStatus', '') <> 'confirmed';
  END IF;

  RETURN jsonb_build_object('ok', TRUE, 'invoice', public.organizer_invoice_public_json(v_inv));
END;
$$;
REVOKE ALL ON FUNCTION public.finalize_event_invoice(UUID, INTEGER, INTEGER, BOOLEAN, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.finalize_event_invoice(UUID, INTEGER, INTEGER, BOOLEAN, TEXT, TEXT) TO authenticated;

/** Page /payer/<jeton> : lecture (catalogue des packs inclus tant que non réglée). */
CREATE OR REPLACE FUNCTION public.get_invoice_by_token(p_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv public.organizer_invoices%ROWTYPE;
  v_out JSONB;
BEGIN
  IF p_token IS NULL OR length(p_token) < 32 THEN RETURN jsonb_build_object('ok', FALSE, 'reason', 'not_found'); END IF;
  SELECT * INTO v_inv FROM public.organizer_invoices WHERE pay_token = p_token;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', FALSE, 'reason', 'not_found'); END IF;
  v_out := public.organizer_invoice_public_json(v_inv);
  IF v_inv.status = 'sent' THEN
    v_out := v_out || jsonb_build_object(
      'options', public.compute_event_invoice(v_inv.event_id, v_inv.organizer_id, v_inv.invitations, v_inv.scanner_seats, v_inv.seating)->'options',
      'seatingFeeFcfa', public.seating_plan_fee_fcfa(),
      'scannerSeatFcfa', public.organizer_scanner_seat_fcfa(),
      'messagePacks', public.message_pack_catalog()
    );
  END IF;
  RETURN jsonb_build_object('ok', TRUE, 'invoice', v_out);
END;
$$;
REVOKE ALL ON FUNCTION public.get_invoice_by_token(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_invoice_by_token(TEXT) TO anon, authenticated;

/** Page /payer/<jeton> : modification, avec pack de messages. */
CREATE OR REPLACE FUNCTION public.update_invoice_by_token(
  p_token TEXT,
  p_invitations INTEGER,
  p_scanner_seats INTEGER,
  p_seating BOOLEAN,
  p_message_pack TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv public.organizer_invoices%ROWTYPE;
  v_calc JSONB;
BEGIN
  IF p_token IS NULL OR length(p_token) < 32 THEN RETURN jsonb_build_object('ok', FALSE, 'reason', 'not_found'); END IF;
  SELECT * INTO v_inv FROM public.organizer_invoices WHERE pay_token = p_token FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', FALSE, 'reason', 'not_found'); END IF;
  IF v_inv.status <> 'sent' THEN RETURN jsonb_build_object('ok', FALSE, 'reason', 'locked', 'status', v_inv.status); END IF;
  IF v_inv.payment_transaction_id IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.payment_transactions t
    WHERE t.id = v_inv.payment_transaction_id AND t.status IN ('processing')
  ) THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'payment_in_progress');
  END IF;

  v_calc := public.compute_event_invoice(v_inv.event_id, v_inv.organizer_id, p_invitations, p_scanner_seats, p_seating, p_message_pack);
  IF (v_calc->>'totalFcfa')::INTEGER < 100 THEN RETURN jsonb_build_object('ok', FALSE, 'reason', 'amount_below_minimum'); END IF;

  UPDATE public.organizer_invoices
  SET invitations = (v_calc->>'invitations')::INTEGER,
      scanner_seats = (v_calc->>'scannerSeats')::INTEGER,
      seating = COALESCE(p_seating, FALSE),
      message_pack = v_calc->>'messagePack',
      lines = v_calc->'lines',
      credits_to_buy = (v_calc->>'creditsToBuy')::INTEGER,
      total_fcfa = (v_calc->>'totalFcfa')::INTEGER,
      revision = revision + 1,
      payment_transaction_id = NULL,
      updated_at = NOW()
  WHERE id = v_inv.id
  RETURNING * INTO v_inv;

  IF COALESCE(p_seating, FALSE) THEN
    UPDATE public.events
    SET seating_config = COALESCE(seating_config, '{}'::jsonb)
      || jsonb_build_object('option', COALESCE(seating_config->'option', '{}'::jsonb) || jsonb_build_object('choice', 'selected')),
        updated_at = NOW()
    WHERE id = v_inv.event_id AND COALESCE(seating_config->'option'->>'paymentStatus', '') <> 'confirmed';
  END IF;

  RETURN jsonb_build_object('ok', TRUE, 'invoice', public.organizer_invoice_public_json(v_inv));
END;
$$;
REVOKE ALL ON FUNCTION public.update_invoice_by_token(TEXT, INTEGER, INTEGER, BOOLEAN, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_invoice_by_token(TEXT, INTEGER, INTEGER, BOOLEAN, TEXT) TO anon, authenticated;

/** Ancienne signature (page web actuelle) : garde le pack déjà choisi. */
CREATE OR REPLACE FUNCTION public.update_invoice_by_token(
  p_token TEXT,
  p_invitations INTEGER,
  p_scanner_seats INTEGER,
  p_seating BOOLEAN
)
RETURNS JSONB
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.update_invoice_by_token(
    p_token, p_invitations, p_scanner_seats, p_seating,
    (SELECT message_pack FROM public.organizer_invoices WHERE pay_token = p_token)
  );
$$;
REVOKE ALL ON FUNCTION public.update_invoice_by_token(TEXT, INTEGER, INTEGER, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_invoice_by_token(TEXT, INTEGER, INTEGER, BOOLEAN) TO anon, authenticated;

/** Transaction à régler : le nombre de messages voyage dans les métadonnées. */
CREATE OR REPLACE FUNCTION public.create_invoice_payment(p_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv public.organizer_invoices%ROWTYPE;
  v_tx public.payment_transactions%ROWTYPE;
  v_ref TEXT;
  v_pack JSONB;
BEGIN
  SELECT * INTO v_inv FROM public.organizer_invoices WHERE pay_token = p_token FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'invoice_not_found'; END IF;
  IF v_inv.status = 'paid' THEN RETURN jsonb_build_object('alreadyPaid', TRUE); END IF;
  IF v_inv.status <> 'sent' THEN RAISE EXCEPTION 'invoice_locked'; END IF;
  IF v_inv.total_fcfa < 100 THEN RAISE EXCEPTION 'amount_below_minimum'; END IF;

  IF v_inv.payment_transaction_id IS NOT NULL THEN
    SELECT * INTO v_tx FROM public.payment_transactions WHERE id = v_inv.payment_transaction_id;
    IF FOUND AND v_tx.status IN ('pending', 'processing') AND v_tx.amount_fcfa = v_inv.total_fcfa THEN
      RETURN jsonb_build_object('alreadyPaid', FALSE, 'paymentTransactionId', v_tx.id,
        'refCommand', v_tx.ref_command, 'amountFcfa', v_tx.amount_fcfa, 'checkoutUrl', v_tx.checkout_url);
    END IF;
  END IF;

  v_pack := public.message_pack_by_code(v_inv.message_pack);
  v_ref := 'INVORA-FAC-' || replace(gen_random_uuid()::TEXT, '-', '');
  INSERT INTO public.payment_transactions (
    user_id, provider_id, credit_pack_id, credits, amount_fcfa, currency, ref_command, status, metadata
  ) VALUES (
    v_inv.organizer_id, 'paytech', NULL, v_inv.credits_to_buy, v_inv.total_fcfa, 'XOF', v_ref, 'pending',
    jsonb_build_object(
      'kind', 'organizer_invoice',
      'invoiceId', v_inv.id,
      'invoiceNumber', v_inv.number,
      'eventId', v_inv.event_id,
      'seating', v_inv.seating,
      'messagePack', v_pack->>'code',
      'messages', COALESCE((v_pack->>'messages')::INTEGER, 0),
      'pack_label', 'Facture ' || v_inv.number,
      'pricingVersion', 'invoice-v2'
    )
  )
  RETURNING * INTO v_tx;

  UPDATE public.organizer_invoices SET payment_transaction_id = v_tx.id, updated_at = NOW() WHERE id = v_inv.id;

  RETURN jsonb_build_object('alreadyPaid', FALSE, 'paymentTransactionId', v_tx.id,
    'refCommand', v_ref, 'amountFcfa', v_tx.amount_fcfa, 'checkoutUrl', NULL);
END;
$$;
REVOKE ALL ON FUNCTION public.create_invoice_payment(TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_invoice_payment(TEXT) TO service_role;

/** Facture réglée : plan de salle + messages WhatsApp (une seule fois par transaction). */
CREATE OR REPLACE FUNCTION public.mark_organizer_invoice_paid(p_tx public.payment_transactions)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv public.organizer_invoices%ROWTYPE;
  v_messages INTEGER := GREATEST(COALESCE((p_tx.metadata->>'messages')::INTEGER, 0), 0);
BEGIN
  SELECT * INTO v_inv FROM public.organizer_invoices
  WHERE id = NULLIF(p_tx.metadata->>'invoiceId', '')::UUID FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;

  UPDATE public.organizer_invoices
  SET status = 'paid', paid_at = COALESCE(p_tx.paid_at, NOW()), payment_transaction_id = p_tx.id, updated_at = NOW()
  WHERE id = v_inv.id;

  IF COALESCE((p_tx.metadata->>'seating')::BOOLEAN, FALSE) THEN
    INSERT INTO public.seating_plan_fees (event_id, organizer_id, amount_fcfa)
    VALUES (v_inv.event_id, v_inv.organizer_id, public.seating_plan_fee_fcfa())
    ON CONFLICT (event_id) DO NOTHING;
    UPDATE public.seating_plan_fees
    SET status = 'paid', paid_at = COALESCE(p_tx.paid_at, NOW()), payment_transaction_id = p_tx.id, updated_at = NOW()
    WHERE event_id = v_inv.event_id AND status <> 'paid';
    PERFORM public.mark_seating_config_paid(v_inv.event_id, p_tx.id, COALESCE(p_tx.paid_at, NOW()));
  END IF;

  -- Idempotent : le journal refuse un second « purchase » pour la même transaction.
  IF v_messages > 0 THEN
    PERFORM public.message_wallet_apply(v_inv.organizer_id, v_messages, 'purchase', p_tx.id, 'Facture ' || v_inv.number);
  END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.mark_organizer_invoice_paid(public.payment_transactions) FROM PUBLIC, anon, authenticated;
