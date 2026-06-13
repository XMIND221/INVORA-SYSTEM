-- P2 suite : fonctions finance marquées STABLE mais avec INSERT/UPDATE
-- PostgREST exécute les RPC STABLE en transaction read-only → erreur 25006

CREATE OR REPLACE FUNCTION public.get_organizer_balance_summary(p_organizer_id UUID DEFAULT auth.uid())
RETURNS JSONB
LANGUAGE plpgsql
VOLATILE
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

CREATE OR REPLACE FUNCTION public.get_organizer_finance_dashboard(p_organizer_id UUID DEFAULT auth.uid())
RETURNS JSONB
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_permission('finance.view');
  IF p_organizer_id IS NULL OR p_organizer_id <> auth.uid() THEN
    PERFORM public.assert_permission('admin.global');
  END IF;
  RETURN (
    SELECT jsonb_build_object(
      'balance', public.get_organizer_balance_summary(p_organizer_id),
      'stats', (
        SELECT jsonb_build_object(
          'revenueFcfa', COALESCE(SUM(fs.gross_fcfa), 0),
          'invoraCommissionFcfa', COALESCE(SUM(fs.invora_commission_fcfa), 0),
          'partnerCommissionFcfa', COALESCE(SUM(fs.partner_commission_fcfa), 0),
          'settlementCount', COUNT(*)::INTEGER,
          'vendreCount', COALESCE(SUM(CASE WHEN fs.universe = 'vendre' THEN 1 ELSE 0 END), 0)::INTEGER,
          'inviterCount', COALESCE(SUM(CASE WHEN fs.universe = 'inviter' THEN 1 ELSE 0 END), 0)::INTEGER
        )
        FROM public.finance_settlements fs
        JOIN public.events e ON e.id = fs.event_id
        WHERE e.organizer_id = p_organizer_id AND fs.payment_status = 'paid'
      ),
      'pricingVersion', 'inviter-v1 / vendre-v1',
      'commissionVersion', 'partner-inviter-v1 / partner-vendre-v1',
      'currency', 'XOF'
    )
  );
END;
$$;
