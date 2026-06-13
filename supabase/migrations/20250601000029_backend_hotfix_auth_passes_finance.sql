-- Hotfix backend: auth signup FK, digital pass ticket_token, permission recursion
-- P0: profiles_sync_user_roles BEFORE INSERT → user_roles FK violation
-- P1: tickets.ticket_token absent → utiliser access_token / unique_code / qr_payload
-- P2: user_has_permission récursion infinie quand auth.uid() IS NULL

-- ─── P0 : chaîne auth.users → handle_new_user → profiles → user_roles ───
-- Le trigger BEFORE INSERT insérait dans user_roles avant que la ligne profiles existe.

CREATE OR REPLACE FUNCTION public.profiles_set_active_role_from_primary()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.active_role IS NULL THEN
    NEW.active_role := NEW.primary_role;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.sync_user_roles_from_profile()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_roles (user_id, role, source, is_active)
  VALUES (NEW.id, NEW.primary_role, 'primary', TRUE)
  ON CONFLICT (user_id, role) DO UPDATE SET is_active = TRUE;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_sync_user_roles ON public.profiles;

CREATE TRIGGER profiles_set_active_role
  BEFORE INSERT OR UPDATE OF primary_role ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.profiles_set_active_role_from_primary();

CREATE TRIGGER profiles_sync_user_roles
  AFTER INSERT OR UPDATE OF primary_role ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.sync_user_roles_from_profile();

-- ─── P2 : permission check sans récursion sur session absente ───

CREATE OR REPLACE FUNCTION public.user_has_permission(
  p_permission TEXT,
  p_user_id UUID DEFAULT auth.uid(),
  p_role public.user_role DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role public.user_role;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN FALSE;
  END IF;

  IF p_user_id IS NULL THEN
    RETURN FALSE;
  END IF;

  IF p_user_id <> auth.uid() THEN
    IF NOT public.user_has_permission('admin.global', auth.uid(), 'admin'::public.user_role) THEN
      RETURN FALSE;
    END IF;
  END IF;

  v_role := COALESCE(p_role, public.current_user_role());

  IF v_role = 'admin' THEN RETURN TRUE; END IF;

  RETURN EXISTS (
    SELECT 1 FROM public.role_permissions rp
    WHERE rp.role = v_role AND rp.permission = p_permission
  );
END;
$$;

-- ─── P1 : digital pass — colonnes réelles tickets (access_token, unique_code, qr_payload) ───

CREATE OR REPLACE FUNCTION public.get_digital_pass_by_reference(
  p_reference TEXT,
  p_device_id TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_ref TEXT := public.normalize_pass_reference(p_reference);
  v_inv public.invitations%ROWTYPE;
  v_ticket public.tickets%ROWTYPE;
  v_event public.events%ROWTYPE;
  v_type public.ticket_types%ROWTYPE;
  v_org public.profiles%ROWTYPE;
  v_pass public.digital_passes%ROWTYPE;
  v_pass_type public.digital_pass_type;
  v_status public.digital_pass_status;
  v_holder TEXT;
  v_label TEXT;
  v_kind public.pass_source_kind;
  v_source_id UUID;
  v_public_token TEXT;
  v_qr TEXT;
  v_reference TEXT;
  v_guest_kind public.guest_access_kind;
BEGIN
  IF v_ref IS NULL OR v_ref = '' THEN
    RAISE EXCEPTION 'invalid_reference';
  END IF;

  SELECT * INTO v_inv FROM public.invitations i
  WHERE i.token = v_ref
     OR i.unique_code = v_ref
     OR upper(i.unique_code) = upper(v_ref)
     OR i.qr_payload = v_ref
     OR i.qr_payload = p_reference
  ORDER BY i.created_at DESC
  LIMIT 1;

  IF FOUND AND v_inv.status IN ('cancelled', 'expired') THEN
    RAISE EXCEPTION 'pass_cancelled';
  END IF;

  IF FOUND THEN
    v_kind := 'invitation';
    v_source_id := v_inv.id;
    v_public_token := v_inv.token;
    v_reference := coalesce(nullif(trim(v_inv.unique_code), ''), v_inv.token);
    v_qr := coalesce(nullif(trim(v_inv.qr_payload), ''), v_inv.token);
    v_holder := trim(coalesce(v_inv.guest_first_name, '') || ' ' || coalesce(v_inv.guest_last_name, ''));
    SELECT label INTO v_label FROM public.access_types
    WHERE event_id = v_inv.event_id AND code = v_inv.access_type_code
    LIMIT 1;
    v_label := coalesce(v_label, v_inv.access_type_code, 'Invitation');
    v_pass_type := public.map_digital_pass_type('invitation', v_inv.access_type_code);

    v_status := CASE
      WHEN v_inv.status = 'scanned' THEN 'used'::public.digital_pass_status
      WHEN v_inv.status = 'expired' THEN 'expired'::public.digital_pass_status
      WHEN v_inv.status = 'cancelled' THEN 'cancelled'::public.digital_pass_status
      ELSE 'active'::public.digital_pass_status
    END;

    PERFORM public.mark_invitation_opened(v_inv.token);
    v_guest_kind := 'invitation';
  ELSE
    SELECT * INTO v_ticket FROM public.tickets t
    WHERE t.access_token = v_ref
       OR t.unique_code = v_ref
       OR upper(t.unique_code) = upper(v_ref)
       OR t.qr_payload = v_ref
       OR t.qr_payload = p_reference
    ORDER BY t.created_at DESC
    LIMIT 1;

    IF NOT FOUND THEN
      RETURN NULL;
    END IF;

    IF v_ticket.payment_status NOT IN ('paid', 'free') THEN
      v_status := 'pending'::public.digital_pass_status;
    ELSIF v_ticket.scanned_at IS NOT NULL THEN
      v_status := 'used'::public.digital_pass_status;
    ELSIF v_ticket.payment_status IN ('refunded', 'failed') THEN
      v_status := 'cancelled'::public.digital_pass_status;
    ELSE
      v_status := 'active'::public.digital_pass_status;
    END IF;

    SELECT * INTO v_type FROM public.ticket_types WHERE id = v_ticket.ticket_type_id;
    v_kind := 'ticket';
    v_source_id := v_ticket.id;
    v_public_token := v_ticket.access_token;
    v_reference := coalesce(nullif(trim(v_ticket.unique_code), ''), v_ticket.access_token);
    v_qr := coalesce(nullif(trim(v_ticket.qr_payload), ''), v_ticket.access_token);
    v_holder := trim(coalesce(v_ticket.buyer_first_name, '') || ' ' || coalesce(v_ticket.buyer_last_name, ''));
    v_label := coalesce(v_type.name, 'Billet');
    v_pass_type := public.map_digital_pass_type('ticket', v_type.name);
    v_guest_kind := 'ticket';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = coalesce(v_inv.event_id, v_ticket.event_id);
  SELECT * INTO v_org FROM public.profiles WHERE id = v_event.organizer_id;

  INSERT INTO public.digital_passes (
    source_kind, source_id, event_id, reference, pass_type, signature,
    status, qr_payload, public_token, holder_name, access_type_label, updated_at
  ) VALUES (
    v_kind, v_source_id, v_event.id, v_reference, v_pass_type,
    'pending', v_status, v_qr, v_public_token, nullif(v_holder, ''), v_label, NOW()
  )
  ON CONFLICT (source_kind, source_id) DO UPDATE SET
    reference = EXCLUDED.reference,
    pass_type = EXCLUDED.pass_type,
    status = EXCLUDED.status,
    qr_payload = EXCLUDED.qr_payload,
    public_token = EXCLUDED.public_token,
    holder_name = EXCLUDED.holder_name,
    access_type_label = EXCLUDED.access_type_label,
    updated_at = NOW()
  RETURNING * INTO v_pass;

  UPDATE public.digital_passes
  SET signature = public.compute_digital_pass_signature(id, reference, event_id, public_token)
  WHERE id = v_pass.id
  RETURNING * INTO v_pass;

  PERFORM public.log_pass_view(v_pass.id, p_device_id, 'app', jsonb_build_object('reference', v_ref));
  IF p_device_id IS NOT NULL THEN
    PERFORM public.record_guest_access(p_device_id, v_guest_kind, v_public_token, v_event.id);
  END IF;

  RETURN jsonb_build_object(
    'passId', v_pass.id,
    'eventId', v_event.id,
    'reference', v_pass.reference,
    'passType', v_pass.pass_type,
    'signature', v_pass.signature,
    'status', v_pass.status,
    'qrPayload', v_pass.qr_payload,
    'publicToken', v_pass.public_token,
    'sourceKind', v_pass.source_kind,
    'holderName', coalesce(v_pass.holder_name, 'Invité'),
    'accessTypeLabel', v_pass.access_type_label,
    'event', jsonb_build_object(
      'title', v_event.title,
      'startsAt', v_event.starts_at,
      'endsAt', v_event.ends_at,
      'location', v_event.location,
      'coverUrl', v_event.cover_url,
      'organizerName', coalesce(v_org.full_name, v_org.email, 'Organisateur')
    ),
    'guestSummary', CASE
      WHEN p_device_id IS NULL THEN NULL
      ELSE public.get_guest_access_summary(p_device_id)
    END
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.resolve_scan_pass(
  p_event_id UUID,
  p_pass_reference TEXT
)
RETURNS TABLE (
  pass_kind TEXT,
  access_id UUID,
  first_name TEXT,
  last_name TEXT,
  access_type_label TEXT,
  access_status TEXT,
  expires_at TIMESTAMPTZ,
  scanned_at TIMESTAMPTZ,
  is_suspended BOOLEAN
)
LANGUAGE plpgsql
STABLE
SET search_path = public
AS $$
DECLARE
  v_ref TEXT := trim(p_pass_reference);
  v_dp public.digital_passes%ROWTYPE;
BEGIN
  SELECT * INTO v_dp
  FROM public.digital_passes dp
  WHERE dp.event_id = p_event_id
    AND (dp.reference = v_ref OR dp.qr_payload = v_ref OR dp.public_token = v_ref)
  LIMIT 1;

  IF FOUND THEN
    IF v_dp.source_kind = 'invitation' THEN
      RETURN QUERY
      SELECT
        'invitation'::TEXT,
        i.id,
        i.guest_first_name,
        i.guest_last_name,
        COALESCE(at.label, i.access_type_code),
        i.status::TEXT,
        i.expires_at,
        i.scanned_at,
        FALSE
      FROM public.invitations i
      LEFT JOIN public.access_types at
        ON at.event_id = i.event_id AND at.code = i.access_type_code
      WHERE i.id = v_dp.source_id;
      RETURN;
    ELSE
      RETURN QUERY
      SELECT
        'ticket'::TEXT,
        t.id,
        t.buyer_first_name,
        t.buyer_last_name,
        coalesce(v_dp.access_type_label, tt.name),
        t.payment_status::TEXT,
        NULL::TIMESTAMPTZ,
        t.scanned_at,
        (t.payment_status <> 'paid')
      FROM public.tickets t
      JOIN public.ticket_types tt ON tt.id = t.ticket_type_id
      WHERE t.id = v_dp.source_id;
      RETURN;
    END IF;
  END IF;

  RETURN QUERY
  SELECT
    'invitation'::TEXT,
    i.id,
    i.guest_first_name,
    i.guest_last_name,
    COALESCE(at.label, i.access_type_code),
    i.status::TEXT,
    i.expires_at,
    i.scanned_at,
    FALSE
  FROM public.invitations i
  LEFT JOIN public.access_types at
    ON at.event_id = i.event_id AND at.code = i.access_type_code
  WHERE i.event_id = p_event_id
    AND (
      i.qr_payload = v_ref
      OR i.unique_code = v_ref
      OR i.token = v_ref
      OR i.unique_code ILIKE v_ref
    )
  LIMIT 1;

  IF FOUND THEN RETURN; END IF;

  RETURN QUERY
  SELECT
    'ticket'::TEXT,
    t.id,
    t.buyer_first_name,
    t.buyer_last_name,
    tt.name,
    t.payment_status::TEXT,
    NULL::TIMESTAMPTZ,
    t.scanned_at,
    (t.payment_status <> 'paid')
  FROM public.tickets t
  JOIN public.ticket_types tt ON tt.id = t.ticket_type_id
  WHERE t.event_id = p_event_id
    AND (
      t.access_token = v_ref
      OR t.unique_code = v_ref
      OR t.qr_payload = v_ref
      OR t.unique_code ILIKE v_ref
    )
  LIMIT 1;
END;
$$;
