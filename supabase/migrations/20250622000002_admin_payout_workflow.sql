-- Vague 3 : workflow admin retraits organisateur + partenaire

CREATE OR REPLACE FUNCTION public.list_pending_payouts_admin(p_scope TEXT DEFAULT 'all')
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_org JSONB := '[]'::JSONB;
  v_partner JSONB := '[]'::JSONB;
BEGIN
  IF NOT public.user_has_permission('admin.global') THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  IF p_scope IN ('all', 'organizer') THEN
    SELECT COALESCE(jsonb_agg(jsonb_build_object(
      'kind', 'organizer',
      'id', r.id,
      'organizerId', r.organizer_id,
      'amountFcfa', r.amount_fcfa,
      'status', r.status,
      'requestedAt', r.requested_at,
      'organizerName', p.full_name
    ) ORDER BY r.requested_at DESC), '[]'::JSONB)
    INTO v_org
    FROM public.organizer_payout_requests r
    JOIN public.profiles p ON p.id = r.organizer_id
    WHERE r.status = 'pending';
  END IF;

  IF p_scope IN ('all', 'partner') THEN
    SELECT COALESCE(jsonb_agg(jsonb_build_object(
      'kind', 'partner',
      'id', w.id,
      'partnerId', w.partner_id,
      'amountFcfa', w.amount_fcfa,
      'status', w.status,
      'requestedAt', w.requested_at,
      'partnerName', p.full_name
    ) ORDER BY w.requested_at DESC), '[]'::JSONB)
    INTO v_partner
    FROM public.partner_withdrawal_requests w
    JOIN public.partners pt ON pt.id = w.partner_id
    JOIN public.profiles p ON p.id = pt.user_id
    WHERE w.status = 'pending';
  END IF;

  RETURN jsonb_build_object('organizer', v_org, 'partner', v_partner);
END;
$$;

CREATE OR REPLACE FUNCTION public.review_organizer_payout(
  p_request_id UUID,
  p_action TEXT,
  p_note TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_req public.organizer_payout_requests%ROWTYPE;
  v_bal JSONB;
  v_available INTEGER;
  v_new_status public.payout_request_status;
BEGIN
  IF NOT public.user_has_permission('admin.global') THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  IF p_action NOT IN ('approve', 'reject') THEN
    RAISE EXCEPTION 'invalid_action';
  END IF;

  SELECT * INTO v_req FROM public.organizer_payout_requests
  WHERE id = p_request_id FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'payout_not_found'; END IF;
  IF v_req.status <> 'pending' THEN RAISE EXCEPTION 'payout_not_pending'; END IF;

  IF p_action = 'reject' THEN
    v_new_status := 'rejected';
    UPDATE public.organizer_payout_requests
    SET status = v_new_status, processed_at = NOW(),
        metadata = COALESCE(metadata, '{}'::JSONB) || jsonb_build_object('note', p_note, 'reviewed_by', auth.uid())
    WHERE id = p_request_id;

    INSERT INTO public.finance_audit_log (entity_type, entity_id, action, amount_fcfa, metadata)
    VALUES ('organizer_payout', p_request_id, 'rejected', v_req.amount_fcfa,
      jsonb_build_object('note', p_note, 'admin_id', auth.uid()));

    RETURN jsonb_build_object('id', p_request_id, 'status', v_new_status);
  END IF;

  v_bal := public.get_organizer_balance_summary(v_req.organizer_id);
  v_available := (v_bal->>'availableFcfa')::INTEGER;
  IF v_req.amount_fcfa > v_available THEN
    RAISE EXCEPTION 'insufficient_balance';
  END IF;

  v_new_status := 'approved';
  UPDATE public.organizer_payout_requests
  SET status = v_new_status, processed_at = NOW(),
      metadata = COALESCE(metadata, '{}'::JSONB) || jsonb_build_object('note', p_note, 'approved_by', auth.uid())
  WHERE id = p_request_id;

  INSERT INTO public.finance_audit_log (entity_type, entity_id, action, amount_fcfa, metadata)
  VALUES ('organizer_payout', p_request_id, 'approved', v_req.amount_fcfa,
    jsonb_build_object('organizer_id', v_req.organizer_id, 'admin_id', auth.uid()));

  RETURN jsonb_build_object('id', p_request_id, 'status', v_new_status);
END;
$$;

CREATE OR REPLACE FUNCTION public.mark_organizer_payout_paid(
  p_request_id UUID,
  p_provider_ref TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_req public.organizer_payout_requests%ROWTYPE;
BEGIN
  IF NOT public.user_has_permission('admin.global') THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  SELECT * INTO v_req FROM public.organizer_payout_requests
  WHERE id = p_request_id FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'payout_not_found'; END IF;
  IF v_req.status NOT IN ('approved', 'pending') THEN
    RAISE EXCEPTION 'payout_not_approvable';
  END IF;

  UPDATE public.organizer_payout_requests
  SET status = 'paid', processed_at = NOW(),
      metadata = COALESCE(metadata, '{}'::JSONB) || jsonb_build_object(
        'provider_ref', p_provider_ref, 'paid_by', auth.uid())
  WHERE id = p_request_id;

  PERFORM public.append_financial_ledger(
    NULL, NULL, v_req.organizer_id, v_req.amount_fcfa, 'payout_paid',
    'organizer', 'withdrawn', NULL, NULL,
    jsonb_build_object('payout_id', p_request_id, 'provider_ref', p_provider_ref)
  );

  INSERT INTO public.finance_audit_log (entity_type, entity_id, action, amount_fcfa, metadata)
  VALUES ('organizer_payout', p_request_id, 'paid', v_req.amount_fcfa,
    jsonb_build_object('provider_ref', p_provider_ref, 'admin_id', auth.uid()));

  RETURN jsonb_build_object('id', p_request_id, 'status', 'paid');
END;
$$;

CREATE OR REPLACE FUNCTION public.review_partner_withdrawal(
  p_request_id UUID,
  p_action TEXT,
  p_note TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_req public.partner_withdrawal_requests%ROWTYPE;
  v_new_status public.partner_withdrawal_status;
BEGIN
  IF NOT public.user_has_permission('admin.global') THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  IF p_action NOT IN ('approve', 'reject') THEN
    RAISE EXCEPTION 'invalid_action';
  END IF;

  SELECT * INTO v_req FROM public.partner_withdrawal_requests
  WHERE id = p_request_id FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'withdrawal_not_found'; END IF;
  IF v_req.status <> 'pending' THEN RAISE EXCEPTION 'withdrawal_not_pending'; END IF;

  v_new_status := CASE WHEN p_action = 'approve' THEN 'approved'::public.partner_withdrawal_status
    ELSE 'rejected'::public.partner_withdrawal_status END;

  UPDATE public.partner_withdrawal_requests
  SET status = v_new_status, processed_at = NOW(),
      metadata = COALESCE(metadata, '{}'::JSONB) || jsonb_build_object('note', p_note, 'reviewed_by', auth.uid())
  WHERE id = p_request_id;

  INSERT INTO public.finance_audit_log (entity_type, entity_id, action, amount_fcfa, metadata)
  VALUES ('partner_withdrawal', p_request_id, p_action, v_req.amount_fcfa,
    jsonb_build_object('partner_id', v_req.partner_id, 'admin_id', auth.uid()));

  RETURN jsonb_build_object('id', p_request_id, 'status', v_new_status);
END;
$$;

CREATE OR REPLACE FUNCTION public.mark_partner_withdrawal_paid(
  p_request_id UUID,
  p_provider_ref TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_req public.partner_withdrawal_requests%ROWTYPE;
  v_user_id UUID;
BEGIN
  IF NOT public.user_has_permission('admin.global') THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  SELECT * INTO v_req FROM public.partner_withdrawal_requests
  WHERE id = p_request_id FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'withdrawal_not_found'; END IF;
  IF v_req.status NOT IN ('approved', 'pending') THEN
    RAISE EXCEPTION 'withdrawal_not_approvable';
  END IF;

  SELECT user_id INTO v_user_id FROM public.partners WHERE id = v_req.partner_id;

  UPDATE public.partner_withdrawal_requests
  SET status = 'paid', processed_at = NOW(),
      metadata = COALESCE(metadata, '{}'::JSONB) || jsonb_build_object(
        'provider_ref', p_provider_ref, 'paid_by', auth.uid())
  WHERE id = p_request_id;

  INSERT INTO public.finance_audit_log (entity_type, entity_id, action, amount_fcfa, metadata)
  VALUES ('partner_withdrawal', p_request_id, 'paid', v_req.amount_fcfa,
    jsonb_build_object('provider_ref', p_provider_ref, 'admin_id', auth.uid()));

  RETURN jsonb_build_object('id', p_request_id, 'status', 'paid');
END;
$$;

GRANT EXECUTE ON FUNCTION public.list_pending_payouts_admin(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.review_organizer_payout(UUID, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.mark_organizer_payout_paid(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.review_partner_withdrawal(UUID, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.mark_partner_withdrawal_paid(UUID, TEXT) TO authenticated;
