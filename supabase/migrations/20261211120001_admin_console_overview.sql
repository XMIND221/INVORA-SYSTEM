-- Console administrateur INVORA (app mobile) — lectures agrégées manquantes.
-- Lecture seule : aucun changement de données, aucune modification des fonctions existantes.
-- Chaque fonction exige la permission admin.global.

-- 1. Compteurs des onglets (un seul appel pour toute la console).
CREATE OR REPLACE FUNCTION public.get_platform_admin_console_counters()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_users JSONB;
  v_organizers BIGINT;
  v_pros JSONB;
  v_events JSONB;
  v_payments JSONB;
  v_payouts JSONB;
  v_referral JSONB;
  v_support JSONB;
BEGIN
  PERFORM public.assert_permission('admin.global');

  SELECT jsonb_build_object(
    'total', COUNT(*) FILTER (WHERE account_status <> 'deleted'),
    'active', COUNT(*) FILTER (WHERE account_status = 'active'),
    'suspended', COUNT(*) FILTER (WHERE account_status = 'suspended')
  ) INTO v_users
  FROM public.profiles;

  SELECT COUNT(DISTINCT e.organizer_id) INTO v_organizers
  FROM public.events e
  JOIN public.profiles p ON p.id = e.organizer_id
  WHERE p.account_status <> 'deleted';

  SELECT jsonb_build_object(
    'pending', COUNT(*) FILTER (WHERE status = 'pending'),
    'approved', COUNT(*) FILTER (WHERE status = 'approved'),
    'suspended', COUNT(*) FILTER (WHERE status = 'suspended'),
    'rejected', COUNT(*) FILTER (WHERE status = 'rejected')
  ) INTO v_pros
  FROM public.professional_applications;

  SELECT jsonb_build_object(
    'total', COUNT(*),
    'active', COUNT(*) FILTER (
      WHERE status IN ('scheduled', 'published', 'live') AND admin_suspended = FALSE
    ),
    'suspended', COUNT(*) FILTER (WHERE admin_suspended = TRUE),
    'ended', COUNT(*) FILTER (WHERE status IN ('ended', 'archived')),
    'draft', COUNT(*) FILTER (WHERE status = 'draft')
  ) INTO v_events
  FROM public.events;

  SELECT jsonb_build_object(
    'completed', COUNT(*) FILTER (WHERE status = 'completed'),
    'pending', COUNT(*) FILTER (WHERE status IN ('pending', 'processing')),
    'anomalies', COUNT(*) FILTER (WHERE status IN ('failed', 'cancelled', 'expired'))
  ) INTO v_payments
  FROM public.payment_transactions;

  SELECT jsonb_build_object(
    'todo',
      (SELECT COUNT(*) FROM public.organizer_payout_requests WHERE status::TEXT = 'pending')
      + (SELECT COUNT(*) FROM public.partner_withdrawal_requests WHERE status::TEXT = 'pending')
      + (SELECT COUNT(*) FROM public.referral_withdrawals WHERE status::TEXT = 'requested'),
    'approved',
      (SELECT COUNT(*) FROM public.organizer_payout_requests WHERE status::TEXT = 'approved')
      + (SELECT COUNT(*) FROM public.partner_withdrawal_requests WHERE status::TEXT = 'approved')
      + (SELECT COUNT(*) FROM public.referral_withdrawals WHERE status::TEXT = 'reviewing'),
    'paid',
      (SELECT COUNT(*) FROM public.organizer_payout_requests WHERE status::TEXT = 'paid')
      + (SELECT COUNT(*) FROM public.partner_withdrawal_requests WHERE status::TEXT = 'paid')
      + (SELECT COUNT(*) FROM public.referral_withdrawals WHERE status::TEXT = 'paid'),
    'rejected',
      (SELECT COUNT(*) FROM public.organizer_payout_requests WHERE status::TEXT IN ('rejected', 'cancelled'))
      + (SELECT COUNT(*) FROM public.partner_withdrawal_requests WHERE status::TEXT IN ('rejected', 'cancelled'))
      + (SELECT COUNT(*) FROM public.referral_withdrawals WHERE status::TEXT = 'rejected')
  ) INTO v_payouts;

  SELECT jsonb_build_object(
    'applicationsPending',
      (SELECT COUNT(*) FROM public.referral_applications WHERE status::TEXT = 'pending'),
    'applicationsApproved',
      (SELECT COUNT(*) FROM public.referral_applications WHERE status::TEXT = 'approved'),
    'applicationsRejected',
      (SELECT COUNT(*) FROM public.referral_applications WHERE status::TEXT IN ('rejected', 'suspended')),
    'partners', (SELECT COUNT(*) FROM public.referral_partners),
    'partnersActive', (SELECT COUNT(*) FROM public.referral_partners WHERE is_active)
  ) INTO v_referral;

  SELECT jsonb_build_object(
    'open', COUNT(*) FILTER (WHERE status = 'open'),
    'inProgress', COUNT(*) FILTER (WHERE status = 'in_progress'),
    'closed', COUNT(*) FILTER (WHERE status IN ('resolved', 'closed')),
    'urgent', COUNT(*) FILTER (WHERE priority = 'urgent' AND status IN ('open', 'in_progress'))
  ) INTO v_support
  FROM public.platform_support_tickets;

  RETURN jsonb_build_object(
    'users', v_users,
    'organizers', v_organizers,
    'professionals', v_pros,
    'events', v_events,
    'payments', v_payments,
    'payouts', v_payouts,
    'referral', v_referral,
    'support', v_support
  );
END;
$$;

-- 2. Retraits unifiés : organisateurs, partenaires (ancien moteur) et parrainage.
--    p_bucket : todo (à traiter) | approved (à payer) | paid (payés) | rejected (refusés).
CREATE OR REPLACE FUNCTION public.list_platform_admin_payouts(
  p_bucket TEXT DEFAULT 'todo',
  p_limit INTEGER DEFAULT 100
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_limit INTEGER := GREATEST(1, LEAST(COALESCE(p_limit, 100), 200));
  v_org TEXT[];
  v_partner TEXT[];
  v_referral TEXT[];
BEGIN
  PERFORM public.assert_permission('admin.global');

  CASE COALESCE(p_bucket, 'todo')
    WHEN 'todo' THEN
      v_org := ARRAY['pending']; v_partner := ARRAY['pending']; v_referral := ARRAY['requested'];
    WHEN 'approved' THEN
      v_org := ARRAY['approved']; v_partner := ARRAY['approved']; v_referral := ARRAY['reviewing'];
    WHEN 'paid' THEN
      v_org := ARRAY['paid']; v_partner := ARRAY['paid']; v_referral := ARRAY['paid'];
    WHEN 'rejected' THEN
      v_org := ARRAY['rejected', 'cancelled'];
      v_partner := ARRAY['rejected', 'cancelled'];
      v_referral := ARRAY['rejected'];
    ELSE
      RAISE EXCEPTION 'invalid_bucket';
  END CASE;

  RETURN COALESCE((
    SELECT jsonb_agg(x ORDER BY (x->>'requestedAt') DESC)
    FROM (
      SELECT x FROM (
        SELECT jsonb_build_object(
          'kind', 'organizer',
          'id', r.id,
          'beneficiaryName', COALESCE(p.full_name, p.email),
          'beneficiaryEmail', p.email,
          'amountFcfa', r.amount_fcfa,
          'status', r.status::TEXT,
          'requestedAt', r.requested_at,
          'processedAt', r.processed_at,
          'payoutMethod', NULL,
          'payoutContact', NULL,
          'payoutVerified', NULL
        ) AS x
        FROM public.organizer_payout_requests r
        JOIN public.profiles p ON p.id = r.organizer_id
        WHERE r.status::TEXT = ANY (v_org)

        UNION ALL

        SELECT jsonb_build_object(
          'kind', 'partner',
          'id', w.id,
          'beneficiaryName', COALESCE(p.full_name, p.email),
          'beneficiaryEmail', p.email,
          'amountFcfa', w.amount_fcfa,
          'status', w.status::TEXT,
          'requestedAt', w.requested_at,
          'processedAt', w.processed_at,
          'payoutMethod', NULL,
          'payoutContact', NULL,
          'payoutVerified', NULL
        )
        FROM public.partner_withdrawal_requests w
        JOIN public.partners pt ON pt.id = w.partner_id
        JOIN public.profiles p ON p.id = pt.user_id
        WHERE w.status::TEXT = ANY (v_partner)

        UNION ALL

        SELECT jsonb_build_object(
          'kind', 'referral',
          'id', w.id,
          'beneficiaryName', COALESCE(NULLIF(rp.activity_name, ''), p.full_name, rp.code),
          'beneficiaryEmail', p.email,
          'partnerCode', rp.code,
          'amountFcfa', w.amount_fcfa,
          'status', w.status::TEXT,
          'requestedAt', w.requested_at,
          'processedAt', w.processed_at,
          'payoutMethod', rp.payout_method,
          'payoutContact', rp.payout_contact,
          'payoutVerified', rp.payout_verified
        )
        FROM public.referral_withdrawals w
        JOIN public.referral_partners rp ON rp.id = w.partner_id
        LEFT JOIN public.profiles p ON p.id = rp.user_id
        WHERE w.status::TEXT = ANY (v_referral)
      ) u
      ORDER BY (x->>'requestedAt') DESC
      LIMIT v_limit
    ) q
  ), '[]'::JSONB);
END;
$$;

-- 3. Organisateurs : comptes qui ont créé au moins un événement ou déposé un dossier.
CREATE OR REPLACE FUNCTION public.list_platform_admin_organizers(
  p_search TEXT DEFAULT NULL,
  p_limit INTEGER DEFAULT 50,
  p_offset INTEGER DEFAULT 0
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_search TEXT := NULLIF(trim(COALESCE(p_search, '')), '');
  v_limit INTEGER := GREATEST(1, LEAST(COALESCE(p_limit, 50), 100));
  v_offset INTEGER := GREATEST(0, COALESCE(p_offset, 0));
  v_rows JSONB;
  v_total BIGINT;
BEGIN
  PERFORM public.assert_permission('admin.global');

  WITH base AS (
    SELECT p.*
    FROM public.profiles p
    WHERE p.account_status <> 'deleted'
      AND (
        EXISTS (SELECT 1 FROM public.events e WHERE e.organizer_id = p.id)
        OR EXISTS (SELECT 1 FROM public.professional_applications a WHERE a.organizer_id = p.id)
      )
      AND (v_search IS NULL OR (
        p.email ILIKE '%' || v_search || '%'
        OR COALESCE(p.full_name, '') ILIKE '%' || v_search || '%'
        OR COALESCE(p.phone, '') ILIKE '%' || v_search || '%'
      ))
  )
  SELECT
    (SELECT COUNT(*) FROM base),
    COALESCE(jsonb_agg(row_to_json(t)::JSONB), '[]'::JSONB)
  INTO v_total, v_rows
  FROM (
    SELECT
      b.id,
      b.full_name AS "fullName",
      b.email,
      b.phone,
      b.account_status AS "accountStatus",
      b.created_at AS "createdAt",
      (SELECT COUNT(*)::INTEGER FROM public.events e WHERE e.organizer_id = b.id) AS "eventsCount",
      (
        SELECT COUNT(*)::INTEGER FROM public.events e
        WHERE e.organizer_id = b.id
          AND e.status IN ('scheduled', 'published', 'live')
          AND e.admin_suspended = FALSE
      ) AS "activeEventsCount",
      (SELECT MAX(e.created_at) FROM public.events e WHERE e.organizer_id = b.id) AS "lastEventAt",
      a.status::TEXT AS "proStatus",
      COALESCE(a.establishment_public_name, a.establishment_name) AS "establishmentName"
    FROM base b
    LEFT JOIN LATERAL (
      SELECT pa.status, pa.establishment_public_name, pa.establishment_name
      FROM public.professional_applications pa
      WHERE pa.organizer_id = b.id
      ORDER BY pa.created_at DESC
      LIMIT 1
    ) a ON TRUE
    ORDER BY b.created_at DESC
    LIMIT v_limit OFFSET v_offset
  ) t;

  RETURN jsonb_build_object('total', v_total, 'rows', v_rows);
END;
$$;

-- 4. Billets, invitations et contrôle d'accès : répartitions par statut, scans et alertes.
CREATE OR REPLACE FUNCTION public.get_platform_admin_access_overview()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_passes_status JSONB;
  v_passes_type JSONB;
  v_invitations JSONB;
  v_tickets JSONB;
  v_metrics JSONB;
  v_scans JSONB;
  v_scans_24h BIGINT;
  v_alerts JSONB;
  v_recent_alerts JSONB;
  v_seats BIGINT;
BEGIN
  PERFORM public.assert_permission('admin.global');

  SELECT COALESCE(jsonb_object_agg(s, c), '{}'::JSONB) INTO v_passes_status
  FROM (SELECT status::TEXT AS s, COUNT(*) AS c FROM public.universal_passes GROUP BY 1) q;

  SELECT COALESCE(jsonb_object_agg(s, c), '{}'::JSONB) INTO v_passes_type
  FROM (SELECT pass_type::TEXT AS s, COUNT(*) AS c FROM public.universal_passes GROUP BY 1) q;

  SELECT COALESCE(jsonb_object_agg(s, c), '{}'::JSONB) INTO v_invitations
  FROM (SELECT lower(status::TEXT) AS s, COUNT(*) AS c FROM public.invitations GROUP BY 1) q;

  SELECT COALESCE(jsonb_object_agg(s, c), '{}'::JSONB) INTO v_tickets
  FROM (SELECT lower(status::TEXT) AS s, COUNT(*) AS c FROM public.tickets GROUP BY 1) q;

  SELECT jsonb_build_object(
    'invitationsSent', COALESCE(SUM(invitations_sent), 0),
    'ticketsSold', COALESCE(SUM(tickets_sold), 0),
    'scansTotal', COALESCE(SUM(scans_total), 0)
  ) INTO v_metrics
  FROM public.event_metrics;

  SELECT COALESCE(jsonb_object_agg(s, c), '{}'::JSONB) INTO v_scans
  FROM (SELECT result::TEXT AS s, COUNT(*) AS c FROM public.scans GROUP BY 1) q;

  SELECT COUNT(*) INTO v_scans_24h
  FROM public.scans
  WHERE scanned_at >= NOW() - INTERVAL '24 hours';

  SELECT COALESCE(jsonb_object_agg(s, c), '{}'::JSONB) INTO v_alerts
  FROM (
    SELECT severity AS s, COUNT(*) AS c
    FROM public.scanner_security_events
    WHERE created_at >= NOW() - INTERVAL '30 days'
    GROUP BY 1
  ) q;

  SELECT COALESCE(jsonb_agg(row_to_json(t)::JSONB ORDER BY t."createdAt" DESC), '[]'::JSONB)
  INTO v_recent_alerts
  FROM (
    SELECT
      se.id,
      se.alert_kind AS "alertKind",
      se.severity,
      se.message,
      e.title AS "eventTitle",
      se.created_at AS "createdAt"
    FROM public.scanner_security_events se
    LEFT JOIN public.events e ON e.id = se.event_id
    ORDER BY se.created_at DESC
    LIMIT 20
  ) t;

  SELECT COUNT(*) INTO v_seats
  FROM public.security_scanner_seats
  WHERE revoked_at IS NULL;

  RETURN jsonb_build_object(
    'passesByStatus', v_passes_status,
    'passesByType', v_passes_type,
    'invitationsByStatus', v_invitations,
    'ticketsByStatus', v_tickets,
    'metrics', v_metrics,
    'scansByResult', v_scans,
    'scansLast24h', v_scans_24h,
    'alertsBySeverity30d', v_alerts,
    'recentAlerts', v_recent_alerts,
    'activeScannerSeats', v_seats
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_platform_admin_console_counters() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.list_platform_admin_payouts(TEXT, INTEGER) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.list_platform_admin_organizers(TEXT, INTEGER, INTEGER) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_platform_admin_access_overview() FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.get_platform_admin_console_counters() TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_platform_admin_payouts(TEXT, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_platform_admin_organizers(TEXT, INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_platform_admin_access_overview() TO authenticated;
