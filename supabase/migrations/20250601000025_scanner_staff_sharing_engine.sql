-- PHASE 28 — Scanner Access Sharing & Event Staff Engine

CREATE TYPE public.event_staff_role AS ENUM (
  'accueil',
  'scanner',
  'securite',
  'vip',
  'backstage',
  'partenaire',
  'media',
  'coordinateur'
);

CREATE TYPE public.scanner_access_level AS ENUM (
  'standard',
  'vip',
  'staff',
  'backstage',
  'all_zones'
);

-- Équipe événement
CREATE TABLE IF NOT EXISTS public.event_staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  staff_role public.event_staff_role NOT NULL DEFAULT 'scanner',
  display_name TEXT,
  email TEXT,
  phone TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_event_staff_event_user
  ON public.event_staff (event_id, user_id) WHERE user_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_event_staff_event ON public.event_staff (event_id) WHERE is_active = TRUE;

-- Permissions granulaires staff
CREATE TABLE IF NOT EXISTS public.staff_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  staff_id UUID REFERENCES public.event_staff (id) ON DELETE CASCADE,
  permission TEXT NOT NULL,
  granted_by UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, staff_id, permission)
);

CREATE INDEX IF NOT EXISTS idx_staff_permissions_event ON public.staff_permissions (event_id);

-- Zones / portes autorisées par niveau scanner
CREATE TABLE IF NOT EXISTS public.scanner_zone_access (
  scan_level public.scanner_access_level PRIMARY KEY,
  allowed_gates public.scanner_gate_code[] NOT NULL,
  label TEXT NOT NULL
);

INSERT INTO public.scanner_zone_access (scan_level, allowed_gates, label) VALUES
  ('standard', ARRAY['main']::public.scanner_gate_code[], 'Scanner Standard'),
  ('vip', ARRAY['main', 'vip']::public.scanner_gate_code[], 'Scanner VIP'),
  ('staff', ARRAY['main', 'staff']::public.scanner_gate_code[], 'Scanner Staff'),
  ('backstage', ARRAY['main', 'backstage']::public.scanner_gate_code[], 'Scanner Backstage'),
  ('all_zones', ARRAY['main', 'vip', 'backstage', 'press', 'staff', 'corporate']::public.scanner_gate_code[], 'Toutes zones')
ON CONFLICT (scan_level) DO UPDATE SET
  allowed_gates = EXCLUDED.allowed_gates,
  label = EXCLUDED.label;

-- Enrichissement codes partage scanner
ALTER TABLE public.event_scanner_codes
  ADD COLUMN IF NOT EXISTS scan_level public.scanner_access_level NOT NULL DEFAULT 'standard',
  ADD COLUMN IF NOT EXISTS signature TEXT,
  ADD COLUMN IF NOT EXISTS share_link TEXT,
  ADD COLUMN IF NOT EXISTS revoked_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS allowed_gates public.scanner_gate_code[];

ALTER TABLE public.scanner_temporary_sessions
  ADD COLUMN IF NOT EXISTS scan_level public.scanner_access_level DEFAULT 'standard',
  ADD COLUMN IF NOT EXISTS allowed_gates public.scanner_gate_code[],
  ADD COLUMN IF NOT EXISTS device_label TEXT,
  ADD COLUMN IF NOT EXISTS app_version TEXT,
  ADD COLUMN IF NOT EXISTS last_scan_at TIMESTAMPTZ;

-- Vue alias scanner_devices (spec)
CREATE OR REPLACE VIEW public.scanner_devices AS
SELECT
  id,
  device_id,
  label,
  scanner_user_id,
  last_seen_at,
  metadata
FROM public.scan_devices;

-- Journal activation codes
CREATE TABLE IF NOT EXISTS public.scanner_share_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  code_id UUID REFERENCES public.event_scanner_codes (id) ON DELETE SET NULL,
  action TEXT NOT NULL CHECK (action IN ('created', 'activated', 'revoked', 'expired')),
  actor_id UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  device_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scanner_share_logs_event ON public.scanner_share_logs (event_id, created_at DESC);

ALTER TABLE public.event_staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scanner_zone_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scanner_share_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "event_staff_deny" ON public.event_staff FOR ALL USING (FALSE);
CREATE POLICY "staff_permissions_deny" ON public.staff_permissions FOR ALL USING (FALSE);
CREATE POLICY "scanner_zone_access_read" ON public.scanner_zone_access FOR SELECT USING (TRUE);
CREATE POLICY "scanner_share_logs_deny" ON public.scanner_share_logs FOR ALL USING (FALSE);

CREATE OR REPLACE FUNCTION public.compute_scanner_code_signature(
  p_code TEXT,
  p_event_id UUID,
  p_expires_at TIMESTAMPTZ
)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT encode(
    digest(p_code || ':' || p_event_id::TEXT || ':' || coalesce(p_expires_at::TEXT, 'open'), 'sha256'),
    'hex'
  );
$$;

CREATE OR REPLACE FUNCTION public.gates_for_scan_level(p_level public.scanner_access_level)
RETURNS public.scanner_gate_code[]
LANGUAGE sql
STABLE
AS $$
  SELECT allowed_gates FROM public.scanner_zone_access WHERE scan_level = p_level;
$$;

CREATE OR REPLACE FUNCTION public.assert_event_scanner_manage(p_event_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.events e
    WHERE e.id = p_event_id
      AND (e.organizer_id = auth.uid() OR public.has_event_role(e.id, ARRAY['owner', 'organizer']))
  ) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.create_event_scanner_share(
  p_event_id UUID,
  p_scan_level public.scanner_access_level DEFAULT 'standard',
  p_gate_code public.scanner_gate_code DEFAULT 'main',
  p_expires_hours INTEGER DEFAULT 24,
  p_max_sessions INTEGER DEFAULT 50,
  p_label TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code TEXT;
  v_expires TIMESTAMPTZ;
  v_gates public.scanner_gate_code[];
  v_id UUID;
  v_sig TEXT;
  v_link TEXT;
BEGIN
  PERFORM public.assert_event_scanner_manage(p_event_id);
  PERFORM public.ensure_event_scanner_gates(p_event_id);

  v_code := 'INV-SCAN-' || upper(substring(encode(gen_random_bytes(4), 'hex') from 1 for 6));
  v_expires := NOW() + make_interval(hours => greatest(p_expires_hours, 1));
  v_gates := public.gates_for_scan_level(p_scan_level);

  INSERT INTO public.event_scanner_codes (
    event_id, code, label, gate_code, scan_level, allowed_gates,
    expires_at, max_sessions, created_by
  ) VALUES (
    p_event_id,
    v_code,
    coalesce(p_label, (SELECT label FROM public.scanner_zone_access WHERE scan_level = p_scan_level)),
    p_gate_code,
    p_scan_level,
    v_gates,
    v_expires,
    greatest(p_max_sessions, 1),
    auth.uid()
  )
  RETURNING id INTO v_id;

  v_sig := public.compute_scanner_code_signature(v_code, p_event_id, v_expires);
  v_link := 'invora://public/scanner?code=' || v_code;

  UPDATE public.event_scanner_codes
  SET signature = v_sig, share_link = v_link
  WHERE id = v_id;

  INSERT INTO public.scanner_share_logs (event_id, code_id, action, actor_id, metadata)
  VALUES (p_event_id, v_id, 'created', auth.uid(), jsonb_build_object('scanLevel', p_scan_level));

  RETURN jsonb_build_object(
    'id', v_id,
    'code', v_code,
    'signature', v_sig,
    'shareLink', v_link,
    'scanLevel', p_scan_level,
    'gateCode', p_gate_code,
    'allowedGates', to_jsonb(v_gates),
    'expiresAt', v_expires,
    'maxSessions', p_max_sessions,
    'label', coalesce(p_label, (SELECT label FROM public.scanner_zone_access WHERE scan_level = p_scan_level))
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.list_event_scanner_shares(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_event_scanner_manage(p_event_id);

  RETURN (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'id', c.id,
      'code', c.code,
      'label', c.label,
      'scanLevel', c.scan_level,
      'gateCode', c.gate_code,
      'allowedGates', to_jsonb(c.allowed_gates),
      'expiresAt', c.expires_at,
      'maxSessions', c.max_sessions,
      'sessionCount', c.session_count,
      'isActive', c.is_active AND c.revoked_at IS NULL AND (c.expires_at IS NULL OR c.expires_at > NOW()),
      'signature', c.signature,
      'shareLink', c.share_link,
      'revokedAt', c.revoked_at,
      'createdAt', c.created_at
    ) ORDER BY c.created_at DESC), '[]'::JSONB)
    FROM public.event_scanner_codes c
    WHERE c.event_id = p_event_id
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.revoke_event_scanner_share(p_code_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code public.event_scanner_codes%ROWTYPE;
BEGIN
  SELECT * INTO v_code FROM public.event_scanner_codes WHERE id = p_code_id;
  IF NOT FOUND THEN RETURN FALSE; END IF;

  PERFORM public.assert_event_scanner_manage(v_code.event_id);

  UPDATE public.event_scanner_codes
  SET is_active = FALSE, revoked_at = NOW()
  WHERE id = p_code_id;

  UPDATE public.scanner_temporary_sessions
  SET is_active = FALSE, ended_at = NOW()
  WHERE activation_code_id = p_code_id AND is_active = TRUE;

  INSERT INTO public.scanner_share_logs (event_id, code_id, action, actor_id)
  VALUES (v_code.event_id, p_code_id, 'revoked', auth.uid());

  RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION public.list_event_scanner_devices(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_event_scanner_manage(p_event_id);

  RETURN jsonb_build_object(
    'devices', coalesce((
      SELECT jsonb_agg(row_to_json(d) ORDER BY d.last_activity DESC)
      FROM (
        SELECT
          sts.id AS session_id,
          'temporary'::TEXT AS session_kind,
          sts.device_id,
          coalesce(sts.device_label, 'Appareil terrain') AS device_label,
          sts.gate_code,
          sts.scan_level,
          sts.is_active,
          sts.expires_at,
          sts.last_scan_at,
          sts.created_at AS started_at,
          sts.app_version,
          c.code AS activation_code
        FROM public.scanner_temporary_sessions sts
        LEFT JOIN public.event_scanner_codes c ON c.id = sts.activation_code_id
        WHERE sts.event_id = p_event_id
        UNION ALL
        SELECT
          ss.id,
          'authenticated'::TEXT,
          ss.device_id,
          coalesce(p.full_name, 'Agent connecté'),
          ss.gate_code,
          'standard'::public.scanner_access_level,
          ss.is_active,
          NULL::TIMESTAMPTZ,
          NULL::TIMESTAMPTZ,
          ss.started_at,
          NULL::TEXT,
          NULL::TEXT
        FROM public.scan_sessions ss
        LEFT JOIN public.profiles p ON p.id = ss.scanner_user_id
        WHERE ss.event_id = p_event_id
      ) d
    ), '[]'::JSONB)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.revoke_scanner_device_session(
  p_session_id UUID,
  p_session_kind TEXT DEFAULT 'temporary'
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event_id UUID;
BEGIN
  IF p_session_kind = 'temporary' THEN
    SELECT event_id INTO v_event_id FROM public.scanner_temporary_sessions WHERE id = p_session_id;
    IF NOT FOUND THEN RETURN FALSE; END IF;
    PERFORM public.assert_event_scanner_manage(v_event_id);
    UPDATE public.scanner_temporary_sessions
    SET is_active = FALSE, ended_at = NOW()
    WHERE id = p_session_id;
    RETURN TRUE;
  END IF;

  SELECT event_id INTO v_event_id FROM public.scan_sessions WHERE id = p_session_id;
  IF NOT FOUND THEN RETURN FALSE; END IF;
  PERFORM public.assert_event_scanner_manage(v_event_id);
  UPDATE public.scan_sessions SET is_active = FALSE, ended_at = NOW() WHERE id = p_session_id;
  RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_event_scanner_staff_dashboard(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_live JSONB;
  v_active_scanners INTEGER;
  v_active_codes INTEGER;
BEGIN
  PERFORM public.assert_event_scanner_manage(p_event_id);

  SELECT public.get_scanner_live_stats(p_event_id) INTO v_live;

  SELECT COUNT(*) INTO v_active_scanners FROM (
    SELECT id FROM public.scanner_temporary_sessions
    WHERE event_id = p_event_id AND is_active = TRUE AND expires_at > NOW()
    UNION
    SELECT id FROM public.scan_sessions
    WHERE event_id = p_event_id AND is_active = TRUE
  ) x;

  SELECT COUNT(*) INTO v_active_codes
  FROM public.event_scanner_codes
  WHERE event_id = p_event_id AND is_active = TRUE AND revoked_at IS NULL
    AND (expires_at IS NULL OR expires_at > NOW());

  RETURN jsonb_build_object(
    'activeScanners', v_active_scanners,
    'activeShareCodes', v_active_codes,
    'live', v_live,
    'byGate', (
      SELECT coalesce(jsonb_object_agg(gate_code, cnt), '{}'::JSONB)
      FROM (
        SELECT gate_code, COUNT(*) AS cnt
        FROM public.scans
        WHERE event_id = p_event_id
          AND scanned_at > NOW() - INTERVAL '24 hours'
          AND result = 'valid'
        GROUP BY gate_code
      ) g
    )
  );
END;
$$;

-- Staff équipe (CRUD minimal)
CREATE OR REPLACE FUNCTION public.upsert_event_staff(
  p_event_id UUID,
  p_staff_role public.event_staff_role,
  p_display_name TEXT DEFAULT NULL,
  p_user_id UUID DEFAULT NULL,
  p_email TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  PERFORM public.assert_event_scanner_manage(p_event_id);

  IF p_user_id IS NOT NULL THEN
    INSERT INTO public.event_staff (event_id, user_id, staff_role, display_name, email, created_by)
    VALUES (p_event_id, p_user_id, p_staff_role, p_display_name, p_email, auth.uid())
    ON CONFLICT (event_id, user_id) DO UPDATE SET
      staff_role = EXCLUDED.staff_role,
      display_name = COALESCE(EXCLUDED.display_name, event_staff.display_name),
      email = COALESCE(EXCLUDED.email, event_staff.email),
      is_active = TRUE
    RETURNING id INTO v_id;
  ELSE
    INSERT INTO public.event_staff (event_id, staff_role, display_name, email, created_by)
    VALUES (p_event_id, p_staff_role, p_display_name, p_email, auth.uid())
    RETURNING id INTO v_id;
  END IF;

  INSERT INTO public.staff_permissions (event_id, staff_id, permission, granted_by)
  VALUES (p_event_id, v_id, 'scanner.use', auth.uid())
  ON CONFLICT (event_id, staff_id, permission) DO NOTHING;

  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.list_event_staff(p_event_id UUID)
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'id', s.id,
    'staffRole', s.staff_role,
    'displayName', s.display_name,
    'email', s.email,
    'userId', s.user_id,
    'isActive', s.is_active,
    'permissions', (
      SELECT coalesce(jsonb_agg(sp.permission), '[]'::JSONB)
      FROM public.staff_permissions sp WHERE sp.staff_id = s.id
    )
  ) ORDER BY s.created_at), '[]'::JSONB)
  FROM public.event_staff s
  WHERE s.event_id = p_event_id AND s.is_active = TRUE;
$$;

-- Activation session terrain enrichie
CREATE OR REPLACE FUNCTION public.activate_scanner_temp_session(
  p_code TEXT,
  p_device_id TEXT,
  p_device_fingerprint TEXT DEFAULT NULL,
  p_device_label TEXT DEFAULT NULL,
  p_app_version TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code public.event_scanner_codes%ROWTYPE;
  v_event public.events%ROWTYPE;
  v_token TEXT;
  v_expires TIMESTAMPTZ;
  v_session_id UUID;
  v_gates public.scanner_gate_code[];
  v_gate_label TEXT;
BEGIN
  IF p_code IS NULL OR trim(p_code) = '' OR p_device_id IS NULL THEN
    RAISE EXCEPTION 'invalid_params';
  END IF;

  SELECT * INTO v_code FROM public.event_scanner_codes
  WHERE upper(trim(code)) = upper(trim(p_code))
    AND is_active = TRUE
    AND revoked_at IS NULL
  LIMIT 1;

  IF NOT FOUND THEN RAISE EXCEPTION 'scanner_code_invalid'; END IF;

  IF v_code.expires_at IS NOT NULL AND v_code.expires_at < NOW() THEN
    RAISE EXCEPTION 'scanner_code_expired';
  END IF;

  IF v_code.session_count >= v_code.max_sessions THEN
    RAISE EXCEPTION 'scanner_code_exhausted';
  END IF;

  IF v_code.signature IS NOT NULL AND v_code.signature <>
    public.compute_scanner_code_signature(v_code.code, v_code.event_id, v_code.expires_at) THEN
    RAISE EXCEPTION 'scanner_code_tampered';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = v_code.event_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'event_not_found'; END IF;

  v_gates := coalesce(v_code.allowed_gates, public.gates_for_scan_level(v_code.scan_level));

  UPDATE public.scanner_temporary_sessions
  SET is_active = FALSE, ended_at = NOW()
  WHERE device_id = p_device_id AND is_active = TRUE;

  v_token := encode(gen_random_bytes(24), 'hex');
  v_expires := coalesce(v_code.expires_at, NOW() + INTERVAL '12 hours');

  INSERT INTO public.scanner_temporary_sessions (
    session_token, event_id, activation_code_id, device_id, device_fingerprint,
    gate_code, scan_level, allowed_gates, device_label, app_version, expires_at
  ) VALUES (
    v_token, v_code.event_id, v_code.id, p_device_id, p_device_fingerprint,
    v_code.gate_code, v_code.scan_level, v_gates, p_device_label, p_app_version, v_expires
  )
  RETURNING id INTO v_session_id;

  UPDATE public.event_scanner_codes SET session_count = session_count + 1 WHERE id = v_code.id;

  INSERT INTO public.scan_devices (device_id, label, last_seen_at, metadata)
  VALUES (
    p_device_id,
    coalesce(p_device_label, 'Scanner terrain'),
    NOW(),
    jsonb_build_object('eventId', v_event.id, 'scanLevel', v_code.scan_level)
  )
  ON CONFLICT (device_id) DO UPDATE SET
    label = coalesce(EXCLUDED.label, scan_devices.label),
    last_seen_at = NOW(),
    metadata = scan_devices.metadata || EXCLUDED.metadata;

  INSERT INTO public.scanner_share_logs (event_id, code_id, action, device_id, metadata)
  VALUES (v_event.id, v_code.id, 'activated', p_device_id, jsonb_build_object('sessionId', v_session_id));

  SELECT label INTO v_gate_label FROM public.scanner_gates
  WHERE event_id = v_code.event_id AND code = v_code.gate_code;

  RETURN jsonb_build_object(
    'sessionId', v_session_id,
    'sessionToken', v_token,
    'eventId', v_event.id,
    'eventTitle', v_event.title,
    'gateCode', v_code.gate_code,
    'gateLabel', coalesce(v_gate_label, v_code.gate_code::TEXT),
    'scanLevel', v_code.scan_level,
    'allowedGates', to_jsonb(v_gates),
    'expiresAt', v_expires,
    'shareCode', v_code.code
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.get_scanner_temp_session_context(
  p_session_token TEXT,
  p_device_id TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sess public.scanner_temporary_sessions%ROWTYPE;
  v_event public.events%ROWTYPE;
  v_stats JSONB;
  v_gate_label TEXT;
BEGIN
  SELECT * INTO v_sess FROM public.scanner_temporary_sessions
  WHERE session_token = p_session_token AND device_id = p_device_id
    AND is_active = TRUE AND expires_at > NOW()
  LIMIT 1;

  IF NOT FOUND THEN RAISE EXCEPTION 'scanner_session_invalid'; END IF;

  SELECT * INTO v_event FROM public.events WHERE id = v_sess.event_id;
  SELECT label INTO v_gate_label FROM public.scanner_gates
  WHERE event_id = v_sess.event_id AND code = v_sess.gate_code;

  SELECT jsonb_build_object(
    'scansToday', COUNT(*) FILTER (WHERE result = 'valid'),
    'denied', COUNT(*) FILTER (WHERE result <> 'valid'),
    'lastScanAt', MAX(scanned_at)
  ) INTO v_stats
  FROM public.scans
  WHERE event_id = v_sess.event_id
    AND device_id = p_device_id
    AND scanned_at > NOW() - INTERVAL '24 hours';

  RETURN jsonb_build_object(
    'sessionId', v_sess.id,
    'eventId', v_event.id,
    'eventTitle', v_event.title,
    'gateCode', v_sess.gate_code,
    'gateLabel', coalesce(v_gate_label, v_sess.gate_code::TEXT),
    'scanLevel', v_sess.scan_level,
    'allowedGates', to_jsonb(v_sess.allowed_gates),
    'expiresAt', v_sess.expires_at,
    'agentName', coalesce(v_sess.device_label, 'Scanner terrain'),
    'stats', v_stats
  );
END;
$$;

-- Validation anon : vérifier porte autorisée
CREATE OR REPLACE FUNCTION public.validate_access_scan_anon(
  p_session_token TEXT,
  p_device_id TEXT,
  p_pass_reference TEXT,
  p_gate_code public.scanner_gate_code DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sess public.scanner_temporary_sessions%ROWTYPE;
  v_pass RECORD;
  v_event public.events%ROWTYPE;
  v_result public.scan_result;
  v_denial public.scanner_denial_reason;
  v_status TEXT;
  v_display public.scanner_display_status;
  v_scan_id UUID;
  v_gate public.scanner_gate_code;
  v_gate_label TEXT;
BEGIN
  SELECT * INTO v_sess FROM public.scanner_temporary_sessions
  WHERE session_token = p_session_token AND device_id = p_device_id
    AND is_active = TRUE AND expires_at > NOW()
  LIMIT 1;
  IF NOT FOUND THEN RAISE EXCEPTION 'scanner_session_invalid'; END IF;

  v_gate := COALESCE(p_gate_code, v_sess.gate_code);

  IF v_sess.allowed_gates IS NOT NULL AND NOT (v_gate = ANY(v_sess.allowed_gates)) THEN
    RAISE EXCEPTION 'scanner_gate_forbidden';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = v_sess.event_id;
  SELECT label INTO v_gate_label FROM public.scanner_gates WHERE event_id = v_sess.event_id AND code = v_gate;
  SELECT * INTO v_pass FROM public.resolve_scan_pass(v_sess.event_id, p_pass_reference);

  IF NOT FOUND THEN
    v_result := 'invalid'; v_denial := 'invalid_qr'; v_status := 'denied'; v_display := 'UNKNOWN';
  ELSIF v_event.ends_at IS NOT NULL AND v_event.ends_at < NOW() THEN
    v_result := 'expired'; v_denial := 'event_ended'; v_status := 'denied'; v_display := 'EXPIRED';
  ELSIF v_pass.scanned_at IS NOT NULL OR v_pass.access_status = 'scanned' THEN
    v_result := 'duplicate'; v_denial := 'already_used'; v_status := 'denied'; v_display := 'USED';
  ELSE
    v_result := 'valid'; v_denial := NULL; v_status := 'validated'; v_display := 'VALID';
    IF v_pass.pass_kind = 'invitation' THEN
      UPDATE public.invitations SET status = 'scanned', scanned_at = NOW() WHERE id = v_pass.access_id;
    ELSE
      UPDATE public.tickets SET scanned_at = NOW(), status = 'used' WHERE id = v_pass.access_id;
    END IF;
  END IF;

  INSERT INTO public.scans (
    event_id, scanner_id, pass_reference, result, access_id, pass_kind,
    gate_code, denial_reason, device_id, guest_first_name, guest_last_name, access_type_label, metadata
  ) VALUES (
    v_sess.event_id,
    COALESCE((SELECT created_by FROM public.event_scanner_codes WHERE id = v_sess.activation_code_id), v_event.organizer_id),
    trim(p_pass_reference), v_result, v_pass.access_id, v_pass.pass_kind,
    v_gate, v_denial, p_device_id, v_pass.first_name, v_pass.last_name, v_pass.access_type_label,
    jsonb_build_object('temp_session', v_sess.id, 'display_status', v_display, 'validation_status', v_status, 'scan_level', v_sess.scan_level)
  )
  RETURNING id INTO v_scan_id;

  UPDATE public.scanner_temporary_sessions SET last_scan_at = NOW() WHERE id = v_sess.id;
  UPDATE public.scan_devices SET last_seen_at = NOW() WHERE device_id = p_device_id;

  RETURN jsonb_build_object(
    'scanId', v_scan_id,
    'result', v_result,
    'status', v_status,
    'displayStatus', v_display,
    'denialReason', v_denial,
    'firstName', COALESCE(v_pass.first_name, ''),
    'lastName', COALESCE(v_pass.last_name, ''),
    'eventTitle', v_event.title,
    'gateCode', v_gate,
    'gateLabel', COALESCE(v_gate_label, v_gate::TEXT)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_event_scanner_share(UUID, public.scanner_access_level, public.scanner_gate_code, INTEGER, INTEGER, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_event_scanner_shares(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.revoke_event_scanner_share(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_event_scanner_devices(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.revoke_scanner_device_session(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_event_scanner_staff_dashboard(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.upsert_event_staff(UUID, public.event_staff_role, TEXT, UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_event_staff(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.gates_for_scan_level(public.scanner_access_level) TO anon, authenticated;
