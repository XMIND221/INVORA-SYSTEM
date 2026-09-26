-- Admin Parrainage Gagnant : vue d’ensemble, dossier complet, partenaires, retraits, commissions.

CREATE OR REPLACE FUNCTION public.referral_admin_wallet(p_partner_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_available INTEGER;
  v_pending INTEGER;
  v_earned INTEGER;
  v_withdrawn INTEGER;
  v_held INTEGER;
BEGIN
  SELECT
    COALESCE(SUM(commission_fcfa) FILTER (WHERE status = 'available'), 0),
    COALESCE(SUM(commission_fcfa) FILTER (WHERE status = 'pending'), 0),
    COALESCE(SUM(commission_fcfa) FILTER (WHERE status IN ('available', 'pending')), 0)
  INTO v_available, v_pending, v_earned
  FROM public.referral_commissions
  WHERE partner_id = p_partner_id;

  SELECT COALESCE(SUM(amount_fcfa), 0) INTO v_withdrawn
  FROM public.referral_withdrawals
  WHERE partner_id = p_partner_id AND status = 'paid';

  SELECT COALESCE(SUM(amount_fcfa), 0) INTO v_held
  FROM public.referral_withdrawals
  WHERE partner_id = p_partner_id AND status IN ('requested', 'reviewing');

  RETURN jsonb_build_object(
    'availableFcfa', GREATEST(v_available - v_held, 0),
    'pendingFcfa', v_pending,
    'earnedFcfa', v_earned,
    'withdrawnFcfa', v_withdrawn,
    'heldFcfa', v_held
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.get_referral_admin_overview()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pending INTEGER;
  v_approved INTEGER;
  v_partners INTEGER;
  v_active INTEGER;
  v_wd INTEGER;
  v_comm_pending INTEGER;
  v_comm_avail INTEGER;
  v_wd_paid INTEGER;
BEGIN
  PERFORM public.assert_permission('admin.global');

  SELECT COUNT(*) INTO v_pending FROM public.referral_applications WHERE status = 'pending';
  SELECT COUNT(*) INTO v_approved FROM public.referral_applications WHERE status = 'approved';
  SELECT COUNT(*) INTO v_partners FROM public.referral_partners;
  SELECT COUNT(*) INTO v_active FROM public.referral_partners WHERE is_active;
  SELECT COUNT(*) INTO v_wd FROM public.referral_withdrawals WHERE status IN ('requested', 'reviewing');

  SELECT
    COALESCE(SUM(commission_fcfa) FILTER (WHERE status = 'pending'), 0),
    COALESCE(SUM(commission_fcfa) FILTER (WHERE status = 'available'), 0)
  INTO v_comm_pending, v_comm_avail
  FROM public.referral_commissions;

  SELECT COALESCE(SUM(amount_fcfa), 0) INTO v_wd_paid
  FROM public.referral_withdrawals
  WHERE status = 'paid';

  RETURN jsonb_build_object(
    'pendingApplications', v_pending,
    'approvedApplications', v_approved,
    'partners', v_partners,
    'activePartners', v_active,
    'withdrawalsOpen', v_wd,
    'commissionsPendingFcfa', v_comm_pending,
    'commissionsAvailableFcfa', v_comm_avail,
    'withdrawalsPaidFcfa', v_wd_paid
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.list_referral_admin_applications(
  p_status public.referral_application_status DEFAULT NULL,
  p_search TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_q TEXT := NULLIF(lower(trim(COALESCE(p_search, ''))), '');
BEGIN
  PERFORM public.assert_permission('admin.global');
  RETURN COALESCE((
    SELECT jsonb_agg(row_json ORDER BY created_at DESC)
    FROM (
      SELECT
        jsonb_build_object(
          'id', a.id,
          'user_id', a.user_id,
          'category', a.category,
          'activity_name', a.activity_name,
          'activity_city', a.activity_city,
          'activity_phone', a.activity_phone,
          'activity_email', a.activity_email,
          'proof_note', a.proof_note,
          'first_name', a.first_name,
          'last_name', a.last_name,
          'phone', a.phone,
          'email', a.email,
          'payout_method', a.payout_method,
          'payout_contact', a.payout_contact,
          'status', a.status,
          'rejection_reason', a.rejection_reason,
          'reviewed_by', a.reviewed_by,
          'reviewed_at', a.reviewed_at,
          'created_at', a.created_at,
          'updated_at', a.updated_at,
          'partner_id', p.id,
          'partner_code', p.code,
          'partner_tier', p.status_tier,
          'partner_active', p.is_active
        ) AS row_json,
        a.created_at
      FROM public.referral_applications a
      LEFT JOIN public.referral_partners p ON p.user_id = a.user_id
      WHERE (p_status IS NULL OR a.status = p_status)
        AND (
          v_q IS NULL
          OR lower(a.activity_name) LIKE '%' || v_q || '%'
          OR lower(a.activity_city) LIKE '%' || v_q || '%'
          OR lower(a.first_name) LIKE '%' || v_q || '%'
          OR lower(a.last_name) LIKE '%' || v_q || '%'
          OR lower(a.email) LIKE '%' || v_q || '%'
          OR lower(a.phone) LIKE '%' || v_q || '%'
          OR lower(COALESCE(p.code, '')) LIKE '%' || v_q || '%'
        )
      ORDER BY a.created_at DESC
      LIMIT 200
    ) q
  ), '[]'::JSONB);
END;
$$;

CREATE OR REPLACE FUNCTION public.get_referral_admin_dossier(
  p_application_id UUID DEFAULT NULL,
  p_partner_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_app public.referral_applications%ROWTYPE;
  v_p public.referral_partners%ROWTYPE;
  v_clients INTEGER;
  v_clicks INTEGER;
  v_purchases INTEGER;
BEGIN
  PERFORM public.assert_permission('admin.global');

  IF p_application_id IS NOT NULL THEN
    SELECT * INTO v_app FROM public.referral_applications WHERE id = p_application_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'application_not_found'; END IF;
    SELECT * INTO v_p FROM public.referral_partners WHERE user_id = v_app.user_id;
  ELSIF p_partner_id IS NOT NULL THEN
    SELECT * INTO v_p FROM public.referral_partners WHERE id = p_partner_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'partner_not_found'; END IF;
    IF v_p.application_id IS NOT NULL THEN
      SELECT * INTO v_app FROM public.referral_applications WHERE id = v_p.application_id;
    ELSE
      SELECT * INTO v_app
      FROM public.referral_applications
      WHERE user_id = v_p.user_id
      ORDER BY created_at DESC
      LIMIT 1;
    END IF;
  ELSE
    RAISE EXCEPTION 'missing_id';
  END IF;

  IF v_p.id IS NOT NULL THEN
    SELECT COUNT(DISTINCT client_user_id) INTO v_clients
    FROM public.referral_attributions WHERE partner_id = v_p.id;
    SELECT COUNT(*) INTO v_clicks
    FROM public.referral_events WHERE partner_id = v_p.id AND kind = 'click';
    SELECT COUNT(*) INTO v_purchases
    FROM public.referral_commissions
    WHERE partner_id = v_p.id AND status IN ('available', 'pending');
  ELSE
    v_clients := 0;
    v_clicks := 0;
    v_purchases := 0;
  END IF;

  RETURN jsonb_build_object(
    'application', CASE WHEN v_app.id IS NULL THEN NULL ELSE to_jsonb(v_app) END,
    'partner', CASE WHEN v_p.id IS NULL THEN NULL ELSE to_jsonb(v_p) END,
    'wallet', CASE WHEN v_p.id IS NULL THEN NULL ELSE public.referral_admin_wallet(v_p.id) END,
    'stats', jsonb_build_object(
      'clients', v_clients,
      'clicks', v_clicks,
      'purchases', v_purchases
    ),
    'commissions', CASE WHEN v_p.id IS NULL THEN '[]'::JSONB ELSE COALESCE((
      SELECT jsonb_agg(x ORDER BY (x->>'created_at') DESC)
      FROM (
        SELECT jsonb_build_object(
          'id', c.id,
          'client_user_id', c.client_user_id,
          'client_email', pr.email,
          'client_name', COALESCE(pr.full_name, pr.public_name, pr.email),
          'credits', c.credits,
          'catalog_fcfa', c.catalog_fcfa,
          'discount_fcfa', c.discount_fcfa,
          'paid_fcfa', c.paid_fcfa,
          'commission_fcfa', c.commission_fcfa,
          'status', c.status,
          'created_at', c.created_at
        ) AS x
        FROM public.referral_commissions c
        LEFT JOIN public.profiles pr ON pr.id = c.client_user_id
        WHERE c.partner_id = v_p.id
        ORDER BY c.created_at DESC
        LIMIT 50
      ) q
    ), '[]'::JSONB) END,
    'withdrawals', CASE WHEN v_p.id IS NULL THEN '[]'::JSONB ELSE COALESCE((
      SELECT jsonb_agg(to_jsonb(w) ORDER BY w.requested_at DESC)
      FROM public.referral_withdrawals w
      WHERE w.partner_id = v_p.id
    ), '[]'::JSONB) END,
    'attributions', CASE WHEN v_p.id IS NULL THEN '[]'::JSONB ELSE COALESCE((
      SELECT jsonb_agg(x ORDER BY (x->>'starts_at') DESC)
      FROM (
        SELECT jsonb_build_object(
          'id', t.id,
          'client_user_id', t.client_user_id,
          'client_email', pr.email,
          'client_name', COALESCE(pr.full_name, pr.public_name, pr.email),
          'status', t.status,
          'starts_at', t.starts_at,
          'ends_at', t.ends_at
        ) AS x
        FROM public.referral_attributions t
        LEFT JOIN public.profiles pr ON pr.id = t.client_user_id
        WHERE t.partner_id = v_p.id
        ORDER BY t.starts_at DESC
        LIMIT 80
      ) q
    ), '[]'::JSONB) END,
    'events', CASE WHEN v_p.id IS NULL THEN '[]'::JSONB ELSE COALESCE((
      SELECT jsonb_agg(to_jsonb(e) ORDER BY e.created_at DESC)
      FROM (
        SELECT id, kind, metadata, created_at
        FROM public.referral_events
        WHERE partner_id = v_p.id
        ORDER BY created_at DESC
        LIMIT 30
      ) e
    ), '[]'::JSONB) END
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.list_referral_admin_partners(p_search TEXT DEFAULT NULL)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_q TEXT := NULLIF(lower(trim(COALESCE(p_search, ''))), '');
BEGIN
  PERFORM public.assert_permission('admin.global');
  RETURN COALESCE((
    SELECT jsonb_agg(row_json ORDER BY created_at DESC)
    FROM (
      SELECT
        jsonb_build_object(
          'id', p.id,
          'user_id', p.user_id,
          'application_id', p.application_id,
          'code', p.code,
          'category', p.category,
          'activity_name', p.activity_name,
          'status_tier', p.status_tier,
          'is_active', p.is_active,
          'payout_method', p.payout_method,
          'payout_contact', p.payout_contact,
          'payout_verified', p.payout_verified,
          'created_at', p.created_at,
          'first_name', a.first_name,
          'last_name', a.last_name,
          'email', COALESCE(a.email, pr.email),
          'phone', COALESCE(a.phone, pr.phone),
          'activity_city', a.activity_city,
          'wallet', public.referral_admin_wallet(p.id),
          'clients', (
            SELECT COUNT(DISTINCT client_user_id)
            FROM public.referral_attributions t
            WHERE t.partner_id = p.id
          )
        ) AS row_json,
        p.created_at
      FROM public.referral_partners p
      LEFT JOIN public.referral_applications a ON a.id = p.application_id
      LEFT JOIN public.profiles pr ON pr.id = p.user_id
      WHERE (
        v_q IS NULL
        OR lower(p.code) LIKE '%' || v_q || '%'
        OR lower(p.activity_name) LIKE '%' || v_q || '%'
        OR lower(COALESCE(a.email, pr.email, '')) LIKE '%' || v_q || '%'
        OR lower(COALESCE(a.first_name, '')) LIKE '%' || v_q || '%'
        OR lower(COALESCE(a.last_name, '')) LIKE '%' || v_q || '%'
      )
      ORDER BY p.created_at DESC
      LIMIT 200
    ) q
  ), '[]'::JSONB);
END;
$$;

CREATE OR REPLACE FUNCTION public.list_referral_admin_withdrawals(
  p_status public.referral_withdrawal_status DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_permission('admin.global');
  RETURN COALESCE((
    SELECT jsonb_agg(x ORDER BY (x->>'requested_at') DESC)
    FROM (
      SELECT jsonb_build_object(
        'id', w.id,
        'partner_id', w.partner_id,
        'amount_fcfa', w.amount_fcfa,
        'status', w.status,
        'requested_at', w.requested_at,
        'processed_at', w.processed_at,
        'note', w.note,
        'partner_code', p.code,
        'activity_name', p.activity_name,
        'payout_method', p.payout_method,
        'payout_contact', p.payout_contact,
        'payout_verified', p.payout_verified
      ) AS x
      FROM public.referral_withdrawals w
      JOIN public.referral_partners p ON p.id = w.partner_id
      WHERE p_status IS NULL OR w.status = p_status
      ORDER BY w.requested_at DESC
      LIMIT 200
    ) q
  ), '[]'::JSONB);
END;
$$;

CREATE OR REPLACE FUNCTION public.list_referral_admin_commissions(
  p_partner_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_permission('admin.global');
  RETURN COALESCE((
    SELECT jsonb_agg(x ORDER BY (x->>'created_at') DESC)
    FROM (
      SELECT jsonb_build_object(
        'id', c.id,
        'partner_id', c.partner_id,
        'partner_code', p.code,
        'activity_name', p.activity_name,
        'client_user_id', c.client_user_id,
        'client_email', pr.email,
        'client_name', COALESCE(pr.full_name, pr.public_name, pr.email),
        'credits', c.credits,
        'catalog_fcfa', c.catalog_fcfa,
        'discount_fcfa', c.discount_fcfa,
        'paid_fcfa', c.paid_fcfa,
        'commission_fcfa', c.commission_fcfa,
        'status', c.status,
        'created_at', c.created_at
      ) AS x
      FROM public.referral_commissions c
      JOIN public.referral_partners p ON p.id = c.partner_id
      LEFT JOIN public.profiles pr ON pr.id = c.client_user_id
      WHERE p_partner_id IS NULL OR c.partner_id = p_partner_id
      ORDER BY c.created_at DESC
      LIMIT 200
    ) q
  ), '[]'::JSONB);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_set_referral_partner_active(
  p_id UUID,
  p_active BOOLEAN
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_permission('admin.global');
  UPDATE public.referral_partners
  SET is_active = p_active
  WHERE id = p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'partner_not_found'; END IF;
  IF NOT p_active THEN
    UPDATE public.referral_applications
    SET status = 'suspended', reviewed_by = auth.uid(), reviewed_at = NOW()
    WHERE user_id = (SELECT user_id FROM public.referral_partners WHERE id = p_id)
      AND status = 'approved';
  END IF;
  RETURN jsonb_build_object('id', p_id, 'isActive', p_active);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_set_referral_payout_verified(
  p_id UUID,
  p_verified BOOLEAN
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_permission('admin.global');
  UPDATE public.referral_partners
  SET payout_verified = p_verified
  WHERE id = p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'partner_not_found'; END IF;
  RETURN jsonb_build_object('id', p_id, 'payoutVerified', p_verified);
END;
$$;

GRANT EXECUTE ON FUNCTION public.referral_admin_wallet(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_referral_admin_overview() TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_referral_admin_applications(public.referral_application_status, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_referral_admin_dossier(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_referral_admin_partners(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_referral_admin_withdrawals(public.referral_withdrawal_status) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_referral_admin_commissions(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_referral_partner_active(UUID, BOOLEAN) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_referral_payout_verified(UUID, BOOLEAN) TO authenticated;
