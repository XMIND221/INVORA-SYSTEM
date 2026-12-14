-- Parcours « facture WhatsApp » (organisateur).
-- 1. Dans l'app, l'organisateur ajuste son récapitulatif (invitations, agents scanner, options).
-- 2. Il le finalise : une facture numérotée est figée ici, avec un jeton secret pour le lien de paiement.
-- 3. Il la reçoit sur WhatsApp (PDF + lien invoravenue.com/payer/<jeton>), la modifie encore s'il veut, et la règle.
-- 4. Le paiement confirmé (webhook Bictorys) crédite les invitations / sièges et active le plan de salle.
-- Les montants sont TOUJOURS recalculés ici : jamais pris du téléphone ou du site.

CREATE SEQUENCE IF NOT EXISTS public.organizer_invoice_seq START 1;

CREATE TABLE IF NOT EXISTS public.organizer_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  number TEXT NOT NULL UNIQUE,
  pay_token TEXT NOT NULL UNIQUE DEFAULT replace(gen_random_uuid()::TEXT || gen_random_uuid()::TEXT, '-', ''),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  organizer_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  whatsapp TEXT,
  invitations INTEGER NOT NULL DEFAULT 0 CHECK (invitations BETWEEN 0 AND 5000),
  scanner_seats INTEGER NOT NULL DEFAULT 0 CHECK (scanner_seats BETWEEN 0 AND 200),
  seating BOOLEAN NOT NULL DEFAULT FALSE,
  lines JSONB NOT NULL DEFAULT '[]'::jsonb,
  credits_to_buy INTEGER NOT NULL DEFAULT 0,
  total_fcfa INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'sent' CHECK (status IN ('sent', 'paid', 'cancelled')),
  revision INTEGER NOT NULL DEFAULT 1,
  payment_transaction_id UUID REFERENCES public.payment_transactions (id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sent_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_organizer_invoices_event ON public.organizer_invoices (event_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_organizer_invoices_owner ON public.organizer_invoices (organizer_id, created_at DESC);

ALTER TABLE public.organizer_invoices ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS organizer_invoices_owner_read ON public.organizer_invoices;
CREATE POLICY organizer_invoices_owner_read ON public.organizer_invoices
  FOR SELECT TO authenticated USING (organizer_id = auth.uid());
-- Aucune écriture directe : uniquement via les fonctions ci-dessous.

CREATE OR REPLACE FUNCTION public.organizer_scanner_seat_fcfa()
RETURNS INTEGER LANGUAGE sql IMMUTABLE AS $$ SELECT 1000 $$;

/** Calcule le détail (sans rien écrire). */
CREATE OR REPLACE FUNCTION public.compute_event_invoice(
  p_event_id UUID,
  p_organizer UUID,
  p_invitations INTEGER,
  p_scanner_seats INTEGER,
  p_seating BOOLEAN
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv INTEGER := LEAST(GREATEST(COALESCE(p_invitations, 0), 0), 5000);
  v_seats INTEGER := LEAST(GREATEST(COALESCE(p_scanner_seats, 0), 0), 200);
  v_balance INTEGER := 0;
  v_needed INTEGER;
  v_buy INTEGER;
  v_credits_fcfa INTEGER := 0;
  v_seating_paid BOOLEAN := FALSE;
  v_seating_fcfa INTEGER := 0;
  v_lines JSONB := '[]'::jsonb;
  v_options JSONB := '[]'::jsonb;
BEGIN
  SELECT COALESCE(balance, 0) INTO v_balance FROM public.credit_wallets WHERE user_id = p_organizer;
  v_balance := COALESCE(v_balance, 0);
  v_needed := v_inv + v_seats;
  v_buy := GREATEST(v_needed - v_balance, 0);
  IF v_buy > 0 THEN v_credits_fcfa := public.inviter_total(v_buy); END IF;

  SELECT EXISTS (SELECT 1 FROM public.seating_plan_fees f WHERE f.event_id = p_event_id AND f.status = 'paid')
  INTO v_seating_paid;
  IF COALESCE(p_seating, FALSE) AND NOT v_seating_paid THEN
    v_seating_fcfa := public.seating_plan_fee_fcfa();
  END IF;

  IF v_inv > 0 THEN
    v_lines := v_lines || jsonb_build_object('key', 'invitations', 'label', 'Invitations', 'quantity', v_inv);
  END IF;
  IF v_seats > 0 THEN
    v_lines := v_lines || jsonb_build_object('key', 'scanner', 'label', 'Agents scanner', 'quantity', v_seats);
  END IF;
  IF v_needed > 0 THEN
    v_lines := v_lines || jsonb_build_object(
      'key', 'credits', 'label', 'Crédits INVORA à acheter', 'quantity', v_buy,
      'covered', LEAST(v_balance, v_needed), 'amountFcfa', v_credits_fcfa
    );
  END IF;
  IF COALESCE(p_seating, FALSE) THEN
    v_lines := v_lines || jsonb_build_object(
      'key', 'seating', 'label', 'Plan de salle interactif', 'quantity', 1,
      'amountFcfa', v_seating_fcfa, 'alreadyPaid', v_seating_paid
    );
  END IF;

  IF NOT COALESCE(p_seating, FALSE) AND NOT v_seating_paid THEN
    v_options := v_options || jsonb_build_object(
      'key', 'seating', 'label', 'Plan de salle interactif',
      'description', 'Vos invités choisissent leur place depuis leur invitation.',
      'amountFcfa', public.seating_plan_fee_fcfa()
    );
  END IF;

  RETURN jsonb_build_object(
    'invitations', v_inv,
    'scannerSeats', v_seats,
    'seating', COALESCE(p_seating, FALSE),
    'seatingAlreadyPaid', v_seating_paid,
    'walletBalance', v_balance,
    'creditsToBuy', v_buy,
    'lines', v_lines,
    'options', v_options,
    'totalFcfa', v_credits_fcfa + v_seating_fcfa
  );
END;
$$;
REVOKE ALL ON FUNCTION public.compute_event_invoice(UUID, UUID, INTEGER, INTEGER, BOOLEAN) FROM PUBLIC, anon, authenticated;

/** Aperçu dans l'app (organisateur propriétaire). */
CREATE OR REPLACE FUNCTION public.preview_event_invoice(
  p_event_id UUID,
  p_invitations INTEGER,
  p_scanner_seats INTEGER,
  p_seating BOOLEAN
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
  RETURN public.compute_event_invoice(p_event_id, v_owner, p_invitations, p_scanner_seats, p_seating);
END;
$$;
REVOKE ALL ON FUNCTION public.preview_event_invoice(UUID, INTEGER, INTEGER, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.preview_event_invoice(UUID, INTEGER, INTEGER, BOOLEAN) TO authenticated;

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
    'lines', p_inv.lines,
    'creditsToBuy', p_inv.credits_to_buy,
    'totalFcfa', p_inv.total_fcfa,
    'createdAt', p_inv.created_at,
    'updatedAt', p_inv.updated_at,
    'paidAt', p_inv.paid_at
  );
$$;
REVOKE ALL ON FUNCTION public.organizer_invoice_public_json(public.organizer_invoices) FROM PUBLIC, anon, authenticated;

/** Finalise (ou remplace) la facture ouverte de l'événement. */
CREATE OR REPLACE FUNCTION public.finalize_event_invoice(
  p_event_id UUID,
  p_invitations INTEGER,
  p_scanner_seats INTEGER,
  p_seating BOOLEAN,
  p_whatsapp TEXT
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

  v_calc := public.compute_event_invoice(p_event_id, v_user, p_invitations, p_scanner_seats, p_seating);
  IF (v_calc->>'totalFcfa')::INTEGER <= 0 THEN
    RETURN jsonb_build_object('ok', TRUE, 'nothingToPay', TRUE, 'calc', v_calc);
  END IF;
  IF (v_calc->>'totalFcfa')::INTEGER < 100 THEN RAISE EXCEPTION 'amount_below_minimum'; END IF;

  -- Une seule facture ouverte par événement : l'ancienne est remplacée.
  UPDATE public.organizer_invoices
  SET status = 'cancelled', updated_at = NOW()
  WHERE event_id = p_event_id AND status = 'sent';

  INSERT INTO public.organizer_invoices (
    number, event_id, organizer_id, whatsapp, invitations, scanner_seats, seating,
    lines, credits_to_buy, total_fcfa, status, sent_at
  ) VALUES (
    'F-' || to_char(NOW(), 'YYYY') || '-' || lpad(nextval('public.organizer_invoice_seq')::TEXT, 4, '0'),
    p_event_id, v_user, v_phone,
    (v_calc->>'invitations')::INTEGER, (v_calc->>'scannerSeats')::INTEGER, COALESCE(p_seating, FALSE),
    v_calc->'lines', (v_calc->>'creditsToBuy')::INTEGER, (v_calc->>'totalFcfa')::INTEGER, 'sent', NOW()
  )
  RETURNING * INTO v_inv;

  -- Option plan de salle retenue (le paiement reste à confirmer).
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
REVOKE ALL ON FUNCTION public.finalize_event_invoice(UUID, INTEGER, INTEGER, BOOLEAN, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.finalize_event_invoice(UUID, INTEGER, INTEGER, BOOLEAN, TEXT) TO authenticated;

/** Dernière facture de l'événement, pour l'app. */
CREATE OR REPLACE FUNCTION public.get_event_open_invoice(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_inv public.organizer_invoices%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  SELECT * INTO v_inv FROM public.organizer_invoices
  WHERE event_id = p_event_id AND organizer_id = auth.uid() AND status IN ('sent', 'paid')
  ORDER BY created_at DESC LIMIT 1;
  IF NOT FOUND THEN RETURN NULL; END IF;
  RETURN public.organizer_invoice_public_json(v_inv);
END;
$$;
REVOKE ALL ON FUNCTION public.get_event_open_invoice(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_event_open_invoice(UUID) TO authenticated;

/** Page publique /payer/<jeton> : lecture. */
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
      'scannerSeatFcfa', public.organizer_scanner_seat_fcfa()
    );
  END IF;
  RETURN jsonb_build_object('ok', TRUE, 'invoice', v_out);
END;
$$;
REVOKE ALL ON FUNCTION public.get_invoice_by_token(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_invoice_by_token(TEXT) TO anon, authenticated;

/** Page publique /payer/<jeton> : modification tant que la facture n'est pas réglée. */
CREATE OR REPLACE FUNCTION public.update_invoice_by_token(
  p_token TEXT,
  p_invitations INTEGER,
  p_scanner_seats INTEGER,
  p_seating BOOLEAN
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

  v_calc := public.compute_event_invoice(v_inv.event_id, v_inv.organizer_id, p_invitations, p_scanner_seats, p_seating);
  IF (v_calc->>'totalFcfa')::INTEGER < 100 THEN RETURN jsonb_build_object('ok', FALSE, 'reason', 'amount_below_minimum'); END IF;

  UPDATE public.organizer_invoices
  SET invitations = (v_calc->>'invitations')::INTEGER,
      scanner_seats = (v_calc->>'scannerSeats')::INTEGER,
      seating = COALESCE(p_seating, FALSE),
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
REVOKE ALL ON FUNCTION public.update_invoice_by_token(TEXT, INTEGER, INTEGER, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_invoice_by_token(TEXT, INTEGER, INTEGER, BOOLEAN) TO anon, authenticated;

/** Appelée par la fonction serveur invoice-pay-initiate (service_role) : crée la transaction à régler. */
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
      'pack_label', 'Facture ' || v_inv.number,
      'pricingVersion', 'invoice-v1'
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

/** Paiement confirmé : facture réglée + plan de salle activé. Les crédits sont ajoutés par le webhook. */
CREATE OR REPLACE FUNCTION public.mark_organizer_invoice_paid(p_tx public.payment_transactions)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv public.organizer_invoices%ROWTYPE;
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
END;
$$;
REVOKE ALL ON FUNCTION public.mark_organizer_invoice_paid(public.payment_transactions) FROM PUBLIC, anon, authenticated;

/** Données complètes pour le PDF et le message WhatsApp (service_role uniquement). */
CREATE OR REPLACE FUNCTION public.get_invoice_for_delivery(p_invoice_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_inv public.organizer_invoices%ROWTYPE;
BEGIN
  SELECT * INTO v_inv FROM public.organizer_invoices WHERE id = p_invoice_id;
  IF NOT FOUND THEN RETURN NULL; END IF;
  RETURN public.organizer_invoice_public_json(v_inv) || jsonb_build_object('whatsapp', v_inv.whatsapp, 'organizerId', v_inv.organizer_id);
END;
$$;
REVOKE ALL ON FUNCTION public.get_invoice_for_delivery(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_invoice_for_delivery(UUID) TO service_role;

-- Webhook de paiement : ajoute la branche « facture organisateur ».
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
  v_kind TEXT;
  v_no_wallet BOOLEAN;
  v_event_id UUID;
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

  v_kind := COALESCE(v_tx.metadata->>'kind', '');
  v_no_wallet := v_kind IN ('brief_order_fee', 'seating_plan_fee');

  IF p_event_type = 'sale_canceled' THEN
    UPDATE public.payment_transactions
    SET status = 'cancelled', failed_at = NOW(), updated_at = NOW(),
        provider_token = COALESCE(p_provider_token, provider_token),
        metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object('payment_method', v_payment_method)
    WHERE id = v_tx.id AND status IN ('pending', 'processing');
    IF NOT v_no_wallet THEN
      PERFORM public.referral_cancel_credit_purchase(v_tx.id);
    END IF;
    IF v_kind = 'seating_plan_fee' THEN
      UPDATE public.seating_plan_fees SET status = 'cancelled', updated_at = NOW()
      WHERE payment_transaction_id = v_tx.id AND status <> 'paid';
    END IF;
    UPDATE public.payment_webhooks SET processing_status = 'processed', processed_at = NOW() WHERE id = v_webhook_id;
    RETURN jsonb_build_object('status', 'cancelled', 'paymentTransactionId', v_tx.id, 'kind', v_kind);
  END IF;

  IF p_event_type IN ('sale_failed', 'payment_failed') THEN
    UPDATE public.payment_transactions
    SET status = 'failed', failed_at = NOW(), updated_at = NOW(),
        provider_token = COALESCE(p_provider_token, provider_token),
        metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object('payment_method', v_payment_method)
    WHERE id = v_tx.id AND status IN ('pending', 'processing');
    IF NOT v_no_wallet THEN
      PERFORM public.referral_cancel_credit_purchase(v_tx.id);
    END IF;
    IF v_kind = 'seating_plan_fee' THEN
      UPDATE public.seating_plan_fees SET status = 'failed', updated_at = NOW()
      WHERE payment_transaction_id = v_tx.id AND status <> 'paid';
      UPDATE public.events
      SET seating_config = COALESCE(seating_config, '{}'::jsonb)
        || jsonb_build_object(
          'option',
          COALESCE(seating_config->'option', '{}'::jsonb)
            || jsonb_build_object('paymentStatus', 'failed')
        ),
        updated_at = NOW()
      WHERE id = NULLIF(v_tx.metadata->>'eventId', '')::UUID;
    END IF;
    UPDATE public.payment_webhooks SET processing_status = 'processed', processed_at = NOW() WHERE id = v_webhook_id;
    RETURN jsonb_build_object('status', 'failed', 'paymentTransactionId', v_tx.id, 'kind', v_kind);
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
      'creditsAdded', CASE WHEN v_no_wallet THEN 0 ELSE v_tx.credits END,
      'kind', v_kind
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

  IF v_kind = 'brief_order_fee' THEN
    UPDATE public.brief_order_fees
    SET status = 'paid', paid_at = NOW()
    WHERE payment_transaction_id = v_tx.id AND status <> 'paid';
    UPDATE public.payment_webhooks SET processing_status = 'processed', processed_at = NOW() WHERE id = v_webhook_id;
    RETURN jsonb_build_object(
      'status', 'completed', 'paymentTransactionId', v_tx.id, 'creditsAdded', 0,
      'kind', v_kind, 'testMode', (v_test_meta <> '{}'::jsonb)
    );
  END IF;

  IF v_kind = 'seating_plan_fee' THEN
    UPDATE public.seating_plan_fees
    SET status = 'paid', paid_at = NOW(), updated_at = NOW()
    WHERE payment_transaction_id = v_tx.id AND status <> 'paid';
    v_event_id := NULLIF(v_tx.metadata->>'eventId', '')::UUID;
    IF v_event_id IS NOT NULL THEN
      PERFORM public.mark_seating_config_paid(v_event_id, v_tx.id, v_tx.paid_at);
    END IF;
    UPDATE public.payment_webhooks SET processing_status = 'processed', processed_at = NOW() WHERE id = v_webhook_id;
    RETURN jsonb_build_object(
      'status', 'completed', 'paymentTransactionId', v_tx.id, 'creditsAdded', 0,
      'kind', v_kind, 'testMode', (v_test_meta <> '{}'::jsonb)
    );
  END IF;

  IF v_kind = 'organizer_invoice' THEN
    PERFORM public.mark_organizer_invoice_paid(v_tx);
    IF COALESCE(v_tx.credits, 0) <= 0 THEN
      UPDATE public.payment_webhooks SET processing_status = 'processed', processed_at = NOW() WHERE id = v_webhook_id;
      RETURN jsonb_build_object(
        'status', 'completed', 'paymentTransactionId', v_tx.id, 'creditsAdded', 0,
        'kind', v_kind, 'invoiceId', v_tx.metadata->>'invoiceId', 'testMode', (v_test_meta <> '{}'::jsonb)
      );
    END IF;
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
    'kind', v_kind,
    'invoiceId', v_tx.metadata->>'invoiceId',
    'testMode', (v_test_meta <> '{}'::jsonb)
  );
END;
$$;


-- Anti-envoi en boucle : on ne renvoie le WhatsApp que pour une nouvelle version de la facture.
ALTER TABLE public.organizer_invoices ADD COLUMN IF NOT EXISTS whatsapp_sent_revision INTEGER NOT NULL DEFAULT 0;
ALTER TABLE public.organizer_invoices ADD COLUMN IF NOT EXISTS whatsapp_paid_sent BOOLEAN NOT NULL DEFAULT FALSE;

CREATE OR REPLACE FUNCTION public.claim_invoice_whatsapp_send(p_invoice_id UUID, p_kind TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_inv public.organizer_invoices%ROWTYPE;
BEGIN
  SELECT * INTO v_inv FROM public.organizer_invoices WHERE id = p_invoice_id FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('send', FALSE, 'reason', 'not_found'); END IF;
  IF p_kind = 'paid' THEN
    IF v_inv.status <> 'paid' OR v_inv.whatsapp_paid_sent THEN RETURN jsonb_build_object('send', FALSE, 'reason', 'already_sent'); END IF;
    UPDATE public.organizer_invoices SET whatsapp_paid_sent = TRUE WHERE id = v_inv.id;
  ELSIF p_kind = 'resend' THEN
    IF v_inv.status <> 'sent' THEN RETURN jsonb_build_object('send', FALSE, 'reason', 'locked'); END IF;
    UPDATE public.organizer_invoices SET whatsapp_sent_revision = v_inv.revision WHERE id = v_inv.id;
  ELSE
    IF v_inv.status <> 'sent' OR v_inv.whatsapp_sent_revision >= v_inv.revision THEN
      RETURN jsonb_build_object('send', FALSE, 'reason', 'already_sent');
    END IF;
    UPDATE public.organizer_invoices SET whatsapp_sent_revision = v_inv.revision WHERE id = v_inv.id;
  END IF;
  RETURN jsonb_build_object('send', TRUE) || public.get_invoice_for_delivery(p_invoice_id);
END;
$$;
REVOKE ALL ON FUNCTION public.claim_invoice_whatsapp_send(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_invoice_whatsapp_send(UUID, TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.get_invoice_by_token(TEXT) TO service_role;
