-- Admin : séries 30 j + compteurs rails officiels (INVITER / lieux / scanner).
-- Lecture seule. Aucun montant inventé.

CREATE OR REPLACE FUNCTION public.get_platform_admin_dashboard()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_users_total BIGINT;
  v_events_total BIGINT;
  v_events_active BIGINT;
  v_events_ended BIGINT;
  v_credits_sold BIGINT;
  v_credits_consumed BIGINT;
  v_credits_wallets BIGINT;
  v_payments_success BIGINT;
  v_payments_failed BIGINT;
  v_sms_sent BIGINT;
  v_invitations_distributed BIGINT;
  v_scanner_security BIGINT;
  v_scanner_falcon BIGINT;
  v_chart_users JSONB;
  v_chart_events JSONB;
  v_chart_payments JSONB;
  v_chart_credits JSONB;
  v_chart_revenue JSONB;
BEGIN
  PERFORM public.assert_super_admin();

  SELECT COUNT(*) INTO v_users_total
  FROM public.profiles
  WHERE account_status <> 'deleted';

  SELECT COUNT(*) INTO v_events_total FROM public.events;

  SELECT COUNT(*) INTO v_events_active
  FROM public.events
  WHERE status IN ('scheduled', 'published', 'live')
    AND admin_suspended = FALSE;

  SELECT COUNT(*) INTO v_events_ended
  FROM public.events
  WHERE status IN ('ended', 'archived');

  SELECT COALESCE(SUM(pt.credits), 0) INTO v_credits_sold
  FROM public.payment_transactions pt
  WHERE pt.status = 'completed';

  SELECT COALESCE(SUM(ABS(ct.credits)), 0) INTO v_credits_consumed
  FROM public.credit_transactions ct
  WHERE ct.tx_type = 'consumption';

  SELECT COALESCE(SUM(cw.balance), 0) INTO v_credits_wallets
  FROM public.credit_wallets cw;

  SELECT COUNT(*) INTO v_payments_success
  FROM public.payment_transactions
  WHERE status = 'completed';

  SELECT COUNT(*) INTO v_payments_failed
  FROM public.payment_transactions
  WHERE status IN ('failed', 'cancelled', 'expired');

  SELECT COUNT(*) INTO v_sms_sent
  FROM public.notification_deliveries nd
  JOIN public.notification_queue nq ON nq.id = nd.queue_id
  WHERE nq.channel = 'sms'
    AND nd.status IN ('sent', 'delivered', 'opened', 'clicked');

  SELECT COALESCE(SUM(em.invitations_sent), 0) INTO v_invitations_distributed
  FROM public.event_metrics em;

  SELECT
    COUNT(*) FILTER (WHERE revoked_at IS NULL AND amount_fcfa = 1000),
    COUNT(*) FILTER (WHERE revoked_at IS NULL AND amount_fcfa = 2000)
  INTO v_scanner_security, v_scanner_falcon
  FROM public.security_scanner_seats;

  SELECT COALESCE(jsonb_agg(row_to_json(t)::JSONB ORDER BY t.day), '[]'::JSONB)
  INTO v_chart_users
  FROM (
    SELECT date_trunc('day', created_at)::DATE AS day, COUNT(*)::INTEGER AS count
    FROM public.profiles
    WHERE created_at >= NOW() - INTERVAL '30 days'
    GROUP BY 1
    ORDER BY 1
  ) t;

  SELECT COALESCE(jsonb_agg(row_to_json(t)::JSONB ORDER BY t.day), '[]'::JSONB)
  INTO v_chart_events
  FROM (
    SELECT date_trunc('day', created_at)::DATE AS day, COUNT(*)::INTEGER AS count
    FROM public.events
    WHERE created_at >= NOW() - INTERVAL '30 days'
    GROUP BY 1
    ORDER BY 1
  ) t;

  SELECT COALESCE(jsonb_agg(row_to_json(t)::JSONB ORDER BY t.day), '[]'::JSONB)
  INTO v_chart_payments
  FROM (
    SELECT date_trunc('day', COALESCE(paid_at, created_at))::DATE AS day, COUNT(*)::INTEGER AS count
    FROM public.payment_transactions
    WHERE status = 'completed'
      AND COALESCE(paid_at, created_at) >= NOW() - INTERVAL '30 days'
    GROUP BY 1
    ORDER BY 1
  ) t;

  SELECT COALESCE(jsonb_agg(row_to_json(t)::JSONB ORDER BY t.day), '[]'::JSONB)
  INTO v_chart_credits
  FROM (
    SELECT
      date_trunc('day', COALESCE(paid_at, created_at))::DATE AS day,
      COALESCE(SUM(credits), 0)::INTEGER AS count
    FROM public.payment_transactions
    WHERE status = 'completed'
      AND COALESCE(paid_at, created_at) >= NOW() - INTERVAL '30 days'
    GROUP BY 1
    ORDER BY 1
  ) t;

  SELECT COALESCE(jsonb_agg(row_to_json(t)::JSONB ORDER BY t.day), '[]'::JSONB)
  INTO v_chart_revenue
  FROM (
    SELECT
      date_trunc('day', frozen_at)::DATE AS day,
      COALESCE(SUM(gross_fcfa) FILTER (WHERE payment_status = 'paid'), 0)::INTEGER AS "grossFcfa",
      COALESCE(SUM(invora_commission_fcfa) FILTER (WHERE payment_status = 'paid'), 0)::INTEGER AS "commissionFcfa"
    FROM public.finance_settlements
    WHERE universe = 'vendre'
      AND frozen_at >= NOW() - INTERVAL '30 days'
    GROUP BY 1
    ORDER BY 1
  ) t;

  RETURN jsonb_build_object(
    'usersTotal', v_users_total,
    'eventsTotal', v_events_total,
    'eventsActive', v_events_active,
    'eventsEnded', v_events_ended,
    'creditsSold', v_credits_sold,
    'creditsConsumed', v_credits_consumed,
    'creditsInWallets', v_credits_wallets,
    'paymentsSuccess', v_payments_success,
    'paymentsFailed', v_payments_failed,
    'smsSent', v_sms_sent,
    'invitationsDistributed', v_invitations_distributed,
    'scannerSecuritySeats', v_scanner_security,
    'scannerFalconSeats', v_scanner_falcon,
    'charts', jsonb_build_object(
      'users', v_chart_users,
      'events', v_chart_events,
      'payments', v_chart_payments,
      'credits', v_chart_credits,
      'revenue', v_chart_revenue
    )
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_platform_admin_dashboard() TO authenticated;

CREATE OR REPLACE FUNCTION public.get_admin_finance_overview(
  p_from TIMESTAMPTZ DEFAULT (NOW() - INTERVAL '30 days'),
  p_to TIMESTAMPTZ DEFAULT NOW(),
  p_organizer_id UUID DEFAULT NULL,
  p_status TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_settled RECORD;
  v_pending_count INTEGER;
  v_failed_count INTEGER;
  v_series JSONB;
BEGIN
  PERFORM public.assert_permission('admin.global');

  IF p_status IS NOT NULL AND p_status NOT IN ('paid', 'refunded') THEN
    RAISE EXCEPTION 'invalid_status_filter';
  END IF;

  SELECT
    COUNT(*) FILTER (WHERE fs.payment_status = 'paid')::INTEGER AS volume,
    COALESCE(SUM(fs.gross_fcfa) FILTER (WHERE fs.payment_status = 'paid'), 0)::INTEGER AS gross_fcfa,
    COALESCE(SUM(fs.visitor_fee_fcfa) FILTER (WHERE fs.payment_status = 'paid'), 0)::INTEGER AS visitor_fee_fcfa,
    COALESCE(SUM(fs.invora_commission_fcfa) FILTER (WHERE fs.payment_status = 'paid'), 0)::INTEGER AS commission_fcfa,
    COALESCE(SUM(fs.paytech_fee_fcfa) FILTER (WHERE fs.payment_status = 'paid'), 0)::INTEGER AS paytech_fee_fcfa,
    COALESCE(SUM(fs.venue_amount_fcfa) FILTER (WHERE fs.payment_status = 'paid'), 0)::INTEGER AS amount_due_professionals_fcfa,
    COUNT(*) FILTER (WHERE fs.payment_status = 'refunded')::INTEGER AS refunded_count,
    COALESCE(SUM(fs.gross_fcfa) FILTER (WHERE fs.payment_status = 'refunded'), 0)::INTEGER AS refunded_fcfa
  INTO v_settled
  FROM public.finance_settlements fs
  JOIN public.events e ON e.id = fs.event_id
  WHERE fs.universe = 'vendre'
    AND fs.frozen_at BETWEEN p_from AND p_to
    AND (p_organizer_id IS NULL OR e.organizer_id = p_organizer_id)
    AND (p_status IS NULL OR fs.payment_status::TEXT = p_status);

  SELECT COUNT(*) INTO v_pending_count
  FROM public.payment_attempts pa
  JOIN public.transactions t ON t.id = pa.transaction_id
  JOIN public.events e ON e.id = t.event_id
  WHERE pa.universe = 'vendre'
    AND pa.payment_status IN ('pending', 'processing')
    AND pa.created_at BETWEEN p_from AND p_to
    AND (p_organizer_id IS NULL OR e.organizer_id = p_organizer_id);

  SELECT COUNT(*) INTO v_failed_count
  FROM public.payment_attempts pa
  JOIN public.transactions t ON t.id = pa.transaction_id
  JOIN public.events e ON e.id = t.event_id
  WHERE pa.universe = 'vendre'
    AND pa.payment_status IN ('failed', 'expired', 'cancelled')
    AND pa.created_at BETWEEN p_from AND p_to
    AND (p_organizer_id IS NULL OR e.organizer_id = p_organizer_id);

  SELECT COALESCE(jsonb_agg(row_to_json(s)::JSONB ORDER BY s.day), '[]'::JSONB)
  INTO v_series
  FROM (
    SELECT
      date_trunc('day', fs.frozen_at)::DATE AS day,
      COUNT(*) FILTER (WHERE fs.payment_status = 'paid')::INTEGER AS volume,
      COALESCE(SUM(fs.gross_fcfa) FILTER (WHERE fs.payment_status = 'paid'), 0)::INTEGER AS "grossFcfa",
      COALESCE(SUM(fs.invora_commission_fcfa) FILTER (WHERE fs.payment_status = 'paid'), 0)::INTEGER AS "commissionFcfa",
      COALESCE(SUM(fs.venue_amount_fcfa) FILTER (WHERE fs.payment_status = 'paid'), 0)::INTEGER AS "venueFcfa",
      COALESCE(SUM(fs.paytech_fee_fcfa) FILTER (WHERE fs.payment_status = 'paid'), 0)::INTEGER AS "paytechFcfa"
    FROM public.finance_settlements fs
    JOIN public.events e ON e.id = fs.event_id
    WHERE fs.universe = 'vendre'
      AND fs.frozen_at BETWEEN p_from AND p_to
      AND (p_organizer_id IS NULL OR e.organizer_id = p_organizer_id)
      AND (p_status IS NULL OR fs.payment_status::TEXT = p_status)
    GROUP BY 1
    ORDER BY 1
  ) s;

  RETURN jsonb_build_object(
    'periodFrom', p_from,
    'periodTo', p_to,
    'volume', v_settled.volume,
    'grossFcfa', v_settled.gross_fcfa,
    'visitorFeeFcfa', v_settled.visitor_fee_fcfa,
    'commissionFcfa', v_settled.commission_fcfa,
    'paytechFeeFcfa', v_settled.paytech_fee_fcfa,
    'netInvoraRevenueFcfa', v_settled.commission_fcfa - COALESCE(v_settled.paytech_fee_fcfa, 0),
    'amountDueProfessionalsFcfa', v_settled.amount_due_professionals_fcfa,
    'refundedCount', v_settled.refunded_count,
    'refundedFcfa', v_settled.refunded_fcfa,
    'pendingCount', v_pending_count,
    'failedCount', v_failed_count,
    'currency', 'XOF',
    'series', COALESCE(v_series, '[]'::JSONB)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_admin_finance_overview(TIMESTAMPTZ, TIMESTAMPTZ, UUID, TEXT) TO authenticated;
