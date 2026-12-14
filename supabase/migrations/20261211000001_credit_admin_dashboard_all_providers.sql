-- D4 : le tableau admin « Paiements crédits » ne comptait que PayTech.
-- Les achats de crédits passent désormais par Bictorys : on compte tous les fournisseurs.
-- VOLATILE pour que le refus d'accès puisse être journalisé (assert_permission écrit un log).
CREATE OR REPLACE FUNCTION public.get_paytech_credit_admin_dashboard()
RETURNS JSONB
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_today_start TIMESTAMPTZ := date_trunc('day', NOW() AT TIME ZONE 'Africa/Dakar') AT TIME ZONE 'Africa/Dakar';
  v_month_start TIMESTAMPTZ := date_trunc('month', NOW() AT TIME ZONE 'Africa/Dakar') AT TIME ZONE 'Africa/Dakar';
BEGIN
  PERFORM public.assert_permission('admin.global');

  RETURN (
    SELECT jsonb_build_object(
      'paymentsToday', COALESCE(SUM(CASE WHEN pt.status = 'completed' AND pt.paid_at >= v_today_start THEN 1 ELSE 0 END), 0),
      'paymentsMonth', COALESCE(SUM(CASE WHEN pt.status = 'completed' AND pt.paid_at >= v_month_start THEN 1 ELSE 0 END), 0),
      'revenueTodayFcfa', COALESCE(SUM(CASE WHEN pt.status = 'completed' AND pt.paid_at >= v_today_start THEN pt.amount_fcfa ELSE 0 END), 0),
      'revenueMonthFcfa', COALESCE(SUM(CASE WHEN pt.status = 'completed' AND pt.paid_at >= v_month_start THEN pt.amount_fcfa ELSE 0 END), 0),
      'successfulMonth', COALESCE(SUM(CASE WHEN pt.status = 'completed' AND pt.created_at >= v_month_start THEN 1 ELSE 0 END), 0),
      'failedMonth', COALESCE(SUM(CASE WHEN pt.status IN ('failed', 'cancelled', 'expired') AND pt.created_at >= v_month_start THEN 1 ELSE 0 END), 0),
      'creditsSoldToday', COALESCE(SUM(CASE WHEN pt.status = 'completed' AND pt.paid_at >= v_today_start THEN pt.credits ELSE 0 END), 0),
      'creditsSoldMonth', COALESCE(SUM(CASE WHEN pt.status = 'completed' AND pt.paid_at >= v_month_start THEN pt.credits ELSE 0 END), 0),
      'currency', 'XOF'
    )
    FROM public.payment_transactions pt
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_paytech_credit_admin_dashboard() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_paytech_credit_admin_dashboard() TO authenticated;
