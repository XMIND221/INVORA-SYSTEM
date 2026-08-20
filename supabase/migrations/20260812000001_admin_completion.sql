-- PROMPT 6 — Administration INVORA de bout en bout
--
-- Constat de lecture (rien recréé) :
--  * AdminGuard/AdminLoginPage + useSuperAdminAccess()/get_user_permissions()
--    existent déjà et sont server-backed (assert_permission('admin.global')
--    dans chaque RPC sensible, pas une simple route cachée côté client).
--  * log_platform_admin_action(action, entity_type, entity_id, metadata) et
--    list_platform_admin_audit_logs existent déjà (20250627000001) — c'est le
--    journal d'audit exigé section 21. Réutilisé tel quel, non dupliqué.
--  * review_professional_application (Prompt 2) n'écrivait JAMAIS dans ce
--    journal — aucune action d'approbation/rejet/suspension n'était
--    traçable. C'est la faille corrigée en priorité ici (section 21, TEST 14).
--  * Le système financier (finance_settlements, refunds, get_admin_finance_overview
--    du Prompt 5) est réutilisé tel quel pour la liste des transactions —
--    aucun recalcul, aucune deuxième logique de remboursement.

-- ─────────────────────────────────────────────────────────────────────────
-- 1) review_professional_application — même signature, trace désormais
--    chaque décision (y compris la réactivation, qui est simplement un
--    p_decision='approved' appliqué à un dossier déjà 'suspended').
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.review_professional_application(
  p_application_id UUID,
  p_decision TEXT,
  p_rejection_reason TEXT DEFAULT NULL
)
RETURNS public.professional_applications
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.professional_applications;
  v_previous_status public.professional_application_status;
  v_action TEXT;
BEGIN
  PERFORM public.assert_permission('admin.global');

  IF p_decision NOT IN ('approved', 'rejected', 'suspended', 'pending') THEN
    RAISE EXCEPTION 'invalid_decision';
  END IF;
  IF p_decision = 'rejected' AND (p_rejection_reason IS NULL OR length(trim(p_rejection_reason)) < 3) THEN
    RAISE EXCEPTION 'rejection_reason_required';
  END IF;

  SELECT status INTO v_previous_status FROM public.professional_applications WHERE id = p_application_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'application_not_found'; END IF;

  UPDATE public.professional_applications SET
    status = p_decision::public.professional_application_status,
    rejection_reason = CASE WHEN p_decision = 'rejected' THEN p_rejection_reason ELSE NULL END,
    reviewed_by = auth.uid(),
    reviewed_at = NOW()
  WHERE id = p_application_id
  RETURNING * INTO v_row;

  IF p_decision = 'approved' THEN
    INSERT INTO public.organizer_subscriptions (organizer_id, plan_code, status)
    VALUES (v_row.organizer_id, 'starter', 'active')
    ON CONFLICT (organizer_id) DO NOTHING;
  END IF;

  IF p_decision = 'suspended' THEN
    UPDATE public.events
    SET visibility = 'private', status = 'draft'
    WHERE is_professional_venue AND organizer_id = v_row.organizer_id AND visibility = 'public';
  END IF;

  v_action := CASE
    WHEN p_decision = 'approved' AND v_previous_status = 'suspended' THEN 'professional_application_reactivated'
    WHEN p_decision = 'approved' THEN 'professional_application_approved'
    WHEN p_decision = 'rejected' THEN 'professional_application_rejected'
    WHEN p_decision = 'suspended' THEN 'professional_application_suspended'
    ELSE 'professional_application_status_changed'
  END;

  PERFORM public.log_platform_admin_action(
    v_action, 'professional_application', p_application_id,
    jsonb_build_object(
      'previousStatus', v_previous_status,
      'newStatus', p_decision,
      'reason', p_rejection_reason,
      'establishmentName', v_row.establishment_name
    )
  );

  RETURN v_row;
END;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 2) admin_set_venue_visibility — modération d'un lieu spécifique (section
--    12/13), distincte de la suspension du professionnel entier. Ne touche
--    JAMAIS aux champs financiers de l'événement — uniquement visibility/
--    status/published_at, exactement comme publish_professional_venue mais
--    accessible à un admin plutôt qu'au seul propriétaire.
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.admin_set_venue_visibility(
  p_event_id UUID,
  p_action TEXT
)
RETURNS public.events
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events;
  v_row public.events;
BEGIN
  PERFORM public.assert_permission('admin.global');

  IF p_action NOT IN ('publish', 'unpublish') THEN
    RAISE EXCEPTION 'invalid_action';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = p_event_id AND is_professional_venue;
  IF NOT FOUND THEN RAISE EXCEPTION 'not_a_professional_venue'; END IF;

  IF p_action = 'publish' THEN
    IF NOT public.professional_venue_is_publishable(v_event) THEN
      RAISE EXCEPTION 'professional_venue_profile_incomplete_or_unauthorized';
    END IF;
    UPDATE public.events
    SET visibility = 'public', status = 'published', published_at = COALESCE(published_at, NOW())
    WHERE id = p_event_id
    RETURNING * INTO v_row;
  ELSE
    UPDATE public.events
    SET visibility = 'private', status = 'draft'
    WHERE id = p_event_id
    RETURNING * INTO v_row;
  END IF;

  PERFORM public.log_platform_admin_action(
    CASE WHEN p_action = 'publish' THEN 'admin_venue_published' ELSE 'admin_venue_unpublished' END,
    'venue', p_event_id,
    jsonb_build_object(
      'previousVisibility', v_event.visibility,
      'previousStatus', v_event.status,
      'title', v_row.title
    )
  );

  RETURN v_row;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_set_venue_visibility(UUID, TEXT) TO authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- 3) list_venues_admin — section "Lieux". Aucune donnée financière.
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.list_venues_admin(p_status TEXT DEFAULT NULL)
RETURNS TABLE (
  id UUID,
  title TEXT,
  description TEXT,
  cover_url TEXT,
  location_address TEXT,
  visibility public.event_visibility,
  status public.event_status,
  establishment_type public.establishment_type,
  establishment_name TEXT,
  city TEXT,
  application_status public.professional_application_status,
  organizer_id UUID,
  created_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_permission('admin.global');

  RETURN QUERY
    SELECT
      e.id, e.title, e.description, e.cover_url, e.location_address,
      e.visibility, e.status,
      a.establishment_type, a.establishment_name, a.city,
      a.status, e.organizer_id, e.created_at, e.published_at
    FROM public.events e
    JOIN public.professional_applications a ON a.organizer_id = e.organizer_id
    WHERE e.is_professional_venue
      AND (
        p_status IS NULL
        OR (p_status = 'published' AND e.visibility = 'public' AND e.status IN ('published', 'live'))
        OR (p_status = 'unpublished' AND e.visibility <> 'public' AND a.status = 'approved')
        OR (p_status = 'suspended' AND a.status = 'suspended')
        OR (p_status = 'pending' AND a.status = 'pending')
      )
    ORDER BY e.created_at DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.list_venues_admin(TEXT) TO authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- 4) list_transactions_admin — section "Transactions" (billets + Pass
--    VENDRE). Source unique : finance_settlements (déjà la table de
--    référence utilisée par tous les tableaux de bord financiers).
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.list_transactions_admin(
  p_from TIMESTAMPTZ DEFAULT (NOW() - INTERVAL '30 days'),
  p_to TIMESTAMPTZ DEFAULT NOW(),
  p_organizer_id UUID DEFAULT NULL,
  p_event_id UUID DEFAULT NULL,
  p_status TEXT DEFAULT NULL,
  p_min_amount_fcfa INTEGER DEFAULT NULL,
  p_max_amount_fcfa INTEGER DEFAULT NULL,
  p_limit INTEGER DEFAULT 50,
  p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
  settlement_id UUID,
  transaction_id UUID,
  reference_code TEXT,
  buyer_name TEXT,
  organizer_id UUID,
  establishment_name TEXT,
  event_id UUID,
  event_title TEXT,
  ticket_type_name TEXT,
  product_kind TEXT,
  quantity INTEGER,
  ticket_price_fcfa INTEGER,
  visitor_fee_fcfa INTEGER,
  gross_fcfa INTEGER,
  invora_commission_fcfa INTEGER,
  paytech_fee_fcfa INTEGER,
  venue_amount_fcfa INTEGER,
  payment_status public.payment_status,
  frozen_at TIMESTAMPTZ
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_permission('admin.global');

  IF p_status IS NOT NULL AND p_status NOT IN ('paid', 'refunded') THEN
    RAISE EXCEPTION 'invalid_status_filter';
  END IF;

  RETURN QUERY
    SELECT
      fs.id, fs.transaction_id, COALESCE(fs.reference_code, tx.ticket_token), tx.buyer_name,
      e.organizer_id, COALESCE(a.establishment_public_name, a.establishment_name),
      e.id, e.title, tt.name, tt.product_kind, tx.quantity,
      fs.ticket_price_fcfa, fs.visitor_fee_fcfa, fs.gross_fcfa,
      fs.invora_commission_fcfa, fs.paytech_fee_fcfa, fs.venue_amount_fcfa,
      fs.payment_status, fs.frozen_at
    FROM public.finance_settlements fs
    JOIN public.events e ON e.id = fs.event_id
    JOIN public.transactions tx ON tx.id = fs.transaction_id
    LEFT JOIN public.ticket_types tt ON tt.id = tx.ticket_type_id
    LEFT JOIN public.professional_applications a ON a.organizer_id = e.organizer_id AND a.status = 'approved'
    WHERE fs.universe = 'vendre'
      AND fs.frozen_at BETWEEN p_from AND p_to
      AND (p_organizer_id IS NULL OR e.organizer_id = p_organizer_id)
      AND (p_event_id IS NULL OR e.id = p_event_id)
      AND (p_status IS NULL OR fs.payment_status::TEXT = p_status)
      AND (p_min_amount_fcfa IS NULL OR fs.gross_fcfa >= p_min_amount_fcfa)
      AND (p_max_amount_fcfa IS NULL OR fs.gross_fcfa <= p_max_amount_fcfa)
    ORDER BY fs.frozen_at DESC
    LIMIT LEAST(GREATEST(p_limit, 1), 200)
    OFFSET GREATEST(p_offset, 0);
END;
$$;

GRANT EXECUTE ON FUNCTION public.list_transactions_admin(
  TIMESTAMPTZ, TIMESTAMPTZ, UUID, UUID, TEXT, INTEGER, INTEGER, INTEGER, INTEGER
) TO authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- 5) list_refunds_admin — section "Remboursements". Réutilise refunds
--    (aucune nouvelle logique de remboursement, cf. create_payment_refund).
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.list_refunds_admin(
  p_limit INTEGER DEFAULT 50,
  p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
  refund_id UUID,
  transaction_id UUID,
  event_title TEXT,
  establishment_name TEXT,
  amount_fcfa INTEGER,
  reason TEXT,
  is_partial BOOLEAN,
  status public.refund_status,
  requested_by_name TEXT,
  created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_permission('admin.global');

  RETURN QUERY
    SELECT
      r.id, r.transaction_id, e.title,
      COALESCE(a.establishment_public_name, a.establishment_name),
      r.amount_fcfa, r.reason, r.is_partial, r.status,
      p.full_name, r.created_at
    FROM public.refunds r
    JOIN public.transactions tx ON tx.id = r.transaction_id
    JOIN public.events e ON e.id = tx.event_id
    LEFT JOIN public.professional_applications a ON a.organizer_id = e.organizer_id AND a.status = 'approved'
    LEFT JOIN public.profiles p ON p.id = r.requested_by
    ORDER BY r.created_at DESC
    LIMIT LEAST(GREATEST(p_limit, 1), 200)
    OFFSET GREATEST(p_offset, 0);
END;
$$;

GRANT EXECUTE ON FUNCTION public.list_refunds_admin(INTEGER, INTEGER) TO authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- 6) get_admin_professional_overview — indicateurs "Professionnels"/"Lieux"
--    du dashboard (section 4). Réutilise professional_applications/events,
--    aucune nouvelle table.
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.get_admin_professional_overview()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_apps RECORD;
  v_venues RECORD;
BEGIN
  PERFORM public.assert_permission('admin.global');

  SELECT
    COUNT(*) FILTER (WHERE status = 'pending')::INTEGER AS pending,
    COUNT(*) FILTER (WHERE status = 'approved')::INTEGER AS approved,
    COUNT(*) FILTER (WHERE status = 'suspended')::INTEGER AS suspended,
    COUNT(*) FILTER (WHERE status = 'rejected')::INTEGER AS rejected
  INTO v_apps
  FROM public.professional_applications;

  SELECT
    COUNT(*) FILTER (WHERE visibility = 'public' AND status IN ('published', 'live'))::INTEGER AS published,
    COUNT(*) FILTER (WHERE NOT (visibility = 'public' AND status IN ('published', 'live')))::INTEGER AS unpublished
  INTO v_venues
  FROM public.events
  WHERE is_professional_venue;

  RETURN jsonb_build_object(
    'professionalsPending', v_apps.pending,
    'professionalsApproved', v_apps.approved,
    'professionalsSuspended', v_apps.suspended,
    'professionalsRejected', v_apps.rejected,
    'venuesPublished', v_venues.published,
    'venuesUnpublished', v_venues.unpublished
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_admin_professional_overview() TO authenticated;
