-- FINAL HARDENING — P0/P1 sécurité tickets, argent, RPC publiques, RLS, storage.
-- Additif : ne change pas le moteur PayTech (montant, IPN HMAC, idempotence).

-- ─────────────────────────────────────────────────────────────────────────
-- 1) Ownership tickets / payment_attempt
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.is_ticket_transaction_owner(p_transaction_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_tx public.transactions%ROWTYPE;
BEGIN
  IF auth.role() = 'service_role' THEN
    RETURN TRUE;
  END IF;
  IF v_uid IS NULL OR p_transaction_id IS NULL THEN
    RETURN FALSE;
  END IF;
  SELECT * INTO v_tx FROM public.transactions WHERE id = p_transaction_id;
  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;
  RETURN v_tx.user_id IS NOT NULL AND v_tx.user_id = v_uid;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_tickets_for_transaction(p_transaction_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_ticket_transaction_owner(p_transaction_id) THEN
    IF auth.uid() IS NULL THEN
      RAISE EXCEPTION 'auth_required';
    END IF;
    RAISE EXCEPTION 'forbidden';
  END IF;

  RETURN COALESCE((
    SELECT jsonb_agg(jsonb_build_object(
      'id', t.id,
      'accessToken', t.access_token,
      'uniqueCode', t.unique_code,
      'paymentStatus', t.payment_status
    ) ORDER BY t.created_at)
    FROM public.tickets t
    WHERE t.transaction_id = p_transaction_id AND t.payment_status = 'paid'
  ), '[]'::JSONB);
END;
$$;

CREATE OR REPLACE FUNCTION public.get_tickets_for_payment_attempt(p_payment_attempt_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tx UUID;
  v_buyer UUID;
BEGIN
  SELECT pa.transaction_id, pa.user_id
  INTO v_tx, v_buyer
  FROM public.payment_attempts pa
  WHERE pa.id = p_payment_attempt_id;

  IF v_tx IS NULL THEN
    RETURN '[]'::JSONB;
  END IF;

  IF auth.role() <> 'service_role' THEN
    IF auth.uid() IS NULL THEN
      RAISE EXCEPTION 'auth_required';
    END IF;
    IF v_buyer IS DISTINCT FROM auth.uid() THEN
      RAISE EXCEPTION 'forbidden';
    END IF;
  END IF;

  RETURN public.get_tickets_for_transaction(v_tx);
END;
$$;

CREATE OR REPLACE FUNCTION public.reconcile_payment_attempt(p_payment_attempt_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_attempt public.payment_attempts%ROWTYPE;
  v_payment public.payments%ROWTYPE;
  v_delta INTEGER;
  v_tokens JSONB;
  v_primary TEXT;
BEGIN
  SELECT * INTO v_attempt FROM public.payment_attempts WHERE id = p_payment_attempt_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'payment_attempt_not_found'; END IF;

  IF auth.role() <> 'service_role' THEN
    IF auth.uid() IS NULL THEN
      RAISE EXCEPTION 'auth_required';
    END IF;
    IF v_attempt.user_id IS DISTINCT FROM auth.uid() THEN
      RAISE EXCEPTION 'forbidden';
    END IF;
  END IF;

  SELECT * INTO v_payment FROM public.payments WHERE payment_attempt_id = p_payment_attempt_id LIMIT 1;

  v_delta := COALESCE(v_payment.amount_fcfa, 0) - v_attempt.amount_fcfa;

  v_tokens := public.get_tickets_for_transaction(v_attempt.transaction_id);
  SELECT elem->>'accessToken' INTO v_primary
  FROM jsonb_array_elements(v_tokens) elem
  LIMIT 1;

  RETURN jsonb_build_object(
    'paymentAttemptId', v_attempt.id,
    'transactionId', v_attempt.transaction_id,
    'expectedFcfa', v_attempt.amount_fcfa,
    'receivedFcfa', COALESCE(v_payment.amount_fcfa, 0),
    'deltaFcfa', v_delta,
    'attemptStatus', v_attempt.payment_status,
    'paymentStatus', COALESCE(v_payment.payment_status::TEXT, 'none'),
    'provider', v_attempt.provider_id,
    'providerRef', v_attempt.provider_ref,
    'reconciled', v_delta = 0 AND v_attempt.payment_status = 'paid' AND v_payment.id IS NOT NULL,
    'ticketTokens', v_tokens,
    'primaryTicketToken', v_primary
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_tickets_for_transaction(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_tickets_for_payment_attempt(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.reconcile_payment_attempt(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_tickets_for_transaction(UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_tickets_for_payment_attempt(UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.reconcile_payment_attempt(UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_ticket_transaction_owner(UUID) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.complete_ticket_payment(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.complete_ticket_payment(UUID) TO service_role;

REVOKE SELECT (access_token, qr_payload) ON public.tickets FROM anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- 2) Émission : user_id / owner_id persistants
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public._complete_ticket_payment_internal(p_transaction_id UUID)
RETURNS SETOF public.tickets
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tx public.transactions%ROWTYPE;
  v_type public.ticket_types%ROWTYPE;
  v_i INTEGER;
  v_ticket_id UUID;
  v_token TEXT;
  v_code TEXT;
BEGIN
  SELECT * INTO v_tx FROM public.transactions WHERE id = p_transaction_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'transaction_not_found'; END IF;

  IF EXISTS (SELECT 1 FROM public.tickets WHERE transaction_id = p_transaction_id LIMIT 1) THEN
    IF v_tx.user_id IS NOT NULL THEN
      UPDATE public.tickets
      SET user_id = COALESCE(user_id, v_tx.user_id),
          owner_id = COALESCE(owner_id, v_tx.user_id),
          claimed_by = COALESCE(claimed_by, v_tx.user_id),
          claimed = TRUE,
          claimed_at = COALESCE(claimed_at, NOW())
      WHERE transaction_id = p_transaction_id;
    END IF;
    RETURN QUERY SELECT * FROM public.tickets WHERE transaction_id = p_transaction_id;
    RETURN;
  END IF;

  SELECT * INTO v_type FROM public.ticket_types WHERE id = v_tx.ticket_type_id;

  UPDATE public.ticket_types
  SET sold_count = sold_count + v_tx.quantity
  WHERE id = v_tx.ticket_type_id
    AND (quantity IS NULL OR sold_count + v_tx.quantity <= quantity);

  IF NOT FOUND THEN
    RAISE EXCEPTION 'sold_out_after_payment';
  END IF;

  UPDATE public.transactions SET frozen_at = NOW() WHERE id = p_transaction_id AND frozen_at IS NULL;

  FOR v_i IN 1..v_tx.quantity LOOP
    v_ticket_id := gen_random_uuid();
    v_token := replace(gen_random_uuid()::text, '-', '');
    v_code := 'TKT-' || upper(substr(replace(v_ticket_id::text, '-', ''), 1, 8));

    RETURN QUERY
    INSERT INTO public.tickets (
      id, event_id, ticket_type_id, qr_payload, status,
      unique_code, access_token, buyer_phone, buyer_email,
      buyer_first_name, transaction_id, payment_status, purchased_at,
      user_id, owner_id, claimed, claimed_by, claimed_at
    )
    VALUES (
      v_ticket_id, v_tx.event_id, v_tx.ticket_type_id, v_token, 'valid',
      v_code, v_token, v_tx.buyer_phone, v_tx.buyer_email,
      split_part(v_tx.buyer_name, ' ', 1), p_transaction_id, 'paid', NOW(),
      v_tx.user_id, v_tx.user_id,
      v_tx.user_id IS NOT NULL, v_tx.user_id,
      CASE WHEN v_tx.user_id IS NOT NULL THEN NOW() ELSE NULL END
    )
    RETURNING *;
  END LOOP;
END;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 3) Paiement confirmé + 0 billet → refund interne idempotent
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.mark_sold_out_after_payment(
  p_transaction_id UUID,
  p_payment_id UUID
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_payment public.payments%ROWTYPE;
  v_refund_id UUID;
  v_buyer UUID;
BEGIN
  IF p_transaction_id IS NULL OR p_payment_id IS NULL THEN
    RAISE EXCEPTION 'invalid_args';
  END IF;

  SELECT * INTO v_payment FROM public.payments WHERE id = p_payment_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'payment_not_found';
  END IF;

  SELECT COALESCE(t.user_id, pa.user_id)
  INTO v_buyer
  FROM public.transactions t
  LEFT JOIN public.payment_attempts pa ON pa.transaction_id = t.id
  WHERE t.id = p_transaction_id
  LIMIT 1;

  SELECT id INTO v_refund_id
  FROM public.refunds
  WHERE transaction_id = p_transaction_id
    AND reason = 'sold_out_after_payment'
  LIMIT 1;

  IF v_refund_id IS NOT NULL THEN
    RETURN v_refund_id;
  END IF;

  INSERT INTO public.refunds (
    payment_id, transaction_id, amount_fcfa, reason, is_partial, requested_by, status
  ) VALUES (
    p_payment_id, p_transaction_id, v_payment.amount_fcfa,
    'sold_out_after_payment', FALSE, v_buyer, 'pending'
  )
  RETURNING id INTO v_refund_id;

  UPDATE public.payments SET payment_status = 'refunded' WHERE id = p_payment_id;
  UPDATE public.transactions SET payment_status = 'refunded' WHERE id = p_transaction_id;

  PERFORM public.log_payment_audit(
    'sold_out_after_payment_refund', p_transaction_id, v_payment.payment_attempt_id,
    v_payment.provider, NULL, v_buyer, v_payment.amount_fcfa,
    'refunded'::public.payment_status,
    NULL, jsonb_build_object('refund_id', v_refund_id)
  );

  RETURN v_refund_id;
END;
$$;

REVOKE ALL ON FUNCTION public.mark_sold_out_after_payment(UUID, UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mark_sold_out_after_payment(UUID, UUID) TO service_role;

CREATE OR REPLACE FUNCTION public.confirm_payment_attempt(
  p_payment_attempt_id UUID,
  p_provider_ref TEXT,
  p_provider_event_id TEXT,
  p_amount_fcfa INTEGER,
  p_provider_id TEXT DEFAULT NULL,
  p_allow_test_amount BOOLEAN DEFAULT FALSE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_attempt public.payment_attempts%ROWTYPE;
  v_payment_id UUID;
  v_settlement_id UUID;
  v_amount_ok BOOLEAN;
  v_test_meta JSONB := '{}'::JSONB;
  v_refund_id UUID;
BEGIN
  SELECT * INTO v_attempt FROM public.payment_attempts
  WHERE id = p_payment_attempt_id FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'payment_attempt_not_found'; END IF;

  IF v_attempt.payment_status = 'paid' THEN
    RETURN jsonb_build_object(
      'status', 'paid',
      'paymentAttemptId', v_attempt.id,
      'idempotent', TRUE
    );
  END IF;

  IF v_attempt.expires_at IS NOT NULL AND v_attempt.expires_at < NOW() THEN
    UPDATE public.payment_attempts SET payment_status = 'expired', updated_at = NOW()
    WHERE id = p_payment_attempt_id;
    RAISE EXCEPTION 'payment_expired';
  END IF;

  v_amount_ok := p_amount_fcfa = v_attempt.amount_fcfa;

  IF NOT v_amount_ok AND p_allow_test_amount THEN
    IF p_amount_fcfa IS NOT NULL
       AND p_amount_fcfa BETWEEN 100 AND 150
       AND v_attempt.amount_fcfa > 150 THEN
      v_amount_ok := TRUE;
      v_test_meta := jsonb_build_object(
        'paytech_test_mode', TRUE,
        'paytech_charged_fcfa', p_amount_fcfa,
        'paytech_expected_fcfa', v_attempt.amount_fcfa
      );
    END IF;
  END IF;

  IF NOT v_amount_ok THEN
    PERFORM public.log_payment_audit(
      'amount_mismatch', v_attempt.transaction_id, v_attempt.id,
      COALESCE(p_provider_id, v_attempt.provider_id), p_provider_event_id,
      v_attempt.user_id, p_amount_fcfa, 'failed'::public.payment_status,
      NULL, jsonb_build_object(
        'expected', v_attempt.amount_fcfa,
        'received', p_amount_fcfa,
        'allowTestAmount', p_allow_test_amount
      )
    );
    RAISE EXCEPTION 'amount_mismatch';
  END IF;

  UPDATE public.payment_attempts
  SET payment_status = 'paid',
      provider_ref = p_provider_ref,
      paid_at = NOW(),
      updated_at = NOW(),
      metadata = COALESCE(metadata, '{}'::JSONB) || v_test_meta
  WHERE id = p_payment_attempt_id;

  UPDATE public.transactions
  SET payment_status = 'paid', status = 'completed', provider = COALESCE(p_provider_id, v_attempt.provider_id),
      provider_ref = p_provider_ref, gross_fcfa = v_attempt.amount_fcfa,
      universe = CASE
        WHEN v_attempt.universe IN ('inviter', 'vendre') THEN v_attempt.universe::TEXT::public.finance_universe
        ELSE 'vendre'::public.finance_universe
      END,
      commission_fcfa = CASE
        WHEN v_attempt.universe = 'inviter' THEN v_attempt.amount_fcfa
        ELSE commission_fcfa
      END,
      organizer_net_fcfa = CASE
        WHEN v_attempt.universe = 'inviter' THEN 0
        ELSE organizer_net_fcfa
      END
  WHERE id = v_attempt.transaction_id;

  INSERT INTO public.payments (
    transaction_id, payment_attempt_id, provider, provider_ref,
    amount_fcfa, payment_status, paid_at, universe, provider_event_id
  ) VALUES (
    v_attempt.transaction_id, v_attempt.id, COALESCE(p_provider_id, v_attempt.provider_id),
    p_provider_ref, v_attempt.amount_fcfa, 'paid', NOW(), v_attempt.universe, p_provider_event_id
  )
  RETURNING id INTO v_payment_id;

  IF v_attempt.universe = 'vendre' THEN
    BEGIN
      PERFORM public.complete_ticket_payment(v_attempt.transaction_id);
    EXCEPTION
      WHEN OTHERS THEN
        IF SQLERRM LIKE '%sold_out_after_payment%' THEN
          v_refund_id := public.mark_sold_out_after_payment(v_attempt.transaction_id, v_payment_id);
          RETURN jsonb_build_object(
            'status', 'refunded',
            'reason', 'sold_out_after_payment',
            'paymentId', v_payment_id,
            'paymentAttemptId', v_attempt.id,
            'transactionId', v_attempt.transaction_id,
            'refundId', v_refund_id
          );
        END IF;
        RAISE;
    END;

    IF v_attempt.user_id IS NOT NULL THEN
      PERFORM public.bind_checkout_buyer(v_attempt.transaction_id, v_attempt.user_id);
    END IF;
  END IF;

  v_settlement_id := public.freeze_finance_settlement(v_attempt.transaction_id);

  PERFORM public.log_payment_audit(
    'payment_confirmed', v_attempt.transaction_id, v_attempt.id,
    COALESCE(p_provider_id, v_attempt.provider_id), p_provider_event_id,
    v_attempt.user_id, v_attempt.amount_fcfa, 'paid'::public.payment_status,
    NULL, v_test_meta
  );

  RETURN jsonb_build_object(
    'status', 'paid',
    'paymentId', v_payment_id,
    'paymentAttemptId', v_attempt.id,
    'transactionId', v_attempt.transaction_id,
    'settlementId', v_settlement_id,
    'universe', v_attempt.universe,
    'paytechTestMode', (v_test_meta ? 'paytech_test_mode')
  );
END;
$$;

REVOKE ALL ON FUNCTION public.confirm_payment_attempt(UUID, TEXT, TEXT, INTEGER, TEXT, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.confirm_payment_attempt(UUID, TEXT, TEXT, INTEGER, TEXT, BOOLEAN) TO service_role;

-- ─────────────────────────────────────────────────────────────────────────
-- 4) get_event_by_slug_or_id — projection publique (pas de metrics / organizer)
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.get_event_by_slug_or_id(p_key TEXT)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events%ROWTYPE;
  v_metrics public.event_metrics%ROWTYPE;
  v_is_staff BOOLEAN;
  v_public_ok BOOLEAN;
BEGIN
  SELECT * INTO v_event FROM public.events
  WHERE id::TEXT = p_key OR slug = p_key
  LIMIT 1;

  IF NOT FOUND THEN RETURN NULL; END IF;

  v_is_staff := v_event.organizer_id = auth.uid()
    OR public.has_event_role(v_event.id, ARRAY['owner', 'organizer', 'staff', 'scanner', 'partner']);

  IF v_is_staff THEN
    SELECT * INTO v_metrics FROM public.event_metrics WHERE event_id = v_event.id;
    RETURN jsonb_build_object(
      'event', to_jsonb(v_event),
      'metrics', to_jsonb(v_metrics)
    );
  END IF;

  v_public_ok := v_event.visibility = 'public' AND v_event.status IN ('published', 'live');
  IF v_public_ok AND v_event.is_professional_venue THEN
    v_public_ok := EXISTS (
      SELECT 1 FROM public.professional_applications a
      WHERE a.organizer_id = v_event.organizer_id AND a.status = 'approved'
    );
  END IF;

  IF NOT v_public_ok THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  RETURN jsonb_build_object(
    'event', jsonb_build_object(
      'id', v_event.id,
      'slug', v_event.slug,
      'title', v_event.title,
      'description', v_event.description,
      'cover_url', v_event.cover_url,
      'location', v_event.location,
      'location_address', v_event.location_address,
      'starts_at', v_event.starts_at,
      'ends_at', v_event.ends_at,
      'location_lat', v_event.location_lat,
      'location_lng', v_event.location_lng,
      'status', v_event.status,
      'visibility', v_event.visibility,
      'universe', v_event.universe,
      'is_professional_venue', v_event.is_professional_venue,
      'venue_profile', jsonb_build_object(
        'openingHours', v_event.venue_profile->>'openingHours',
        'contactPhone', v_event.venue_profile->>'contactPhone',
        'contactEmail', v_event.venue_profile->>'contactEmail',
        'website', v_event.venue_profile->>'website',
        'socialLinks', v_event.venue_profile->'socialLinks',
        'galleryUrls', v_event.venue_profile->'galleryUrls',
        'about', v_event.venue_profile->>'about',
        'history', v_event.venue_profile->>'history',
        'accessibility', v_event.venue_profile->>'accessibility',
        'parking', v_event.venue_profile->>'parking'
      )
    ),
    'metrics', NULL
  );
END;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 5) Analytics isolation
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.get_vendre_ticketing_analytics(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;
  IF NOT public.is_event_organizer(p_event_id) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  RETURN (
    SELECT jsonb_build_object(
      'pageViews', COALESCE(em.page_views, 0),
      'cartAdds', COALESCE(em.cart_adds, 0),
      'purchases', COALESCE(em.purchases_count, 0),
      'conversionRate', COALESCE(em.conversion_rate, 0),
      'ticketsSold', (
        SELECT COUNT(*)::INTEGER FROM public.tickets t
        WHERE t.event_id = p_event_id AND t.payment_status = 'paid'
      ),
      'ticketsUsed', (
        SELECT COUNT(*)::INTEGER FROM public.tickets t
        WHERE t.event_id = p_event_id AND t.scanned_at IS NOT NULL
      ),
      'ticketsRefunded', (
        SELECT COUNT(*)::INTEGER FROM public.tickets t
        WHERE t.event_id = p_event_id AND t.payment_status = 'refunded'
      ),
      'grossRevenueFcfa', COALESCE(em.organizer_revenue_fcfa, 0) + COALESCE(em.invora_commission_fcfa, 0),
      'organizerRevenueFcfa', COALESCE(em.organizer_revenue_fcfa, 0),
      'invoraCommissionFcfa', COALESCE(em.invora_commission_fcfa, 0),
      'attendanceRate', CASE
        WHEN (SELECT COUNT(*) FROM public.tickets t WHERE t.event_id = p_event_id AND t.payment_status = 'paid') > 0
        THEN ROUND(
          100.0 * (SELECT COUNT(*) FROM public.tickets t WHERE t.event_id = p_event_id AND t.scanned_at IS NOT NULL)
          / (SELECT COUNT(*) FROM public.tickets t WHERE t.event_id = p_event_id AND t.payment_status = 'paid'),
          1
        )
        ELSE 0
      END
    )
    FROM public.event_metrics em
    WHERE em.event_id = p_event_id
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_vendre_ticketing_analytics(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_vendre_ticketing_analytics(UUID) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_notification_analytics(
  p_event_id UUID DEFAULT NULL,
  p_days INTEGER DEFAULT 30
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_since TIMESTAMPTZ := NOW() - (GREATEST(p_days, 1) || ' days')::INTERVAL;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;
  IF p_event_id IS NULL THEN
    IF NOT public.user_has_permission('admin.global') THEN
      RAISE EXCEPTION 'forbidden';
    END IF;
  ELSIF NOT public.is_event_organizer(p_event_id)
        AND NOT public.user_has_permission('admin.global') THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  RETURN jsonb_build_object(
    'sent', (
      SELECT COUNT(*) FROM public.notification_deliveries d
      JOIN public.notification_queue q ON q.id = d.queue_id
      JOIN public.notification_events ne ON ne.id = q.notification_event_id
      WHERE d.sent_at >= v_since
        AND (p_event_id IS NULL OR ne.event_id = p_event_id)
    ),
    'delivered', (
      SELECT COUNT(*) FROM public.notification_deliveries d
      JOIN public.notification_queue q ON q.id = d.queue_id
      JOIN public.notification_events ne ON ne.id = q.notification_event_id
      WHERE d.delivered_at >= v_since
        AND (p_event_id IS NULL OR ne.event_id = p_event_id)
    ),
    'opened', (
      SELECT COUNT(*) FROM public.notification_deliveries d
      JOIN public.notification_queue q ON q.id = d.queue_id
      JOIN public.notification_events ne ON ne.id = q.notification_event_id
      WHERE d.opened_at >= v_since
        AND (p_event_id IS NULL OR ne.event_id = p_event_id)
    ),
    'clicked', (
      SELECT COUNT(*) FROM public.notification_deliveries d
      JOIN public.notification_queue q ON q.id = d.queue_id
      JOIN public.notification_events ne ON ne.id = q.notification_event_id
      WHERE d.clicked_at >= v_since
        AND (p_event_id IS NULL OR ne.event_id = p_event_id)
    ),
    'failed', (
      SELECT COUNT(*) FROM public.notification_deliveries d
      JOIN public.notification_queue q ON q.id = d.queue_id
      JOIN public.notification_events ne ON ne.id = q.notification_event_id
      WHERE d.status = 'failed'
        AND d.created_at >= v_since
        AND (p_event_id IS NULL OR ne.event_id = p_event_id)
    ),
    'byChannel', (
      SELECT COALESCE(jsonb_object_agg(ch.channel::TEXT, ch.cnt), '{}'::JSONB)
      FROM (
        SELECT d.channel, COUNT(*)::INTEGER AS cnt
        FROM public.notification_deliveries d
        JOIN public.notification_queue q ON q.id = d.queue_id
        JOIN public.notification_events ne ON ne.id = q.notification_event_id
        WHERE d.sent_at >= v_since
          AND (p_event_id IS NULL OR ne.event_id = p_event_id)
        GROUP BY d.channel
      ) ch
    )
  );
END;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 6) Ticket public : paid uniquement, moins de PII
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.get_public_ticket_by_token(p_access_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_ticket public.tickets%ROWTYPE;
  v_event public.events%ROWTYPE;
  v_type public.ticket_types%ROWTYPE;
BEGIN
  SELECT * INTO v_ticket FROM public.tickets WHERE access_token = trim(p_access_token);
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;
  IF v_ticket.payment_status <> 'paid' THEN
    RETURN NULL;
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = v_ticket.event_id;
  SELECT * INTO v_type FROM public.ticket_types WHERE id = v_ticket.ticket_type_id;

  RETURN jsonb_build_object(
    'ticket', jsonb_build_object(
      'id', v_ticket.id,
      'eventId', v_ticket.event_id,
      'ticketTypeId', v_ticket.ticket_type_id,
      'ticketTypeName', v_type.name,
      'uniqueCode', v_ticket.unique_code,
      'accessToken', v_ticket.access_token,
      'qrPayload', v_ticket.qr_payload,
      'buyerFirstName', v_ticket.buyer_first_name,
      'buyerLastName', v_ticket.buyer_last_name,
      'buyerPhone', v_ticket.buyer_phone,
      'buyerEmail', v_ticket.buyer_email,
      'paymentStatus', v_ticket.payment_status,
      'status', v_ticket.status,
      'claimed', v_ticket.claimed,
      'claimedAt', v_ticket.claimed_at,
      'claimedBy', v_ticket.claimed_by,
      'userId', v_ticket.user_id,
      'scannedAt', v_ticket.scanned_at,
      'purchasedAt', COALESCE(v_ticket.purchased_at, v_ticket.created_at),
      'transactionId', v_ticket.transaction_id
    ),
    'event', jsonb_build_object(
      'id', v_event.id,
      'title', v_event.title,
      'location', v_event.location,
      'startsAt', v_event.starts_at,
      'endsAt', v_event.ends_at,
      'coverUrl', v_event.cover_url
    )
  );
END;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 7) RLS events + tickets
-- ─────────────────────────────────────────────────────────────────────────

DROP POLICY IF EXISTS "events_select" ON public.events;
CREATE POLICY "events_select" ON public.events
  FOR SELECT USING (
    organizer_id = auth.uid()
    OR public.has_event_role(id, ARRAY['owner', 'organizer', 'staff', 'scanner', 'partner'])
    OR (
      visibility = 'public'
      AND status IN ('published', 'live')
      AND (
        COALESCE(is_professional_venue, FALSE) = FALSE
        OR EXISTS (
          SELECT 1 FROM public.professional_applications a
          WHERE a.organizer_id = events.organizer_id AND a.status = 'approved'
        )
      )
    )
  );

DROP POLICY IF EXISTS "tickets_select" ON public.tickets;
CREATE POLICY "tickets_select" ON public.tickets
  FOR SELECT USING (
    owner_id = auth.uid()
    OR user_id = auth.uid()
    OR claimed_by = auth.uid()
    OR public.has_event_role(event_id, ARRAY['owner', 'organizer', 'staff', 'scanner'])
  );

-- ─────────────────────────────────────────────────────────────────────────
-- 8) Storage event-media — écriture propriétaire (1er dossier = uid)
-- ─────────────────────────────────────────────────────────────────────────

DROP POLICY IF EXISTS "event_media_organizer" ON storage.objects;
DROP POLICY IF EXISTS "event_media_select_public" ON storage.objects;
DROP POLICY IF EXISTS "event_media_insert_own" ON storage.objects;
DROP POLICY IF EXISTS "event_media_update_own" ON storage.objects;
DROP POLICY IF EXISTS "event_media_delete_own" ON storage.objects;

CREATE POLICY "event_media_select_public" ON storage.objects
  FOR SELECT USING (bucket_id = 'event-media');

CREATE POLICY "event_media_insert_own" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'event-media'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "event_media_update_own" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'event-media'
    AND auth.uid()::text = (storage.foldername(name))[1]
  )
  WITH CHECK (
    bucket_id = 'event-media'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "event_media_delete_own" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'event-media'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

UPDATE storage.buckets
SET file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp']
WHERE id = 'event-media';

-- ─────────────────────────────────────────────────────────────────────────
-- 9) Bind / claim : user_id prioritaire, phone/email = fallback sans vol
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.bind_checkout_buyer(
  p_transaction_id UUID,
  p_user_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_transaction_id IS NULL OR p_user_id IS NULL THEN
    RAISE EXCEPTION 'invalid_args';
  END IF;

  UPDATE public.transactions
  SET user_id = COALESCE(user_id, p_user_id)
  WHERE id = p_transaction_id;

  UPDATE public.payment_attempts
  SET user_id = COALESCE(user_id, p_user_id)
  WHERE transaction_id = p_transaction_id;

  UPDATE public.tickets
  SET user_id = COALESCE(user_id, p_user_id),
      owner_id = COALESCE(owner_id, p_user_id),
      claimed_by = COALESCE(claimed_by, p_user_id),
      claimed = TRUE,
      claimed_at = COALESCE(claimed_at, NOW())
  WHERE transaction_id = p_transaction_id
    AND payment_status = 'paid'::public.payment_status
    AND (user_id IS NULL OR user_id = p_user_id)
    AND (owner_id IS NULL OR owner_id = p_user_id)
    AND (claimed_by IS NULL OR claimed_by = p_user_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.claim_ticket(p_access_token TEXT, p_user_id UUID DEFAULT auth.uid())
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_ticket public.tickets%ROWTYPE;
  v_uid UUID := auth.uid();
BEGIN
  IF auth.role() <> 'service_role' THEN
    IF v_uid IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;
    p_user_id := v_uid;
  END IF;
  IF p_user_id IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;

  SELECT * INTO v_ticket FROM public.tickets WHERE access_token = p_access_token FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'ticket_not_found'; END IF;
  IF v_ticket.payment_status <> 'paid' THEN RAISE EXCEPTION 'payment_required'; END IF;

  IF (v_ticket.user_id IS NOT NULL AND v_ticket.user_id <> p_user_id)
     OR (v_ticket.owner_id IS NOT NULL AND v_ticket.owner_id <> p_user_id)
     OR (v_ticket.claimed_by IS NOT NULL AND v_ticket.claimed_by <> p_user_id) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  UPDATE public.tickets
  SET claimed = TRUE, claimed_at = COALESCE(claimed_at, NOW()),
      claimed_by = p_user_id, user_id = COALESCE(user_id, p_user_id),
      owner_id = COALESCE(owner_id, p_user_id)
  WHERE id = v_ticket.id;

  INSERT INTO public.wallet_passes (user_id, event_id, pass_type, reference_id, qr_payload)
  VALUES (p_user_id, v_ticket.event_id, 'ticket', v_ticket.id, v_ticket.qr_payload)
  ON CONFLICT (user_id, pass_type, reference_id) DO NOTHING;

  RETURN v_ticket.id;
END;
$$;

CREATE OR REPLACE FUNCTION public.reconcile_user_tickets(p_user_id UUID DEFAULT auth.uid())
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile public.profiles%ROWTYPE;
  v_count INTEGER := 0;
  v_row public.tickets%ROWTYPE;
BEGIN
  IF auth.role() <> 'service_role' THEN
    IF auth.uid() IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;
    p_user_id := auth.uid();
  END IF;
  IF p_user_id IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;
  SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id;

  FOR v_row IN
    SELECT * FROM public.tickets
    WHERE user_id IS NULL
      AND owner_id IS NULL
      AND claimed_by IS NULL
      AND payment_status = 'paid'
      AND (
        (v_profile.phone IS NOT NULL AND buyer_phone = v_profile.phone)
        OR (v_profile.email IS NOT NULL AND buyer_email = v_profile.email)
      )
  LOOP
    PERFORM public.claim_ticket(v_row.access_token, p_user_id);
    v_count := v_count + 1;
  END LOOP;

  RETURN v_count;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_public_ticketing(p_event_slug TEXT)
RETURNS TABLE (
  event_id UUID,
  title TEXT,
  description TEXT,
  location TEXT,
  starts_at TIMESTAMPTZ,
  cover_url TEXT,
  ticketing_status public.ticketing_status
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT e.id, e.title, e.description, e.location, e.starts_at, e.cover_url, e.ticketing_status
  FROM public.events e
  WHERE e.slug = p_event_slug
    AND e.universe = 'vendre'
    AND e.visibility = 'public'
    AND e.status IN ('published', 'live');
$$;
