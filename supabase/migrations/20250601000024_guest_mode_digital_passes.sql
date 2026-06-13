-- PHASE 27 — Guest Mode & Digital Passes

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE public.digital_pass_type AS ENUM (
  'INVITATION',
  'BILLET',
  'VIP',
  'PARTENAIRE',
  'STAFF',
  'MEDIA'
);

CREATE TYPE public.digital_pass_status AS ENUM (
  'active',
  'used',
  'expired',
  'cancelled',
  'pending'
);

CREATE TYPE public.pass_source_kind AS ENUM ('invitation', 'ticket');

-- Moteur Digital Pass (matérialisé depuis invitation/billet)
CREATE TABLE IF NOT EXISTS public.digital_passes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_kind public.pass_source_kind NOT NULL,
  source_id UUID NOT NULL,
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  reference TEXT NOT NULL,
  pass_type public.digital_pass_type NOT NULL,
  signature TEXT NOT NULL,
  status public.digital_pass_status NOT NULL DEFAULT 'active',
  qr_payload TEXT NOT NULL,
  public_token TEXT NOT NULL,
  holder_name TEXT,
  access_type_label TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (source_kind, source_id),
  UNIQUE (reference)
);

CREATE INDEX IF NOT EXISTS idx_digital_passes_event ON public.digital_passes (event_id);
CREATE INDEX IF NOT EXISTS idx_digital_passes_token ON public.digital_passes (public_token);
CREATE INDEX IF NOT EXISTS idx_digital_passes_lookup ON public.digital_passes (reference, public_token);

-- Sessions guest (appareil sans compte)
CREATE TABLE IF NOT EXISTS public.guest_access_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id TEXT NOT NULL,
  session_token TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(16), 'hex'),
  pass_count INTEGER NOT NULL DEFAULT 0,
  last_pass_id UUID REFERENCES public.digital_passes (id) ON DELETE SET NULL,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (device_id)
);

CREATE INDEX IF NOT EXISTS idx_guest_sessions_device ON public.guest_access_sessions (device_id);

-- Analytics vues / téléchargements
CREATE TABLE IF NOT EXISTS public.pass_view_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pass_id UUID NOT NULL REFERENCES public.digital_passes (id) ON DELETE CASCADE,
  device_id TEXT,
  guest_session_id UUID REFERENCES public.guest_access_sessions (id) ON DELETE SET NULL,
  channel TEXT NOT NULL DEFAULT 'app',
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pass_view_logs_pass ON public.pass_view_logs (pass_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.pass_download_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pass_id UUID NOT NULL REFERENCES public.digital_passes (id) ON DELETE CASCADE,
  device_id TEXT,
  download_kind TEXT NOT NULL CHECK (download_kind IN ('share', 'image', 'pdf', 'apple_wallet', 'google_wallet')),
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pass_download_logs_pass ON public.pass_download_logs (pass_id, created_at DESC);

ALTER TABLE public.digital_passes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guest_access_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pass_view_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pass_download_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "digital_passes_deny" ON public.digital_passes FOR ALL USING (FALSE);
CREATE POLICY "guest_access_sessions_deny" ON public.guest_access_sessions FOR ALL USING (FALSE);
CREATE POLICY "pass_view_logs_deny" ON public.pass_view_logs FOR ALL USING (FALSE);
CREATE POLICY "pass_download_logs_deny" ON public.pass_download_logs FOR ALL USING (FALSE);

-- Mapping type accès → type pass
CREATE OR REPLACE FUNCTION public.map_digital_pass_type(
  p_source_kind public.pass_source_kind,
  p_access_type_code TEXT
)
RETURNS public.digital_pass_type
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v_code TEXT := lower(trim(coalesce(p_access_type_code, 'standard')));
BEGIN
  IF p_source_kind = 'ticket' THEN
    IF v_code LIKE '%vip%' THEN RETURN 'VIP'::public.digital_pass_type; END IF;
    IF v_code LIKE '%staff%' THEN RETURN 'STAFF'::public.digital_pass_type; END IF;
    IF v_code LIKE '%media%' OR v_code LIKE '%press%' THEN RETURN 'MEDIA'::public.digital_pass_type; END IF;
    RETURN 'BILLET'::public.digital_pass_type;
  END IF;

  CASE v_code
    WHEN 'vip' THEN RETURN 'VIP'::public.digital_pass_type;
    WHEN 'partner', 'partenaire' THEN RETURN 'PARTENAIRE'::public.digital_pass_type;
    WHEN 'staff' THEN RETURN 'STAFF'::public.digital_pass_type;
    WHEN 'media', 'press' THEN RETURN 'MEDIA'::public.digital_pass_type;
    ELSE RETURN 'INVITATION'::public.digital_pass_type;
  END CASE;
END;
$$;

CREATE OR REPLACE FUNCTION public.compute_digital_pass_signature(
  p_pass_id UUID,
  p_reference TEXT,
  p_event_id UUID,
  p_public_token TEXT
)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT encode(
    digest(
      p_pass_id::TEXT || ':' || p_reference || ':' || p_event_id::TEXT || ':' || p_public_token,
      'sha256'
    ),
    'hex'
  );
$$;

CREATE OR REPLACE FUNCTION public.normalize_pass_reference(p_raw TEXT)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v TEXT := trim(coalesce(p_raw, ''));
BEGIN
  IF v = '' THEN RETURN v; END IF;
  v := regexp_replace(v, '^invora://', '', 'i');
  v := regexp_replace(v, '^https?://[^/]+/', '');
  v := trim(both '/' FROM v);
  IF v ~ '/' THEN
    v := (regexp_match(v, '/([^/]+)$'))[1];
  END IF;
  RETURN v;
END;
$$;

CREATE OR REPLACE FUNCTION public.upsert_guest_access_session(
  p_device_id TEXT,
  p_pass_id UUID DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  IF p_device_id IS NULL OR trim(p_device_id) = '' THEN
    RAISE EXCEPTION 'invalid_device';
  END IF;

  INSERT INTO public.guest_access_sessions (device_id, pass_count, last_pass_id, last_seen_at)
  VALUES (p_device_id, CASE WHEN p_pass_id IS NULL THEN 0 ELSE 1 END, p_pass_id, NOW())
  ON CONFLICT (device_id) DO UPDATE SET
    pass_count = guest_access_sessions.pass_count + CASE WHEN p_pass_id IS NULL THEN 0 ELSE 1 END,
    last_pass_id = COALESCE(EXCLUDED.last_pass_id, guest_access_sessions.last_pass_id),
    last_seen_at = NOW()
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.log_pass_view(
  p_pass_id UUID,
  p_device_id TEXT DEFAULT NULL,
  p_channel TEXT DEFAULT 'app',
  p_metadata JSONB DEFAULT '{}'::JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_session_id UUID;
  v_log_id UUID;
BEGIN
  IF p_device_id IS NOT NULL THEN
    v_session_id := public.upsert_guest_access_session(p_device_id, p_pass_id);
  END IF;

  INSERT INTO public.pass_view_logs (pass_id, device_id, guest_session_id, channel, metadata)
  VALUES (p_pass_id, p_device_id, v_session_id, coalesce(p_channel, 'app'), p_metadata)
  RETURNING id INTO v_log_id;

  RETURN v_log_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.log_pass_download(
  p_pass_id UUID,
  p_device_id TEXT DEFAULT NULL,
  p_download_kind TEXT DEFAULT 'share',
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
  INSERT INTO public.pass_download_logs (pass_id, device_id, download_kind, metadata)
  VALUES (p_pass_id, p_device_id, coalesce(p_download_kind, 'share'), p_metadata)
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

-- Résolution + matérialisation pass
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

  -- Invitation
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
    -- Billet
    SELECT * INTO v_ticket FROM public.tickets t
    WHERE t.access_token = v_ref
       OR t.unique_code = v_ref
       OR upper(t.unique_code) = upper(v_ref)
       OR t.ticket_token = v_ref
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

-- Étendre resolve_scan_pass : références digital_passes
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
  SELECT * INTO v_dp FROM public.digital_passes dp
  WHERE dp.event_id = p_event_id
    AND (dp.reference = v_ref OR dp.public_token = v_ref OR dp.qr_payload = v_ref)
  LIMIT 1;

  IF FOUND THEN
    IF v_dp.source_kind = 'invitation' THEN
      RETURN QUERY
      SELECT
        'invitation'::TEXT,
        i.id,
        i.guest_first_name,
        i.guest_last_name,
        coalesce(v_dp.access_type_label, i.access_type_code),
        i.status::TEXT,
        i.expires_at,
        i.scanned_at,
        FALSE
      FROM public.invitations i WHERE i.id = v_dp.source_id;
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
      OR t.ticket_token = v_ref
      OR t.qr_payload = v_ref
      OR t.unique_code ILIKE v_ref
    )
  LIMIT 1;
END;
$$;

GRANT EXECUTE ON FUNCTION public.map_digital_pass_type(public.pass_source_kind, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.compute_digital_pass_signature(UUID, TEXT, UUID, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.normalize_pass_reference(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.upsert_guest_access_session(TEXT, UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.log_pass_view(UUID, TEXT, TEXT, JSONB) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.log_pass_download(UUID, TEXT, TEXT, JSONB) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_digital_pass_by_reference(TEXT, TEXT) TO anon, authenticated;
