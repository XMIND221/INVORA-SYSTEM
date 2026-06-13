-- PHASE 24 — Production security hardening (RPC ownership + grants)

CREATE OR REPLACE FUNCTION public.list_user_wallet_accesses(p_user_id UUID DEFAULT auth.uid())
RETURNS SETOF public.wallet_access_unified
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_user_id IS NULL OR p_user_id <> auth.uid() THEN
    IF NOT public.user_has_permission('admin.global') THEN
      RAISE EXCEPTION 'access_denied';
    END IF;
  END IF;
  RETURN QUERY
  SELECT w.*
  FROM public.wallet_access_unified w
  WHERE w.user_id = p_user_id
     OR (w.claimed AND w.claimed_by = p_user_id)
  ORDER BY w.created_at DESC;
END;
$$;

CREATE OR REPLACE FUNCTION public.search_user_wallet_accesses(
  p_user_id UUID,
  p_query TEXT
)
RETURNS SETOF public.wallet_access_unified
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_user_id IS NULL OR p_user_id <> auth.uid() THEN
    IF NOT public.user_has_permission('admin.global') THEN
      RAISE EXCEPTION 'access_denied';
    END IF;
  END IF;
  RETURN QUERY
  SELECT w.*
  FROM public.wallet_access_unified w
  WHERE (w.user_id = p_user_id OR w.claimed_by = p_user_id)
    AND (
      w.holder_name ILIKE '%' || trim(p_query) || '%'
      OR w.phone ILIKE '%' || trim(p_query) || '%'
      OR w.email ILIKE '%' || trim(p_query) || '%'
      OR w.access_code ILIKE '%' || trim(p_query) || '%'
    )
  LIMIT 50;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_organizer_balance_summary(p_organizer_id UUID DEFAULT auth.uid())
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_available INTEGER;
  v_pending INTEGER;
  v_withdrawn INTEGER;
BEGIN
  IF p_organizer_id IS NULL THEN RAISE EXCEPTION 'access_denied'; END IF;
  IF p_organizer_id <> auth.uid() AND NOT public.user_has_permission('admin.global') THEN
    RAISE EXCEPTION 'access_denied';
  END IF;

  SELECT COALESCE(SUM(fs.organizer_net_fcfa), 0) INTO v_available
  FROM public.finance_settlements fs
  JOIN public.events e ON e.id = fs.event_id
  WHERE e.organizer_id = p_organizer_id AND fs.payment_status = 'paid';

  SELECT COALESCE(SUM(amount_fcfa), 0) INTO v_withdrawn
  FROM public.organizer_payout_requests
  WHERE organizer_id = p_organizer_id AND status = 'paid';

  SELECT COALESCE(SUM(amount_fcfa), 0) INTO v_pending
  FROM public.organizer_payout_requests
  WHERE organizer_id = p_organizer_id AND status = 'pending';

  v_available := GREATEST(v_available - v_withdrawn - v_pending, 0);

  INSERT INTO public.organizer_balances (organizer_id, available_fcfa, pending_fcfa, withdrawn_fcfa, updated_at)
  VALUES (p_organizer_id, v_available, v_pending, v_withdrawn, NOW())
  ON CONFLICT (organizer_id) DO UPDATE
  SET available_fcfa = EXCLUDED.available_fcfa,
      pending_fcfa = EXCLUDED.pending_fcfa,
      withdrawn_fcfa = EXCLUDED.withdrawn_fcfa,
      updated_at = NOW();

  RETURN jsonb_build_object(
    'availableFcfa', v_available,
    'pendingFcfa', v_pending,
    'withdrawnFcfa', v_withdrawn,
    'currency', 'XOF'
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.get_finance_report(
  p_scope TEXT,
  p_event_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rows JSONB;
BEGIN
  IF p_scope = 'organizer' THEN
    PERFORM public.assert_permission('finance.view');
    SELECT COALESCE(jsonb_agg(row_to_json(x)), '[]'::JSONB) INTO v_rows
    FROM (
      SELECT
        fs.created_at AS at,
        fs.reference_code AS reference,
        fs.universe::TEXT,
        fs.gross_fcfa,
        fs.invora_commission_fcfa,
        fs.partner_commission_fcfa,
        fs.organizer_net_fcfa,
        fs.payment_status::TEXT AS status
      FROM public.finance_settlements fs
      JOIN public.events e ON e.id = fs.event_id
      WHERE e.organizer_id = auth.uid()
        AND (p_event_id IS NULL OR fs.event_id = p_event_id)
      ORDER BY fs.created_at DESC
      LIMIT 500
    ) x;
  ELSIF p_scope = 'partner' THEN
    PERFORM public.assert_permission('finance.partner');
    SELECT COALESCE(jsonb_agg(row_to_json(x)), '[]'::JSONB) INTO v_rows
    FROM (
      SELECT
        pcl.created_at AS at,
        pcl.commission_fcfa,
        pcl.universe::TEXT,
        pcl.reference_type,
        pcl.frozen_at
      FROM public.partner_commission_ledger pcl
      JOIN public.partners p ON p.id = pcl.partner_id
      WHERE p.user_id = auth.uid()
      ORDER BY pcl.created_at DESC
      LIMIT 500
    ) x;
  ELSIF p_scope = 'invora' THEN
    PERFORM public.assert_permission('admin.global');
    SELECT COALESCE(jsonb_agg(row_to_json(x)), '[]'::JSONB) INTO v_rows
    FROM (
      SELECT
        fs.created_at AS at,
        fs.reference_code AS reference,
        fs.universe::TEXT,
        fs.gross_fcfa,
        fs.invora_commission_fcfa,
        fs.partner_commission_fcfa,
        fs.organizer_net_fcfa,
        fs.payment_status::TEXT AS status
      FROM public.finance_settlements fs
      ORDER BY fs.created_at DESC
      LIMIT 200
    ) x;
  ELSE
    RAISE EXCEPTION 'invalid_scope';
  END IF;

  RETURN jsonb_build_object('rows', COALESCE(v_rows, '[]'::JSONB));
END;
$$;

CREATE OR REPLACE FUNCTION public.create_partner_withdrawal_request(
  p_partner_id UUID,
  p_amount_fcfa INTEGER
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_wallet JSONB;
  v_available INTEGER;
  v_id UUID;
BEGIN
  IF p_amount_fcfa <= 0 THEN RAISE EXCEPTION 'invalid_amount'; END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.partners p
    WHERE p.id = p_partner_id AND p.user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'access_denied';
  END IF;

  v_wallet := public.get_partner_wallet_summary(p_partner_id);
  v_available := COALESCE((v_wallet->>'availableFcfa')::INTEGER, 0);

  IF p_amount_fcfa > v_available THEN
    RAISE EXCEPTION 'insufficient_balance';
  END IF;

  INSERT INTO public.partner_withdrawal_requests (partner_id, amount_fcfa, status)
  VALUES (p_partner_id, p_amount_fcfa, 'pending')
  RETURNING id INTO v_id;

  INSERT INTO public.partner_commission_audit (partner_id, commission_fcfa, source, metadata)
  VALUES (p_partner_id, 0, 'withdrawal_requested', jsonb_build_object('withdrawal_id', v_id, 'amount_fcfa', p_amount_fcfa));

  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_partner_dashboard(p_user_id UUID DEFAULT auth.uid())
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_partner public.partners%ROWTYPE;
  v_campaigns JSONB;
  v_wallet JSONB;
  v_analytics JSONB;
BEGIN
  IF p_user_id IS NULL OR p_user_id <> auth.uid() THEN
    IF NOT public.user_has_permission('admin.global') THEN
      RAISE EXCEPTION 'access_denied';
    END IF;
  END IF;

  SELECT * INTO v_partner FROM public.partners WHERE user_id = p_user_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('profile', NULL, 'campaigns', '[]'::JSONB);
  END IF;

  PERFORM public.refresh_partner_campaigns(v_partner.id);

  SELECT COALESCE(jsonb_agg(row_to_json(camp)::JSONB ORDER BY camp.event_title), '[]'::JSONB)
  INTO v_campaigns
  FROM (
    SELECT
      pc.id,
      pc.event_id AS "eventId",
      e.title AS "eventTitle",
      to_char(e.starts_at, 'DD MON') AS "dateLabel",
      pc.universe,
      pc.campaign_code AS "campaignCode",
      pc.share_path AS "sharePath",
      pc.is_active AS "isActive",
      COALESCE((SELECT COUNT(*)::INTEGER FROM public.partner_tracking_events t
        WHERE t.campaign_id = pc.id AND t.kind = 'click'), 0) AS clicks,
      COALESCE((SELECT COUNT(*)::INTEGER FROM public.partner_tracking_events t
        WHERE t.campaign_id = pc.id AND t.kind = 'open'), 0) AS opens,
      COALESCE((SELECT COUNT(*)::INTEGER FROM public.partner_commission_ledger l
        WHERE l.campaign_id = pc.id), 0) AS conversions,
      COALESCE((SELECT COUNT(*)::INTEGER FROM public.partner_commission_ledger l
        WHERE l.campaign_id = pc.id AND l.universe = 'inviter'), 0) AS "invitationsGenerated",
      COALESCE((SELECT COUNT(*)::INTEGER FROM public.partner_commission_ledger l
        WHERE l.campaign_id = pc.id AND l.universe = 'vendre'), 0) AS "ticketsSold",
      COALESCE((SELECT SUM(l.commission_fcfa)::INTEGER FROM public.partner_commission_ledger l
        WHERE l.campaign_id = pc.id), 0) AS "commissionFcfa"
    FROM public.partner_campaigns pc
    JOIN public.events e ON e.id = pc.event_id
    WHERE pc.partner_id = v_partner.id
  ) camp;

  v_wallet := public.get_partner_wallet_summary(v_partner.id);

  SELECT jsonb_build_object(
    'clicks', COALESCE(SUM((elem->>'clicks')::INTEGER), 0),
    'opens', COALESCE(SUM((elem->>'opens')::INTEGER), 0),
    'conversions', COALESCE(SUM((elem->>'conversions')::INTEGER), 0),
    'invitations', COALESCE(SUM((elem->>'invitationsGenerated')::INTEGER), 0),
    'sales', COALESCE(SUM((elem->>'ticketsSold')::INTEGER), 0),
    'commissionFcfa', COALESCE(SUM((elem->>'commissionFcfa')::INTEGER), 0),
    'campaigns', COALESCE(jsonb_array_length(v_campaigns), 0)
  )
  INTO v_analytics
  FROM jsonb_array_elements(COALESCE(v_campaigns, '[]'::JSONB)) AS elem;

  RETURN jsonb_build_object(
    'profile', jsonb_build_object(
      'id', v_partner.id,
      'userId', v_partner.user_id,
      'partnerCode', v_partner.code,
      'displayId', 'PART-' || upper(substr(replace(v_partner.id::text, '-', ''), 1, 6))
    ),
    'campaigns', v_campaigns,
    'wallet', v_wallet,
    'analytics', v_analytics
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.freeze_finance_settlement(UUID) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.freeze_finance_settlement(UUID) TO service_role;
