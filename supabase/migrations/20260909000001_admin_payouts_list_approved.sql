-- Retraits admin : inclure pending + approved pour le parcours Approuver → Marquer payé.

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
    ) ORDER BY
      CASE r.status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END,
      r.requested_at DESC
    ), '[]'::JSONB)
    INTO v_org
    FROM public.organizer_payout_requests r
    JOIN public.profiles p ON p.id = r.organizer_id
    WHERE r.status IN ('pending', 'approved');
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
    ) ORDER BY
      CASE w.status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END,
      w.requested_at DESC
    ), '[]'::JSONB)
    INTO v_partner
    FROM public.partner_withdrawal_requests w
    JOIN public.partners pt ON pt.id = w.partner_id
    JOIN public.profiles p ON p.id = pt.user_id
    WHERE w.status IN ('pending', 'approved');
  END IF;

  RETURN jsonb_build_object('organizer', v_org, 'partner', v_partner);
END;
$$;

GRANT EXECUTE ON FUNCTION public.list_pending_payouts_admin(TEXT) TO authenticated;
