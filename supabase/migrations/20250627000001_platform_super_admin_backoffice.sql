-- INVORA V1 — Back-office plateforme (Super Admin / admin.global)

-- ─── Schéma ─────────────────────────────────────────────────────────────────

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS account_status TEXT NOT NULL DEFAULT 'active';

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_account_status_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_account_status_check
  CHECK (account_status IN ('active', 'suspended', 'deleted'));

ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS admin_suspended BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TYPE public.support_ticket_status AS ENUM (
  'open',
  'in_progress',
  'resolved',
  'closed'
);

CREATE TABLE IF NOT EXISTS public.platform_support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  user_email TEXT,
  user_name TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'reclamation',
  status public.support_ticket_status NOT NULL DEFAULT 'open',
  assigned_admin_id UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  resolution_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_platform_support_tickets_status
  ON public.platform_support_tickets (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_profiles_account_status
  ON public.profiles (account_status);

-- ─── Helpers ────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.assert_super_admin()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_permission('admin.global');
END;
$$;

CREATE OR REPLACE FUNCTION public.log_platform_admin_action(
  p_action TEXT,
  p_entity_type TEXT,
  p_entity_id UUID DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  VALUES (auth.uid(), p_action, p_entity_type, p_entity_id, COALESCE(p_metadata, '{}'::JSONB))
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin(p_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.user_has_permission('admin.global', p_user_id, 'admin'::public.user_role);
$$;

-- ─── Dashboard ──────────────────────────────────────────────────────────────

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

  PERFORM public.log_platform_admin_action('admin.dashboard_view', 'platform', NULL, '{}'::JSONB);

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

-- ─── Utilisateurs ───────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.list_platform_admin_users(
  p_search TEXT DEFAULT NULL,
  p_status TEXT DEFAULT NULL,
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
  PERFORM public.assert_super_admin();

  SELECT COUNT(*) INTO v_total
  FROM public.profiles p
  WHERE (v_search IS NULL OR (
    p.email ILIKE '%' || v_search || '%'
    OR COALESCE(p.full_name, '') ILIKE '%' || v_search || '%'
    OR COALESCE(p.phone, '') ILIKE '%' || v_search || '%'
  ))
  AND (p_status IS NULL OR p.account_status = p_status);

  SELECT COALESCE(jsonb_agg(row_to_json(t)::JSONB), '[]'::JSONB)
  INTO v_rows
  FROM (
    SELECT
      p.id,
      p.full_name AS "fullName",
      p.email,
      p.phone,
      p.account_status AS "accountStatus",
      p.primary_role AS "primaryRole",
      p.created_at AS "createdAt",
      COALESCE(cw.balance, 0) AS "creditBalance",
      (SELECT COUNT(*)::INTEGER FROM public.events e WHERE e.organizer_id = p.id) AS "eventsCount"
    FROM public.profiles p
    LEFT JOIN public.credit_wallets cw ON cw.user_id = p.id
    WHERE (v_search IS NULL OR (
      p.email ILIKE '%' || v_search || '%'
      OR COALESCE(p.full_name, '') ILIKE '%' || v_search || '%'
      OR COALESCE(p.phone, '') ILIKE '%' || v_search || '%'
    ))
    AND (p_status IS NULL OR p.account_status = p_status)
    ORDER BY p.created_at DESC
    LIMIT v_limit OFFSET v_offset
  ) t;

  RETURN jsonb_build_object('total', v_total, 'rows', v_rows);
END;
$$;

CREATE OR REPLACE FUNCTION public.get_platform_admin_user_detail(p_user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile public.profiles%ROWTYPE;
  v_events JSONB;
  v_credits JSONB;
BEGIN
  PERFORM public.assert_super_admin();

  SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'user_not_found'; END IF;

  SELECT COALESCE(jsonb_agg(row_to_json(t)::JSONB ORDER BY t."createdAt" DESC), '[]'::JSONB)
  INTO v_events
  FROM (
    SELECT id, title, status, universe, starts_at AS "startsAt", created_at AS "createdAt"
    FROM public.events WHERE organizer_id = p_user_id
    ORDER BY created_at DESC LIMIT 20
  ) t;

  SELECT COALESCE(jsonb_agg(row_to_json(t)::JSONB ORDER BY t."createdAt" DESC), '[]'::JSONB)
  INTO v_credits
  FROM (
    SELECT id, tx_type AS "txType", credits, balance_after AS "balanceAfter",
           metadata->>'reason' AS reason, created_at AS "createdAt"
    FROM public.credit_transactions
    WHERE user_id = p_user_id
    ORDER BY created_at DESC LIMIT 30
  ) t;

  RETURN jsonb_build_object(
    'id', v_profile.id,
    'fullName', v_profile.full_name,
    'email', v_profile.email,
    'phone', v_profile.phone,
    'accountStatus', v_profile.account_status,
    'primaryRole', v_profile.primary_role,
    'createdAt', v_profile.created_at,
    'creditBalance', COALESCE((SELECT balance FROM public.credit_wallets WHERE user_id = p_user_id), 0),
    'events', v_events,
    'creditHistory', v_credits
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.platform_admin_set_user_status(
  p_user_id UUID,
  p_status TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_super_admin();

  IF p_status NOT IN ('active', 'suspended') THEN
    RAISE EXCEPTION 'invalid_status';
  END IF;

  IF p_user_id = auth.uid() THEN
    RAISE EXCEPTION 'cannot_modify_self';
  END IF;

  UPDATE public.profiles
  SET account_status = p_status, updated_at = NOW()
  WHERE id = p_user_id AND account_status <> 'deleted';

  IF NOT FOUND THEN RAISE EXCEPTION 'user_not_found'; END IF;

  PERFORM public.log_platform_admin_action(
    CASE WHEN p_status = 'suspended' THEN 'admin.user_suspend' ELSE 'admin.user_reactivate' END,
    'profile',
    p_user_id,
    jsonb_build_object('status', p_status)
  );

  RETURN jsonb_build_object('ok', TRUE, 'userId', p_user_id, 'status', p_status);
END;
$$;

CREATE OR REPLACE FUNCTION public.platform_admin_delete_user(p_user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_super_admin();

  IF p_user_id = auth.uid() THEN
    RAISE EXCEPTION 'cannot_modify_self';
  END IF;

  UPDATE public.profiles
  SET
    account_status = 'deleted',
    email = 'deleted+' || p_user_id::TEXT || '@invora.internal',
    full_name = 'Compte supprimé',
    phone = NULL,
    avatar_url = NULL,
    updated_at = NOW()
  WHERE id = p_user_id AND account_status <> 'deleted';

  IF NOT FOUND THEN RAISE EXCEPTION 'user_not_found'; END IF;

  PERFORM public.log_platform_admin_action(
    'admin.user_delete',
    'profile',
    p_user_id,
    '{}'::JSONB
  );

  RETURN jsonb_build_object('ok', TRUE, 'userId', p_user_id);
END;
$$;

-- ─── Événements ───────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.list_platform_admin_events(
  p_search TEXT DEFAULT NULL,
  p_status TEXT DEFAULT NULL,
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
  PERFORM public.assert_super_admin();

  SELECT COUNT(*) INTO v_total
  FROM public.events e
  WHERE (v_search IS NULL OR (
    e.title ILIKE '%' || v_search || '%'
    OR e.slug ILIKE '%' || v_search || '%'
  ))
  AND (p_status IS NULL OR e.status::TEXT = p_status);

  SELECT COALESCE(jsonb_agg(row_to_json(t)::JSONB), '[]'::JSONB)
  INTO v_rows
  FROM (
    SELECT
      e.id,
      e.title,
      e.creative_category AS famille,
      e.selected_variant_name AS "subCategory",
      e.starts_at AS "startsAt",
      e.status::TEXT AS status,
      e.admin_suspended AS "adminSuspended",
      e.universe,
      COALESCE(em.invitations_sent, 0) AS "guestsCount",
      p.full_name AS "organizerName",
      p.email AS "organizerEmail",
      e.created_at AS "createdAt"
    FROM public.events e
    JOIN public.profiles p ON p.id = e.organizer_id
    LEFT JOIN public.event_metrics em ON em.event_id = e.id
    WHERE (v_search IS NULL OR (
      e.title ILIKE '%' || v_search || '%'
      OR e.slug ILIKE '%' || v_search || '%'
    ))
    AND (p_status IS NULL OR e.status::TEXT = p_status)
    ORDER BY e.created_at DESC
    LIMIT v_limit OFFSET v_offset
  ) t;

  RETURN jsonb_build_object('total', v_total, 'rows', v_rows);
END;
$$;

CREATE OR REPLACE FUNCTION public.get_platform_admin_event_detail(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events%ROWTYPE;
  v_metrics public.event_metrics%ROWTYPE;
BEGIN
  PERFORM public.assert_super_admin();

  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'event_not_found'; END IF;

  SELECT * INTO v_metrics FROM public.event_metrics WHERE event_id = p_event_id;

  RETURN jsonb_build_object(
    'id', v_event.id,
    'title', v_event.title,
    'slug', v_event.slug,
    'status', v_event.status,
    'adminSuspended', v_event.admin_suspended,
    'universe', v_event.universe,
    'famille', v_event.creative_category,
    'subCategory', v_event.selected_variant_name,
    'startsAt', v_event.starts_at,
    'endsAt', v_event.ends_at,
    'location', v_event.location,
    'createdAt', v_event.created_at,
    'organizer', (
      SELECT jsonb_build_object(
        'id', p.id, 'fullName', p.full_name, 'email', p.email, 'phone', p.phone
      )
      FROM public.profiles p WHERE p.id = v_event.organizer_id
    ),
    'stats', jsonb_build_object(
      'invitationsCreated', COALESCE(v_metrics.invitations_created, 0),
      'invitationsSent', COALESCE(v_metrics.invitations_sent, 0),
      'invitationsClaimed', COALESCE(v_metrics.invitations_claimed, 0),
      'cardsDownloaded', COALESCE(v_metrics.invitations_cards_downloaded, 0)
    )
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.platform_admin_set_event_action(
  p_event_id UUID,
  p_action TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_super_admin();

  IF p_action = 'suspend' THEN
    UPDATE public.events SET admin_suspended = TRUE, updated_at = NOW() WHERE id = p_event_id;
  ELSIF p_action = 'unsuspend' THEN
    UPDATE public.events SET admin_suspended = FALSE, updated_at = NOW() WHERE id = p_event_id;
  ELSIF p_action = 'archive' THEN
    UPDATE public.events SET status = 'archived', updated_at = NOW() WHERE id = p_event_id;
  ELSIF p_action = 'delete' THEN
    DELETE FROM public.events WHERE id = p_event_id;
  ELSE
    RAISE EXCEPTION 'invalid_action';
  END IF;

  IF p_action <> 'delete' AND NOT FOUND THEN
    RAISE EXCEPTION 'event_not_found';
  END IF;

  PERFORM public.log_platform_admin_action(
    'admin.event_' || p_action,
    'event',
    p_event_id,
    jsonb_build_object('action', p_action)
  );

  RETURN jsonb_build_object('ok', TRUE, 'eventId', p_event_id, 'action', p_action);
END;
$$;

-- ─── Crédits ────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.list_platform_admin_credit_ledger(
  p_user_id UUID DEFAULT NULL,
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
  v_limit INTEGER := GREATEST(1, LEAST(COALESCE(p_limit, 50), 100));
  v_offset INTEGER := GREATEST(0, COALESCE(p_offset, 0));
  v_rows JSONB;
  v_total BIGINT;
BEGIN
  PERFORM public.assert_super_admin();

  SELECT COUNT(*) INTO v_total
  FROM public.credit_transactions ct
  WHERE p_user_id IS NULL OR ct.user_id = p_user_id;

  SELECT COALESCE(jsonb_agg(row_to_json(t)::JSONB), '[]'::JSONB)
  INTO v_rows
  FROM (
    SELECT
      ct.id,
      ct.user_id AS "userId",
      p.full_name AS "userName",
      p.email AS "userEmail",
      ct.tx_type AS "txType",
      ct.credits,
      ct.balance_after AS "balanceAfter",
      COALESCE(ct.metadata->>'reason', ct.metadata->>'admin_reason', ct.reference_type) AS motif,
      ct.created_at AS "createdAt"
    FROM public.credit_transactions ct
    JOIN public.profiles p ON p.id = ct.user_id
    WHERE p_user_id IS NULL OR ct.user_id = p_user_id
    ORDER BY ct.created_at DESC
    LIMIT v_limit OFFSET v_offset
  ) t;

  RETURN jsonb_build_object('total', v_total, 'rows', v_rows);
END;
$$;

CREATE OR REPLACE FUNCTION public.platform_admin_adjust_credits(
  p_user_id UUID,
  p_delta INTEGER,
  p_reason TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_reason TEXT := NULLIF(trim(COALESCE(p_reason, '')), '');
  v_balance INTEGER;
  v_new_balance INTEGER;
  v_tx_id UUID;
BEGIN
  PERFORM public.assert_super_admin();

  IF p_delta = 0 THEN RAISE EXCEPTION 'delta_zero'; END IF;
  IF v_reason IS NULL THEN RAISE EXCEPTION 'reason_required'; END IF;

  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = p_user_id) THEN
    RAISE EXCEPTION 'user_not_found';
  END IF;

  INSERT INTO public.credit_wallets (user_id, balance)
  VALUES (p_user_id, 0)
  ON CONFLICT (user_id) DO NOTHING;

  SELECT balance INTO v_balance FROM public.credit_wallets WHERE user_id = p_user_id FOR UPDATE;
  v_new_balance := v_balance + p_delta;

  IF v_new_balance < 0 THEN RAISE EXCEPTION 'insufficient_balance'; END IF;

  UPDATE public.credit_wallets
  SET balance = v_new_balance, updated_at = NOW()
  WHERE user_id = p_user_id;

  INSERT INTO public.credit_transactions (
    user_id, tx_type, credits, balance_after, reference_type, metadata
  )
  VALUES (
    p_user_id,
    'adjustment',
    p_delta,
    v_new_balance,
    'admin_adjustment',
    jsonb_build_object('reason', v_reason, 'admin_id', auth.uid())
  )
  RETURNING id INTO v_tx_id;

  PERFORM public.log_platform_admin_action(
    'admin.credits_adjust',
    'credit_transaction',
    v_tx_id,
    jsonb_build_object('userId', p_user_id, 'delta', p_delta, 'reason', v_reason, 'balanceAfter', v_new_balance)
  );

  RETURN jsonb_build_object(
    'ok', TRUE,
    'transactionId', v_tx_id,
    'balanceAfter', v_new_balance
  );
END;
$$;

-- ─── Paiements ──────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.list_platform_admin_payments(
  p_status TEXT DEFAULT NULL,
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
  PERFORM public.assert_super_admin();

  SELECT COUNT(*) INTO v_total
  FROM public.payment_transactions pt
  JOIN public.profiles p ON p.id = pt.user_id
  WHERE (p_status IS NULL OR pt.status::TEXT = p_status)
  AND (v_search IS NULL OR (
    pt.ref_command ILIKE '%' || v_search || '%'
    OR p.email ILIKE '%' || v_search || '%'
    OR COALESCE(p.full_name, '') ILIKE '%' || v_search || '%'
  ));

  SELECT COALESCE(jsonb_agg(row_to_json(t)::JSONB), '[]'::JSONB)
  INTO v_rows
  FROM (
    SELECT
      pt.id,
      pt.ref_command AS reference,
      p.full_name AS "userName",
      p.email AS "userEmail",
      pt.amount_fcfa AS amount,
      pt.credits,
      pt.status::TEXT AS status,
      COALESCE(
        NULLIF(trim(pt.metadata->>'payment_method'), ''),
        CASE WHEN pt.provider_id = 'paytech' THEN 'PayTech' ELSE pt.provider_id END
      ) AS "paymentMethod",
      pt.paid_at AS "paidAt",
      pt.created_at AS "createdAt"
    FROM public.payment_transactions pt
    JOIN public.profiles p ON p.id = pt.user_id
    WHERE (p_status IS NULL OR pt.status::TEXT = p_status)
    AND (v_search IS NULL OR (
      pt.ref_command ILIKE '%' || v_search || '%'
      OR p.email ILIKE '%' || v_search || '%'
      OR COALESCE(p.full_name, '') ILIKE '%' || v_search || '%'
    ))
    ORDER BY pt.created_at DESC
    LIMIT v_limit OFFSET v_offset
  ) t;

  RETURN jsonb_build_object('total', v_total, 'rows', v_rows);
END;
$$;

-- ─── SMS ────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.list_platform_admin_sms(
  p_kind TEXT DEFAULT NULL,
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
  v_sent BIGINT;
  v_otp BIGINT;
  v_failed BIGINT;
BEGIN
  PERFORM public.assert_super_admin();

  SELECT COUNT(*) INTO v_sent
  FROM public.notification_deliveries nd
  JOIN public.notification_queue nq ON nq.id = nd.queue_id
  WHERE nq.channel = 'sms' AND nd.status IN ('sent', 'delivered', 'opened', 'clicked');

  SELECT COUNT(*) INTO v_otp
  FROM public.notification_deliveries nd
  JOIN public.notification_queue nq ON nq.id = nd.queue_id
  JOIN public.notification_events ne ON ne.id = nq.notification_event_id
  WHERE nq.channel = 'sms'
    AND (ne.kind ILIKE '%otp%' OR nq.rendered_body ILIKE '%code%');

  SELECT COUNT(*) INTO v_failed
  FROM public.notification_deliveries nd
  JOIN public.notification_queue nq ON nq.id = nd.queue_id
  WHERE nq.channel = 'sms' AND nd.status = 'failed';

  SELECT COUNT(*) INTO v_total
  FROM public.notification_deliveries nd
  JOIN public.notification_queue nq ON nq.id = nd.queue_id
  JOIN public.notification_events ne ON ne.id = nq.notification_event_id
  WHERE nq.channel = 'sms'
  AND (p_kind IS NULL OR (
    (p_kind = 'otp' AND (ne.kind ILIKE '%otp%' OR nq.rendered_body ILIKE '%code%'))
    OR (p_kind = 'failed' AND nd.status = 'failed')
    OR (p_kind = 'sent' AND nd.status IN ('sent', 'delivered', 'opened', 'clicked'))
  ))
  AND (v_search IS NULL OR (
    COALESCE(nq.recipient_phone, '') ILIKE '%' || v_search || '%'
    OR nq.rendered_body ILIKE '%' || v_search || '%'
  ));

  SELECT COALESCE(jsonb_agg(row_to_json(t)::JSONB), '[]'::JSONB)
  INTO v_rows
  FROM (
    SELECT
      nd.id,
      nq.recipient_phone AS phone,
      nd.status::TEXT AS status,
      ne.kind AS kind,
      LEFT(nq.rendered_body, 120) AS preview,
      nd.error_message AS error,
      nd.created_at AS "createdAt"
    FROM public.notification_deliveries nd
    JOIN public.notification_queue nq ON nq.id = nd.queue_id
    JOIN public.notification_events ne ON ne.id = nq.notification_event_id
    WHERE nq.channel = 'sms'
    AND (p_kind IS NULL OR (
      (p_kind = 'otp' AND (ne.kind ILIKE '%otp%' OR nq.rendered_body ILIKE '%code%'))
      OR (p_kind = 'failed' AND nd.status = 'failed')
      OR (p_kind = 'sent' AND nd.status IN ('sent', 'delivered', 'opened', 'clicked'))
    ))
    AND (v_search IS NULL OR (
      COALESCE(nq.recipient_phone, '') ILIKE '%' || v_search || '%'
      OR nq.rendered_body ILIKE '%' || v_search || '%'
    ))
    ORDER BY nd.created_at DESC
    LIMIT v_limit OFFSET v_offset
  ) t;

  RETURN jsonb_build_object(
    'total', v_total,
    'summary', jsonb_build_object('sent', v_sent, 'otp', v_otp, 'failed', v_failed),
    'rows', v_rows
  );
END;
$$;

-- ─── Support ────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.list_platform_admin_support_tickets(
  p_status TEXT DEFAULT NULL,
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
  v_limit INTEGER := GREATEST(1, LEAST(COALESCE(p_limit, 50), 100));
  v_offset INTEGER := GREATEST(0, COALESCE(p_offset, 0));
  v_rows JSONB;
  v_total BIGINT;
BEGIN
  PERFORM public.assert_super_admin();

  SELECT COUNT(*) INTO v_total
  FROM public.platform_support_tickets t
  WHERE p_status IS NULL OR t.status::TEXT = p_status;

  SELECT COALESCE(jsonb_agg(row_to_json(ticket)::JSONB), '[]'::JSONB)
  INTO v_rows
  FROM (
    SELECT
      t.id,
      t.subject,
      t.message,
      t.category,
      t.status::TEXT AS status,
      t.user_email AS "userEmail",
      t.user_name AS "userName",
      t.resolution_note AS "resolutionNote",
      t.created_at AS "createdAt",
      t.updated_at AS "updatedAt"
    FROM public.platform_support_tickets t
    WHERE p_status IS NULL OR t.status::TEXT = p_status
    ORDER BY t.updated_at DESC
    LIMIT v_limit OFFSET v_offset
  ) ticket;

  RETURN jsonb_build_object('total', v_total, 'rows', v_rows);
END;
$$;

CREATE OR REPLACE FUNCTION public.platform_admin_update_support_ticket(
  p_ticket_id UUID,
  p_status TEXT,
  p_resolution_note TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_super_admin();

  IF p_status NOT IN ('open', 'in_progress', 'resolved', 'closed') THEN
    RAISE EXCEPTION 'invalid_status';
  END IF;

  UPDATE public.platform_support_tickets
  SET
    status = p_status::public.support_ticket_status,
    resolution_note = COALESCE(p_resolution_note, resolution_note),
    assigned_admin_id = auth.uid(),
    updated_at = NOW()
  WHERE id = p_ticket_id;

  IF NOT FOUND THEN RAISE EXCEPTION 'ticket_not_found'; END IF;

  PERFORM public.log_platform_admin_action(
    'admin.support_update',
    'support_ticket',
    p_ticket_id,
    jsonb_build_object('status', p_status)
  );

  RETURN jsonb_build_object('ok', TRUE, 'ticketId', p_ticket_id, 'status', p_status);
END;
$$;

-- ─── Audit logs ─────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.list_platform_admin_audit_logs(
  p_action_filter TEXT DEFAULT NULL,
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
  v_limit INTEGER := GREATEST(1, LEAST(COALESCE(p_limit, 100), 200));
  v_offset INTEGER := GREATEST(0, COALESCE(p_offset, 0));
  v_rows JSONB;
  v_total BIGINT;
BEGIN
  PERFORM public.assert_super_admin();

  SELECT COUNT(*) INTO v_total
  FROM public.audit_logs al
  WHERE p_action_filter IS NULL OR al.action ILIKE '%' || p_action_filter || '%';

  SELECT COALESCE(jsonb_agg(row_to_json(t)::JSONB), '[]'::JSONB)
  INTO v_rows
  FROM (
    SELECT
      al.id,
      al.action,
      al.entity_type AS "entityType",
      al.entity_id AS "entityId",
      p.full_name AS "actorName",
      p.email AS "actorEmail",
      al.metadata,
      al.created_at AS "createdAt"
    FROM public.audit_logs al
    LEFT JOIN public.profiles p ON p.id = al.actor_id
    WHERE p_action_filter IS NULL OR al.action ILIKE '%' || p_action_filter || '%'
    ORDER BY al.created_at DESC
    LIMIT v_limit OFFSET v_offset
  ) t;

  RETURN jsonb_build_object('total', v_total, 'rows', v_rows);
END;
$$;

CREATE OR REPLACE FUNCTION public.log_platform_admin_login()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_super_admin();
  PERFORM public.log_platform_admin_action('admin.login', 'session', auth.uid(), '{}'::JSONB);
  RETURN jsonb_build_object('ok', TRUE);
END;
$$;

-- ─── Grants ─────────────────────────────────────────────────────────────────

GRANT EXECUTE ON FUNCTION public.assert_super_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.log_platform_admin_action(TEXT, TEXT, UUID, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_super_admin(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_platform_admin_dashboard() TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_platform_admin_users(TEXT, TEXT, INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_platform_admin_user_detail(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.platform_admin_set_user_status(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.platform_admin_delete_user(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_platform_admin_events(TEXT, TEXT, INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_platform_admin_event_detail(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.platform_admin_set_event_action(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_platform_admin_credit_ledger(UUID, INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.platform_admin_adjust_credits(UUID, INTEGER, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_platform_admin_payments(TEXT, TEXT, INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_platform_admin_sms(TEXT, TEXT, INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_platform_admin_support_tickets(TEXT, INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.platform_admin_update_support_ticket(UUID, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_platform_admin_audit_logs(TEXT, INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.log_platform_admin_login() TO authenticated;

ALTER TABLE public.platform_support_tickets ENABLE ROW LEVEL SECURITY;

CREATE POLICY platform_support_tickets_super_admin ON public.platform_support_tickets
  FOR ALL
  USING (public.user_has_permission('admin.global'))
  WITH CHECK (public.user_has_permission('admin.global'));
