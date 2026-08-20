-- Fix: get_platform_admin_dashboard était STABLE mais écrivait dans audit_logs
-- → "cannot execute INSERT in a read-only transaction"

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
  v_payments_success BIGINT;
  v_payments_failed BIGINT;
  v_sms_sent BIGINT;
  v_invitations_distributed BIGINT;
  v_chart_users JSONB;
  v_chart_events JSONB;
  v_chart_payments JSONB;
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

  RETURN jsonb_build_object(
    'usersTotal', v_users_total,
    'eventsTotal', v_events_total,
    'eventsActive', v_events_active,
    'eventsEnded', v_events_ended,
    'creditsSold', v_credits_sold,
    'creditsConsumed', v_credits_consumed,
    'paymentsSuccess', v_payments_success,
    'paymentsFailed', v_payments_failed,
    'smsSent', v_sms_sent,
    'invitationsDistributed', v_invitations_distributed,
    'charts', jsonb_build_object(
      'users', v_chart_users,
      'events', v_chart_events,
      'payments', v_chart_payments
    )
  );
END;
$$;
