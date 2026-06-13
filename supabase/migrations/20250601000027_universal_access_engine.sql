-- PHASE 30 — Universal Access Engine

CREATE TYPE public.universal_pass_type AS ENUM (
  'INVITATION',
  'BILLET',
  'VIP',
  'STAFF',
  'MEDIA',
  'PARTENAIRE',
  'ORGANISATEUR',
  'BACKSTAGE',
  'SPONSOR',
  'PRESS',
  'CUSTOM'
);

CREATE TYPE public.universal_pass_status AS ENUM (
  'ISSUED',
  'ACTIVE',
  'CHECKED_IN',
  'CHECKED_OUT',
  'EXPIRED',
  'CANCELLED',
  'BLOCKED',
  'REFUNDED'
);

CREATE TYPE public.pass_zone_code AS ENUM (
  'main_entrance',
  'vip',
  'backstage',
  'media',
  'partners',
  'private_area',
  'organizers'
);

CREATE TYPE public.pass_history_action AS ENUM (
  'issued',
  'checked_in',
  'checked_out',
  'validated',
  'denied',
  'cancelled',
  'revoked',
  'upgraded',
  'transferred',
  'expired'
);

-- Catalogue types pass (défauts zones)
CREATE TABLE IF NOT EXISTS public.pass_types (
  code public.universal_pass_type PRIMARY KEY,
  label TEXT NOT NULL,
  default_zones public.pass_zone_code[] NOT NULL DEFAULT ARRAY['main_entrance']::public.pass_zone_code[],
  icon TEXT,
  color TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.pass_types (code, label, default_zones, icon, color) VALUES
  ('INVITATION', 'Invitation', ARRAY['main_entrance']::public.pass_zone_code[], 'mail', '#60a5fa'),
  ('BILLET', 'Billet', ARRAY['main_entrance']::public.pass_zone_code[], 'ticket', '#c084fc'),
  ('VIP', 'VIP', ARRAY['main_entrance','vip','backstage']::public.pass_zone_code[], 'star', '#fbbf24'),
  ('STAFF', 'Staff', ARRAY['main_entrance','backstage','private_area']::public.pass_zone_code[], 'shield', '#34d399'),
  ('MEDIA', 'Média', ARRAY['main_entrance','media']::public.pass_zone_code[], 'camera', '#f472b6'),
  ('PARTENAIRE', 'Partenaire', ARRAY['main_entrance','partners']::public.pass_zone_code[], 'people', '#38bdf8'),
  ('ORGANISATEUR', 'Organisateur', ARRAY['main_entrance','organizers','backstage','vip']::public.pass_zone_code[], 'briefcase', '#a78bfa'),
  ('BACKSTAGE', 'Backstage', ARRAY['main_entrance','backstage']::public.pass_zone_code[], 'key', '#fb923c'),
  ('SPONSOR', 'Sponsor', ARRAY['main_entrance','partners','vip']::public.pass_zone_code[], 'ribbon', '#2dd4bf'),
  ('PRESS', 'Presse', ARRAY['main_entrance','media']::public.pass_zone_code[], 'newspaper', '#e879f9'),
  ('CUSTOM', 'Accès', ARRAY['main_entrance']::public.pass_zone_code[], 'card', '#94a3b8')
ON CONFLICT (code) DO NOTHING;

-- Zones par événement
CREATE TABLE IF NOT EXISTS public.pass_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  zone_code public.pass_zone_code NOT NULL,
  label TEXT NOT NULL,
  gate_code public.scanner_gate_code,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, zone_code)
);

CREATE INDEX IF NOT EXISTS idx_pass_zones_event ON public.pass_zones (event_id);

-- Pass universel (source de vérité accès)
CREATE TABLE IF NOT EXISTS public.universal_passes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  holder_name TEXT,
  holder_phone TEXT,
  holder_email TEXT,
  pass_type public.universal_pass_type NOT NULL DEFAULT 'INVITATION',
  zone_access public.pass_zone_code[] NOT NULL DEFAULT ARRAY['main_entrance']::public.pass_zone_code[],
  status public.universal_pass_status NOT NULL DEFAULT 'ACTIVE',
  reference TEXT NOT NULL,
  qr_payload TEXT NOT NULL,
  signature TEXT NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  source_kind TEXT CHECK (source_kind IN ('invitation', 'ticket', 'manual')),
  source_id UUID,
  max_entries INTEGER NOT NULL DEFAULT 1,
  entry_count INTEGER NOT NULL DEFAULT 0,
  access_type_label TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (reference),
  UNIQUE (source_kind, source_id)
);

CREATE INDEX IF NOT EXISTS idx_universal_passes_event ON public.universal_passes (event_id);
CREATE INDEX IF NOT EXISTS idx_universal_passes_lookup ON public.universal_passes (reference, qr_payload);
CREATE INDEX IF NOT EXISTS idx_universal_passes_status ON public.universal_passes (event_id, status);

CREATE TABLE IF NOT EXISTS public.pass_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pass_id UUID NOT NULL REFERENCES public.universal_passes (id) ON DELETE CASCADE,
  permission TEXT NOT NULL,
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (pass_id, permission)
);

CREATE TABLE IF NOT EXISTS public.pass_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pass_id UUID NOT NULL REFERENCES public.universal_passes (id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  action public.pass_history_action NOT NULL,
  zone_code public.pass_zone_code,
  gate_code public.scanner_gate_code,
  scanner_id UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  device_id TEXT,
  scan_id UUID REFERENCES public.scans (id) ON DELETE SET NULL,
  denial_message TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pass_history_pass ON public.pass_history (pass_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pass_history_event ON public.pass_history (event_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.pass_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pass_id UUID NOT NULL REFERENCES public.universal_passes (id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  actor_id UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  payload JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pass_audit_pass ON public.pass_audit_logs (pass_id, created_at DESC);

ALTER TABLE public.pass_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pass_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.universal_passes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pass_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pass_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pass_audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "pass_types_read" ON public.pass_types FOR SELECT USING (TRUE);
CREATE POLICY "pass_zones_deny" ON public.pass_zones FOR ALL USING (FALSE);
CREATE POLICY "universal_passes_deny" ON public.universal_passes FOR ALL USING (FALSE);
CREATE POLICY "pass_permissions_deny" ON public.pass_permissions FOR ALL USING (FALSE);
CREATE POLICY "pass_history_deny" ON public.pass_history FOR ALL USING (FALSE);
CREATE POLICY "pass_audit_deny" ON public.pass_audit_logs FOR ALL USING (FALSE);

-- Mapping zone pass → porte scanner
CREATE OR REPLACE FUNCTION public.pass_zone_to_gate(p_zone public.pass_zone_code)
RETURNS public.scanner_gate_code
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE p_zone
    WHEN 'main_entrance' THEN 'main'::public.scanner_gate_code
    WHEN 'vip' THEN 'vip'::public.scanner_gate_code
    WHEN 'backstage' THEN 'backstage'::public.scanner_gate_code
    WHEN 'media' THEN 'press'::public.scanner_gate_code
    WHEN 'partners' THEN 'corporate'::public.scanner_gate_code
    WHEN 'private_area' THEN 'staff'::public.scanner_gate_code
    WHEN 'organizers' THEN 'staff'::public.scanner_gate_code
    ELSE 'main'::public.scanner_gate_code
  END;
$$;

CREATE OR REPLACE FUNCTION public.gate_to_pass_zone(p_gate public.scanner_gate_code)
RETURNS public.pass_zone_code
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE p_gate
    WHEN 'main' THEN 'main_entrance'::public.pass_zone_code
    WHEN 'vip' THEN 'vip'::public.pass_zone_code
    WHEN 'backstage' THEN 'backstage'::public.pass_zone_code
    WHEN 'press' THEN 'media'::public.pass_zone_code
    WHEN 'corporate' THEN 'partners'::public.pass_zone_code
    WHEN 'staff' THEN 'private_area'::public.pass_zone_code
    ELSE 'main_entrance'::public.pass_zone_code
  END;
$$;

CREATE OR REPLACE FUNCTION public.infer_universal_pass_type(
  p_source_kind TEXT,
  p_access_type_code TEXT
)
RETURNS public.universal_pass_type
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v TEXT := lower(trim(coalesce(p_access_type_code, '')));
BEGIN
  IF v LIKE '%vip%' THEN RETURN 'VIP'::public.universal_pass_type; END IF;
  IF v LIKE '%staff%' THEN RETURN 'STAFF'::public.universal_pass_type; END IF;
  IF v LIKE '%media%' OR v LIKE '%press%' OR v LIKE '%média%' THEN RETURN 'MEDIA'::public.universal_pass_type; END IF;
  IF v LIKE '%partenaire%' OR v LIKE '%partner%' OR v LIKE '%sponsor%' THEN RETURN 'PARTENAIRE'::public.universal_pass_type; END IF;
  IF v LIKE '%backstage%' THEN RETURN 'BACKSTAGE'::public.universal_pass_type; END IF;
  IF v LIKE '%organisateur%' OR v LIKE '%organizer%' THEN RETURN 'ORGANISATEUR'::public.universal_pass_type; END IF;
  IF p_source_kind = 'ticket' THEN RETURN 'BILLET'::public.universal_pass_type; END IF;
  RETURN 'INVITATION'::public.universal_pass_type;
END;
$$;

CREATE OR REPLACE FUNCTION public.build_universal_qr_payload(
  p_reference TEXT,
  p_event_id UUID,
  p_signature TEXT
)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT 'invora://pass/' || p_reference;
$$;

CREATE OR REPLACE FUNCTION public.compute_universal_pass_signature(
  p_pass_id UUID,
  p_reference TEXT,
  p_event_id UUID
)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT encode(digest(p_pass_id::TEXT || ':' || p_reference || ':' || p_event_id::TEXT, 'sha256'), 'hex');
$$;

CREATE OR REPLACE FUNCTION public.ensure_event_pass_zones(p_event_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.ensure_event_scanner_gates(p_event_id);
  INSERT INTO public.pass_zones (event_id, zone_code, label, gate_code) VALUES
    (p_event_id, 'main_entrance', 'Entrée principale', 'main'),
    (p_event_id, 'vip', 'VIP Lounge', 'vip'),
    (p_event_id, 'backstage', 'Backstage', 'backstage'),
    (p_event_id, 'media', 'Espace Média', 'press'),
    (p_event_id, 'partners', 'Partenaires', 'corporate'),
    (p_event_id, 'private_area', 'Zone privée', 'staff'),
    (p_event_id, 'organizers', 'Organisateurs', 'staff')
  ON CONFLICT (event_id, zone_code) DO NOTHING;
  RETURN 7;
END;
$$;

CREATE OR REPLACE FUNCTION public.sync_universal_pass_from_invitation(p_invitation_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv public.invitations%ROWTYPE;
  v_type public.universal_pass_type;
  v_zones public.pass_zone_code[];
  v_status public.universal_pass_status;
  v_ref TEXT;
  v_qr TEXT;
  v_id UUID;
  v_sig TEXT;
BEGIN
  SELECT * INTO v_inv FROM public.invitations WHERE id = p_invitation_id;
  IF NOT FOUND THEN RETURN NULL; END IF;

  v_type := public.infer_universal_pass_type('invitation', v_inv.access_type_code);
  SELECT default_zones INTO v_zones FROM public.pass_types WHERE code = v_type;
  v_ref := coalesce(nullif(trim(v_inv.unique_code), ''), v_inv.token);
  v_qr := public.build_universal_qr_payload(v_ref, v_inv.event_id, 'pending');

  v_status := CASE
    WHEN v_inv.status = 'scanned' THEN 'CHECKED_IN'::public.universal_pass_status
    WHEN v_inv.status IN ('cancelled') THEN 'CANCELLED'::public.universal_pass_status
    WHEN v_inv.status = 'expired' THEN 'EXPIRED'::public.universal_pass_status
    ELSE 'ACTIVE'::public.universal_pass_status
  END;

  INSERT INTO public.universal_passes (
    event_id, holder_name, holder_phone, holder_email, pass_type, zone_access,
    status, reference, qr_payload, signature, expires_at, source_kind, source_id,
    max_entries, entry_count, access_type_label
  ) VALUES (
    v_inv.event_id,
    trim(coalesce(v_inv.guest_first_name, '') || ' ' || coalesce(v_inv.guest_last_name, '')),
    v_inv.guest_phone, v_inv.guest_email, v_type, coalesce(v_zones, ARRAY['main_entrance']::public.pass_zone_code[]),
    v_status, v_ref, v_qr, 'pending', v_inv.expires_at, 'invitation', v_inv.id,
    1, CASE WHEN v_inv.scanned_at IS NOT NULL THEN 1 ELSE 0 END,
    v_inv.access_type_code
  )
  ON CONFLICT (source_kind, source_id) DO UPDATE SET
    holder_name = EXCLUDED.holder_name,
    holder_phone = EXCLUDED.holder_phone,
    holder_email = EXCLUDED.holder_email,
    pass_type = EXCLUDED.pass_type,
    zone_access = EXCLUDED.zone_access,
    status = EXCLUDED.status,
    reference = EXCLUDED.reference,
    qr_payload = EXCLUDED.qr_payload,
    expires_at = EXCLUDED.expires_at,
    entry_count = EXCLUDED.entry_count,
    access_type_label = EXCLUDED.access_type_label,
    updated_at = NOW()
  RETURNING id INTO v_id;

  v_sig := public.compute_universal_pass_signature(v_id, v_ref, v_inv.event_id);
  UPDATE public.universal_passes SET signature = v_sig, qr_payload = public.build_universal_qr_payload(v_ref, v_inv.event_id, v_sig) WHERE id = v_id;
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.sync_universal_pass_from_ticket(p_ticket_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_t public.tickets%ROWTYPE;
  v_tt public.ticket_types%ROWTYPE;
  v_type public.universal_pass_type;
  v_zones public.pass_zone_code[];
  v_status public.universal_pass_status;
  v_ref TEXT;
  v_id UUID;
  v_sig TEXT;
BEGIN
  SELECT * INTO v_t FROM public.tickets WHERE id = p_ticket_id;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT * INTO v_tt FROM public.ticket_types WHERE id = v_t.ticket_type_id;

  v_type := public.infer_universal_pass_type('ticket', v_tt.name);
  SELECT default_zones INTO v_zones FROM public.pass_types WHERE code = v_type;
  v_ref := coalesce(nullif(trim(v_t.unique_code), ''), v_t.access_token);

  v_status := CASE
    WHEN v_t.payment_status = 'refunded' THEN 'REFUNDED'::public.universal_pass_status
    WHEN v_t.payment_status IN ('failed') THEN 'CANCELLED'::public.universal_pass_status
    WHEN v_t.scanned_at IS NOT NULL THEN 'CHECKED_IN'::public.universal_pass_status
    WHEN v_t.payment_status NOT IN ('paid', 'free') THEN 'ISSUED'::public.universal_pass_status
    ELSE 'ACTIVE'::public.universal_pass_status
  END;

  INSERT INTO public.universal_passes (
    event_id, holder_name, holder_phone, holder_email, pass_type, zone_access,
    status, reference, qr_payload, signature, source_kind, source_id,
    max_entries, entry_count, access_type_label
  ) VALUES (
    v_t.event_id,
    trim(coalesce(v_t.buyer_first_name, '') || ' ' || coalesce(v_t.buyer_last_name, '')),
    v_t.buyer_phone, v_t.buyer_email, v_type, coalesce(v_zones, ARRAY['main_entrance']::public.pass_zone_code[]),
    v_status, v_ref, public.build_universal_qr_payload(v_ref, v_t.event_id, 'pending'), 'pending',
    'ticket', v_t.id, 1, CASE WHEN v_t.scanned_at IS NOT NULL THEN 1 ELSE 0 END, v_tt.name
  )
  ON CONFLICT (source_kind, source_id) DO UPDATE SET
    holder_name = EXCLUDED.holder_name,
    pass_type = EXCLUDED.pass_type,
    zone_access = EXCLUDED.zone_access,
    status = EXCLUDED.status,
    reference = EXCLUDED.reference,
    entry_count = EXCLUDED.entry_count,
    access_type_label = EXCLUDED.access_type_label,
    updated_at = NOW()
  RETURNING id INTO v_id;

  v_sig := public.compute_universal_pass_signature(v_id, v_ref, v_t.event_id);
  UPDATE public.universal_passes SET signature = v_sig, qr_payload = public.build_universal_qr_payload(v_ref, v_t.event_id, v_sig) WHERE id = v_id;
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.resolve_universal_pass(
  p_event_id UUID,
  p_reference TEXT
)
RETURNS public.universal_passes
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_ref TEXT := trim(p_reference);
  v_pass public.universal_passes%ROWTYPE;
  v_legacy RECORD;
BEGIN
  SELECT * INTO v_pass FROM public.universal_passes
  WHERE event_id = p_event_id
    AND (reference = v_ref OR qr_payload = v_ref OR qr_payload LIKE '%' || v_ref)
  LIMIT 1;
  IF FOUND THEN RETURN v_pass; END IF;

  -- Sync depuis legacy
  SELECT * INTO v_legacy FROM public.resolve_scan_pass(p_event_id, v_ref) LIMIT 1;
  IF NOT FOUND THEN RETURN NULL; END IF;

  IF v_legacy.pass_kind = 'invitation' THEN
    PERFORM public.sync_universal_pass_from_invitation(v_legacy.access_id);
  ELSE
    PERFORM public.sync_universal_pass_from_ticket(v_legacy.access_id);
  END IF;

  SELECT * INTO v_pass FROM public.universal_passes
  WHERE event_id = p_event_id AND source_id = v_legacy.access_id
  LIMIT 1;
  RETURN v_pass;
END;
$$;

CREATE OR REPLACE FUNCTION public.validate_pass(
  p_event_id UUID,
  p_pass_reference TEXT,
  p_gate_code public.scanner_gate_code DEFAULT 'main',
  p_device_id TEXT DEFAULT NULL,
  p_scanner_id UUID DEFAULT auth.uid(),
  p_session_token TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pass public.universal_passes%ROWTYPE;
  v_has_pass BOOLEAN := FALSE;
  v_event public.events%ROWTYPE;
  v_zone public.pass_zone_code;
  v_gate_label TEXT;
  v_result public.scan_result;
  v_denial public.scanner_denial_reason;
  v_display public.scanner_display_status;
  v_status TEXT;
  v_denial_msg TEXT;
  v_scan_id UUID;
  v_audit_id UUID;
  v_type_label TEXT;
  v_zones_json JSONB := '[]'::JSONB;
  v_allowed BOOLEAN;
  v_scanner_profile UUID;
BEGIN
  v_scanner_profile := p_scanner_id;

  -- Session temporaire sans auth
  IF v_scanner_profile IS NULL AND p_session_token IS NOT NULL AND p_device_id IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.scanner_temporary_sessions
      WHERE session_token = p_session_token AND device_id = p_device_id
        AND event_id = p_event_id AND is_active = TRUE AND expires_at > NOW()
    ) THEN
      RAISE EXCEPTION 'scanner_session_invalid';
    END IF;
    SELECT organizer_id INTO v_scanner_profile FROM public.events WHERE id = p_event_id;
  END IF;

  IF v_scanner_profile IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;

  IF p_session_token IS NULL AND NOT public.has_event_role(p_event_id, ARRAY['scanner', 'staff', 'organizer', 'owner']) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Event not found'; END IF;

  PERFORM public.ensure_event_pass_zones(p_event_id);

  SELECT * INTO v_pass FROM public.resolve_universal_pass(p_event_id, p_pass_reference);
  v_has_pass := FOUND AND v_pass.id IS NOT NULL;

  IF NOT v_has_pass THEN
    v_result := 'invalid'; v_denial := 'invalid_qr'; v_display := 'UNKNOWN'; v_status := 'denied';
    v_denial_msg := 'Accès introuvable';
  ELSE
    v_zone := public.gate_to_pass_zone(p_gate_code);
    v_allowed := v_zone = ANY(v_pass.zone_access);

    SELECT label INTO v_type_label FROM public.pass_types WHERE code = v_pass.pass_type;

    IF v_event.ends_at IS NOT NULL AND v_event.ends_at < NOW() THEN
      v_result := 'expired'; v_denial := 'event_ended'; v_display := 'EXPIRED'; v_status := 'denied';
      v_denial_msg := 'Événement terminé';
    ELSIF v_pass.status IN ('CANCELLED', 'BLOCKED') THEN
      v_result := 'invalid'; v_denial := 'cancelled'; v_display := 'CANCELLED'; v_status := 'denied';
      v_denial_msg := 'Accès annulé';
    ELSIF v_pass.status = 'REFUNDED' THEN
      v_result := 'invalid'; v_denial := 'cancelled'; v_display := 'REFUNDED'; v_status := 'denied';
      v_denial_msg := 'Accès remboursé';
    ELSIF v_pass.status = 'EXPIRED' OR (v_pass.expires_at IS NOT NULL AND v_pass.expires_at < NOW()) THEN
      v_result := 'expired'; v_denial := 'expired'; v_display := 'EXPIRED'; v_status := 'denied';
      v_denial_msg := 'Pass expiré';
    ELSIF NOT v_allowed THEN
      v_result := 'invalid'; v_denial := 'invalid_qr'; v_display := 'BLOCKED'; v_status := 'denied';
      v_denial_msg := 'Zone non autorisée pour ce pass';
    ELSIF v_pass.max_entries > 0 AND v_pass.entry_count >= v_pass.max_entries THEN
      v_result := 'duplicate'; v_denial := 'already_used'; v_display := 'USED'; v_status := 'denied';
      v_denial_msg := 'Accès déjà utilisé';
    ELSE
      v_result := 'valid'; v_denial := NULL; v_display := 'VALID'; v_status := 'validated';
      v_denial_msg := NULL;

      UPDATE public.universal_passes
      SET status = 'CHECKED_IN', entry_count = entry_count + 1, updated_at = NOW()
      WHERE id = v_pass.id;

      IF v_pass.source_kind = 'invitation' THEN
        UPDATE public.invitations SET status = 'scanned', scanned_at = NOW() WHERE id = v_pass.source_id;
      ELSIF v_pass.source_kind = 'ticket' THEN
        UPDATE public.tickets SET scanned_at = NOW(), status = 'used' WHERE id = v_pass.source_id;
      END IF;
    END IF;
  END IF;

  SELECT label INTO v_gate_label FROM public.scanner_gates WHERE event_id = p_event_id AND code = p_gate_code;

  IF v_has_pass THEN
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'code', z.zone_code,
      'label', z.label,
      'gateCode', z.gate_code
    ) ORDER BY z.zone_code), '[]'::JSONB)
    INTO v_zones_json
    FROM public.pass_zones z
    WHERE z.event_id = p_event_id AND z.zone_code = ANY(v_pass.zone_access);
  END IF;

  INSERT INTO public.scans (
    event_id, scanner_id, pass_reference, result, access_id, pass_kind,
    gate_code, denial_reason, device_id, guest_first_name, guest_last_name,
    access_type_label, metadata
  ) VALUES (
    p_event_id, v_scanner_profile, trim(p_pass_reference), v_result,
    CASE WHEN v_has_pass THEN v_pass.id ELSE NULL END, 'universal', p_gate_code, v_denial, p_device_id,
    CASE WHEN v_has_pass THEN split_part(coalesce(v_pass.holder_name, ''), ' ', 1) ELSE NULL END,
    CASE WHEN v_has_pass THEN nullif(trim(substring(coalesce(v_pass.holder_name, '') from position(' ' in coalesce(v_pass.holder_name, ' ') || ' ') + 1)), '') ELSE NULL END,
    CASE WHEN v_has_pass THEN coalesce(v_type_label, v_pass.pass_type::TEXT) ELSE NULL END,
    jsonb_build_object('universal_pass', true, 'display_status', v_display, 'denial_message', v_denial_msg, 'pass_type', CASE WHEN v_has_pass THEN v_pass.pass_type ELSE NULL END)
  )
  RETURNING id INTO v_scan_id;

  IF v_has_pass THEN
    INSERT INTO public.pass_history (
      pass_id, event_id, action, zone_code, gate_code, scanner_id, device_id, scan_id, denial_message
    ) VALUES (
      v_pass.id, p_event_id,
      CASE WHEN v_status = 'validated' THEN 'checked_in'::public.pass_history_action ELSE 'denied'::public.pass_history_action END,
      v_zone, p_gate_code, v_scanner_profile, p_device_id, v_scan_id, v_denial_msg
    );

    INSERT INTO public.pass_audit_logs (pass_id, event_id, action, actor_id, payload)
    VALUES (v_pass.id, p_event_id, 'validate', v_scanner_profile, jsonb_build_object('result', v_result, 'gate', p_gate_code));
  END IF;

  INSERT INTO public.scanner_audit_log (
    event_id, access_id, scanner_id, scan_id, pass_reference,
    validation_status, denial_reason, gate_code, device_id, metadata
  ) VALUES (
    p_event_id, CASE WHEN v_has_pass THEN v_pass.id ELSE NULL END, v_scanner_profile, v_scan_id, trim(p_pass_reference),
    v_status, v_denial, p_gate_code, p_device_id,
    jsonb_build_object('display_status', v_display, 'universal', true, 'denial_message', v_denial_msg)
  )
  RETURNING id INTO v_audit_id;

  RETURN jsonb_build_object(
    'scanId', v_scan_id,
    'auditId', v_audit_id,
    'result', v_result,
    'status', v_status,
    'displayStatus', v_display,
    'denialReason', v_denial,
    'denialMessage', v_denial_msg,
    'holderName', CASE WHEN v_has_pass THEN coalesce(v_pass.holder_name, '') ELSE '' END,
    'firstName', CASE WHEN v_has_pass THEN split_part(coalesce(v_pass.holder_name, ''), ' ', 1) ELSE '' END,
    'lastName', CASE WHEN v_has_pass THEN coalesce(nullif(trim(substring(coalesce(v_pass.holder_name, '') from position(' ' in coalesce(v_pass.holder_name, ' ') || ' ') + 1)), ''), '') ELSE '' END,
    'passType', CASE WHEN v_has_pass THEN v_pass.pass_type ELSE NULL END,
    'passTypeLabel', CASE WHEN v_has_pass THEN coalesce(v_type_label, v_pass.pass_type::TEXT) ELSE NULL END,
    'accessTypeLabel', CASE WHEN v_has_pass THEN coalesce(v_type_label, v_pass.access_type_label, v_pass.pass_type::TEXT) ELSE '—' END,
    'zoneAccess', v_zones_json,
    'eventTitle', v_event.title,
    'gateCode', p_gate_code,
    'gateLabel', coalesce(v_gate_label, p_gate_code::TEXT),
    'passKind', 'universal',
    'reference', CASE WHEN v_has_pass THEN v_pass.reference ELSE NULL END
  );
END;
$$;

-- issue / cancel / revoke / upgrade / transfer / history
CREATE OR REPLACE FUNCTION public.issue_pass(
  p_event_id UUID,
  p_pass_type public.universal_pass_type DEFAULT 'INVITATION',
  p_holder_name TEXT DEFAULT NULL,
  p_holder_phone TEXT DEFAULT NULL,
  p_holder_email TEXT DEFAULT NULL,
  p_zone_access public.pass_zone_code[] DEFAULT NULL,
  p_max_entries INTEGER DEFAULT 1,
  p_expires_at TIMESTAMPTZ DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_ref TEXT;
  v_id UUID;
  v_sig TEXT;
  v_zones public.pass_zone_code[];
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  IF NOT public.has_event_role(p_event_id, ARRAY['owner', 'organizer']) THEN RAISE EXCEPTION 'Forbidden'; END IF;

  v_ref := 'PASS-' || upper(substring(encode(gen_random_bytes(4), 'hex') from 1 for 8));
  SELECT coalesce(p_zone_access, default_zones) INTO v_zones FROM public.pass_types WHERE code = p_pass_type;

  INSERT INTO public.universal_passes (
    event_id, holder_name, holder_phone, holder_email, pass_type, zone_access,
    status, reference, qr_payload, signature, expires_at, source_kind, max_entries, access_type_label
  ) VALUES (
    p_event_id, p_holder_name, p_holder_phone, p_holder_email, p_pass_type,
    coalesce(v_zones, ARRAY['main_entrance']::public.pass_zone_code[]),
    'ACTIVE', v_ref, 'pending', 'pending', p_expires_at, 'manual', coalesce(p_max_entries, 1),
    (SELECT label FROM public.pass_types WHERE code = p_pass_type)
  )
  RETURNING id INTO v_id;

  v_sig := public.compute_universal_pass_signature(v_id, v_ref, p_event_id);
  UPDATE public.universal_passes SET signature = v_sig, qr_payload = public.build_universal_qr_payload(v_ref, p_event_id, v_sig) WHERE id = v_id;

  INSERT INTO public.pass_history (pass_id, event_id, action) VALUES (v_id, p_event_id, 'issued');
  INSERT INTO public.pass_audit_logs (pass_id, event_id, action, actor_id) VALUES (v_id, p_event_id, 'issue', auth.uid());

  RETURN (SELECT row_to_json(u)::JSONB FROM public.universal_passes u WHERE u.id = v_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.cancel_pass(p_pass_id UUID, p_reason TEXT DEFAULT NULL)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  UPDATE public.universal_passes SET status = 'CANCELLED', updated_at = NOW() WHERE id = p_pass_id;
  INSERT INTO public.pass_audit_logs (pass_id, event_id, action, actor_id, payload)
  SELECT p_pass_id, event_id, 'cancel', auth.uid(), jsonb_build_object('reason', p_reason) FROM public.universal_passes WHERE id = p_pass_id;
  RETURN FOUND;
END;
$$;

CREATE OR REPLACE FUNCTION public.revoke_pass(p_pass_id UUID)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  UPDATE public.universal_passes SET status = 'BLOCKED', updated_at = NOW() WHERE id = p_pass_id;
  INSERT INTO public.pass_audit_logs (pass_id, event_id, action, actor_id)
  SELECT p_pass_id, event_id, 'revoke', auth.uid() FROM public.universal_passes WHERE id = p_pass_id;
  RETURN FOUND;
END;
$$;

CREATE OR REPLACE FUNCTION public.upgrade_pass(p_pass_id UUID, p_new_type public.universal_pass_type)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_zones public.pass_zone_code[];
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  SELECT default_zones INTO v_zones FROM public.pass_types WHERE code = p_new_type;
  UPDATE public.universal_passes SET pass_type = p_new_type, zone_access = coalesce(v_zones, zone_access), updated_at = NOW() WHERE id = p_pass_id;
  INSERT INTO public.pass_audit_logs (pass_id, event_id, action, actor_id, payload)
  SELECT p_pass_id, event_id, 'upgrade', auth.uid(), jsonb_build_object('newType', p_new_type) FROM public.universal_passes WHERE id = p_pass_id;
  RETURN (SELECT row_to_json(u)::JSONB FROM public.universal_passes u WHERE u.id = p_pass_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.transfer_pass(
  p_pass_id UUID,
  p_holder_name TEXT,
  p_holder_email TEXT DEFAULT NULL,
  p_holder_phone TEXT DEFAULT NULL
)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  UPDATE public.universal_passes SET
    holder_name = p_holder_name, holder_email = p_holder_email, holder_phone = p_holder_phone, updated_at = NOW()
  WHERE id = p_pass_id;
  INSERT INTO public.pass_audit_logs (pass_id, event_id, action, actor_id)
  SELECT p_pass_id, event_id, 'transfer', auth.uid() FROM public.universal_passes WHERE id = p_pass_id;
  RETURN (SELECT row_to_json(u)::JSONB FROM public.universal_passes u WHERE u.id = p_pass_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.get_pass_history(p_pass_id UUID, p_limit INTEGER DEFAULT 50)
RETURNS JSONB LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(row_to_json(h) ORDER BY h.at DESC), '[]'::JSONB)
  FROM (
    SELECT ph.id, ph.action, ph.zone_code AS "zoneCode", ph.gate_code AS "gateCode",
      ph.denial_message AS "denialMessage", ph.device_id AS "deviceId", ph.created_at AS at
    FROM public.pass_history ph
    WHERE ph.pass_id = p_pass_id
    ORDER BY ph.created_at DESC
    LIMIT greatest(p_limit, 1)
  ) h;
$$;

-- Compat : validate_access_scan délègue au moteur universel
CREATE OR REPLACE FUNCTION public.validate_access_scan(
  p_event_id UUID,
  p_pass_reference TEXT,
  p_gate_code public.scanner_gate_code DEFAULT 'main',
  p_device_id TEXT DEFAULT NULL,
  p_ip_address INET DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN public.validate_pass(p_event_id, p_pass_reference, p_gate_code, p_device_id, auth.uid(), NULL);
END;
$$;

CREATE OR REPLACE FUNCTION public.validate_access_scan_anon(
  p_session_token TEXT,
  p_device_id TEXT,
  p_pass_reference TEXT,
  p_gate_code public.scanner_gate_code DEFAULT 'main'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_sess public.scanner_temporary_sessions%ROWTYPE;
BEGIN
  SELECT * INTO v_sess FROM public.scanner_temporary_sessions
  WHERE session_token = p_session_token AND device_id = p_device_id
    AND is_active = TRUE AND expires_at > NOW()
  LIMIT 1;
  IF NOT FOUND THEN RAISE EXCEPTION 'scanner_session_invalid'; END IF;

  RETURN public.validate_pass(
    v_sess.event_id, p_pass_reference,
    coalesce(p_gate_code, v_sess.gate_code),
    p_device_id, NULL, p_session_token
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.validate_pass(UUID, TEXT, public.scanner_gate_code, TEXT, UUID, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.issue_pass(UUID, public.universal_pass_type, TEXT, TEXT, TEXT, public.pass_zone_code[], INTEGER, TIMESTAMPTZ) TO authenticated;
GRANT EXECUTE ON FUNCTION public.cancel_pass(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.revoke_pass(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.upgrade_pass(UUID, public.universal_pass_type) TO authenticated;
GRANT EXECUTE ON FUNCTION public.transfer_pass(UUID, TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_pass_history(UUID, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.resolve_universal_pass(UUID, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.gate_to_pass_zone(public.scanner_gate_code) TO anon, authenticated;
