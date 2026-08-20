-- Groupe d'entrée visiteur : un QR court, un scan, N personnes (serveur).
-- Pas de lien unique par ami : un jeton pack partagé pour détacher une place.

CREATE TABLE IF NOT EXISTS public.ticket_party_packs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  owner_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  share_token TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, owner_id)
);

CREATE TABLE IF NOT EXISTS public.ticket_party_arms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pack_id UUID NOT NULL REFERENCES public.ticket_party_packs (id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  owner_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  party_size INTEGER NOT NULL CHECK (party_size >= 1 AND party_size <= 20),
  arm_token TEXT NOT NULL UNIQUE,
  ticket_ids UUID[] NOT NULL DEFAULT '{}',
  expires_at TIMESTAMPTZ NOT NULL,
  consumed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ticket_party_arms_token ON public.ticket_party_arms (arm_token);
CREATE INDEX IF NOT EXISTS idx_ticket_party_arms_pack_live
  ON public.ticket_party_arms (pack_id)
  WHERE consumed_at IS NULL;

ALTER TABLE public.ticket_party_packs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_party_arms ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.ticket_party_extract_token(p_ref TEXT)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v TEXT := trim(coalesce(p_ref, ''));
BEGIN
  v := regexp_replace(v, '^invora://pass/', '', 'i');
  IF v ~* '^PARTY\.' THEN
    RETURN NULLIF(substring(v from 7), '');
  END IF;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.is_ticket_party_reference(p_ref TEXT)
RETURNS BOOLEAN
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT public.ticket_party_extract_token(p_ref) IS NOT NULL
    AND length(public.ticket_party_extract_token(p_ref)) >= 8;
$$;

CREATE OR REPLACE FUNCTION public.ticket_party_unused_ids(
  p_event_id UUID,
  p_owner_id UUID,
  p_exclude UUID[] DEFAULT '{}'
)
RETURNS UUID[]
LANGUAGE sql
STABLE
AS $$
  SELECT coalesce(array_agg(x.id ORDER BY x.created_at), '{}'::UUID[])
  FROM (
    SELECT t.id, t.created_at
    FROM public.tickets t
    WHERE t.event_id = p_event_id
      AND coalesce(t.user_id, t.owner_id) = p_owner_id
      AND t.scanned_at IS NULL
      AND lower(coalesce(t.status, 'valid')) NOT IN ('used', 'cancelled', 'refunded', 'expired')
      AND t.payment_status IN ('paid', 'free')
      AND NOT (t.id = ANY (coalesce(p_exclude, '{}'::UUID[])))
    ORDER BY t.created_at
  ) x;
$$;

CREATE OR REPLACE FUNCTION public.ensure_ticket_party_pack(p_event_id UUID)
RETURNS public.ticket_party_packs
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_pack public.ticket_party_packs%ROWTYPE;
  v_token TEXT;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  IF p_event_id IS NULL THEN RAISE EXCEPTION 'event_required'; END IF;

  SELECT * INTO v_pack
  FROM public.ticket_party_packs
  WHERE event_id = p_event_id AND owner_id = v_uid;

  IF FOUND THEN RETURN v_pack; END IF;

  v_token := encode(gen_random_bytes(16), 'hex');
  INSERT INTO public.ticket_party_packs (event_id, owner_id, share_token)
  VALUES (p_event_id, v_uid, v_token)
  ON CONFLICT (event_id, owner_id) DO UPDATE SET owner_id = EXCLUDED.owner_id
  RETURNING * INTO v_pack;
  RETURN v_pack;
END;
$$;

CREATE OR REPLACE FUNCTION public.arm_ticket_party_entry(
  p_event_id UUID,
  p_party_size INTEGER
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_pack public.ticket_party_packs%ROWTYPE;
  v_size INTEGER;
  v_unused UUID[];
  v_reserved UUID[];
  v_pick UUID[];
  v_token TEXT;
  v_expires TIMESTAMPTZ;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  v_size := GREATEST(1, LEAST(20, coalesce(p_party_size, 1)));

  v_pack := public.ensure_ticket_party_pack(p_event_id);

  SELECT coalesce(array_agg(x), '{}'::UUID[])
  INTO v_reserved
  FROM (
    SELECT unnest(a.ticket_ids)
    FROM public.ticket_party_arms a
    WHERE a.pack_id = v_pack.id
      AND a.consumed_at IS NULL
      AND a.expires_at > NOW()
  ) s(x);

  v_unused := public.ticket_party_unused_ids(p_event_id, v_uid, v_reserved);
  IF coalesce(array_length(v_unused, 1), 0) < v_size THEN
    RAISE EXCEPTION 'party_insufficient_seats';
  END IF;

  v_pick := v_unused[1:v_size];

  UPDATE public.ticket_party_arms
  SET expires_at = NOW() - INTERVAL '1 second'
  WHERE pack_id = v_pack.id
    AND consumed_at IS NULL
    AND expires_at > NOW();

  v_token := encode(gen_random_bytes(18), 'hex');
  v_expires := NOW() + INTERVAL '90 seconds';

  INSERT INTO public.ticket_party_arms (
    pack_id, event_id, owner_id, party_size, arm_token, ticket_ids, expires_at
  ) VALUES (
    v_pack.id, p_event_id, v_uid, v_size, v_token, v_pick, v_expires
  );

  RETURN jsonb_build_object(
    'ok', true,
    'qrPayload', 'PARTY.' || v_token,
    'partySize', v_size,
    'remaining', coalesce(array_length(v_unused, 1), 0),
    'expiresAt', v_expires,
    'shareToken', v_pack.share_token
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.get_ticket_party_pack(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_pack public.ticket_party_packs%ROWTYPE;
  v_unused UUID[];
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  v_pack := public.ensure_ticket_party_pack(p_event_id);
  v_unused := public.ticket_party_unused_ids(p_event_id, v_uid, '{}');
  RETURN jsonb_build_object(
    'ok', true,
    'shareToken', v_pack.share_token,
    'remaining', coalesce(array_length(v_unused, 1), 0)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.claim_ticket_party_seat(p_share_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_pack public.ticket_party_packs%ROWTYPE;
  v_reserved UUID[];
  v_unused UUID[];
  v_ticket UUID;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  IF coalesce(trim(p_share_token), '') = '' THEN RAISE EXCEPTION 'token_required'; END IF;

  SELECT * INTO v_pack
  FROM public.ticket_party_packs
  WHERE share_token = trim(p_share_token);
  IF NOT FOUND THEN RAISE EXCEPTION 'pack_not_found'; END IF;
  IF v_pack.owner_id = v_uid THEN RAISE EXCEPTION 'pack_own_seat'; END IF;

  SELECT coalesce(array_agg(x), '{}'::UUID[])
  INTO v_reserved
  FROM (
    SELECT unnest(a.ticket_ids)
    FROM public.ticket_party_arms a
    WHERE a.pack_id = v_pack.id
      AND a.consumed_at IS NULL
      AND a.expires_at > NOW()
  ) s(x);

  v_unused := public.ticket_party_unused_ids(v_pack.event_id, v_pack.owner_id, v_reserved);
  IF coalesce(array_length(v_unused, 1), 0) < 1 THEN
    RAISE EXCEPTION 'party_insufficient_seats';
  END IF;
  v_ticket := v_unused[1];

  UPDATE public.tickets
  SET
    user_id = v_uid,
    owner_id = v_uid,
    claimed = TRUE,
    claimed_at = NOW(),
    claimed_by = v_uid
  WHERE id = v_ticket
    AND scanned_at IS NULL
    AND coalesce(user_id, owner_id) = v_pack.owner_id;

  IF NOT FOUND THEN RAISE EXCEPTION 'party_insufficient_seats'; END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'eventId', v_pack.event_id,
    'ticketId', v_ticket
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.consume_ticket_party_arm(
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
  v_token TEXT;
  v_arm public.ticket_party_arms%ROWTYPE;
  v_event public.events%ROWTYPE;
  v_scanner UUID := p_scanner_id;
  v_result public.scan_result;
  v_display public.scanner_display_status;
  v_status TEXT;
  v_denial public.scanner_denial_reason;
  v_msg TEXT;
  v_scan_id UUID;
  v_audit_id UUID;
  v_tid UUID;
  v_party INTEGER := 0;
  v_gate_label TEXT;
  v_holder TEXT := '';
  v_ok BOOLEAN := FALSE;
BEGIN
  IF v_scanner IS NULL AND p_session_token IS NOT NULL AND p_device_id IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.scanner_temporary_sessions
      WHERE session_token = p_session_token AND device_id = p_device_id
        AND event_id = p_event_id AND is_active = TRUE AND expires_at > NOW()
        AND approval_status = 'approved'::public.scanner_session_approval_status
    ) THEN
      RAISE EXCEPTION 'scanner_session_invalid';
    END IF;
    SELECT organizer_id INTO v_scanner FROM public.events WHERE id = p_event_id;
  END IF;

  IF v_scanner IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  IF p_session_token IS NULL AND NOT public.has_event_role(p_event_id, ARRAY['scanner', 'staff', 'organizer', 'owner']) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Event not found'; END IF;

  v_token := public.ticket_party_extract_token(p_pass_reference);

  IF v_token IS NULL THEN
    v_result := 'invalid'; v_display := 'UNKNOWN'; v_status := 'denied';
    v_denial := 'invalid_qr'; v_msg := 'QR groupe introuvable';
  ELSE
    SELECT * INTO v_arm
    FROM public.ticket_party_arms
    WHERE arm_token = v_token
    FOR UPDATE;

    IF NOT FOUND OR v_arm.event_id IS DISTINCT FROM p_event_id THEN
      v_result := 'invalid'; v_display := 'UNKNOWN'; v_status := 'denied';
      v_denial := 'invalid_qr'; v_msg := 'QR groupe introuvable';
    ELSIF v_arm.consumed_at IS NOT NULL THEN
      v_result := 'duplicate'; v_display := 'USED'; v_status := 'denied';
      v_denial := 'already_used'; v_msg := 'Ce groupe a déjà été scanné';
    ELSIF v_arm.expires_at <= NOW() THEN
      v_result := 'expired'; v_display := 'EXPIRED'; v_status := 'denied';
      v_denial := 'expired'; v_msg := 'QR périmé — l’invité doit verrouiller à nouveau';
    ELSIF v_event.ends_at IS NOT NULL AND v_event.ends_at < NOW() THEN
      v_result := 'expired'; v_display := 'EXPIRED'; v_status := 'denied';
      v_denial := 'event_ended'; v_msg := 'Événement terminé';
    ELSE
      FOREACH v_tid IN ARRAY v_arm.ticket_ids LOOP
        UPDATE public.tickets
        SET scanned_at = NOW(), status = 'used'
        WHERE id = v_tid
          AND scanned_at IS NULL
          AND coalesce(user_id, owner_id) = v_arm.owner_id;
        IF FOUND THEN
          v_party := v_party + 1;
          UPDATE public.universal_passes
          SET
            status = 'CHECKED_IN'::public.universal_pass_status,
            entry_count = GREATEST(max_entries, 1),
            updated_at = NOW()
          WHERE source_kind = 'ticket' AND source_id = v_tid;
        END IF;
      END LOOP;

      IF v_party < v_arm.party_size THEN
        v_result := 'invalid'; v_display := 'UNKNOWN'; v_status := 'denied';
        v_denial := 'invalid_qr'; v_msg := 'Places insuffisantes pour ce groupe';
      ELSE
        UPDATE public.ticket_party_arms SET consumed_at = NOW() WHERE id = v_arm.id;
        v_result := 'valid'; v_display := 'VALID'; v_status := 'validated';
        v_denial := NULL; v_msg := NULL;
        v_ok := TRUE;
      END IF;
    END IF;
  END IF;

  IF v_arm.id IS NOT NULL AND v_arm.ticket_ids[1] IS NOT NULL THEN
    SELECT holder_name INTO v_holder
    FROM public.universal_passes
    WHERE source_kind = 'ticket' AND source_id = v_arm.ticket_ids[1]
    LIMIT 1;
  END IF;

  SELECT label INTO v_gate_label FROM public.scanner_gates WHERE event_id = p_event_id AND code = p_gate_code;

  INSERT INTO public.scans (
    event_id, scanner_id, pass_reference, result, access_id, pass_kind,
    gate_code, denial_reason, device_id, guest_first_name, guest_last_name,
    access_type_label, metadata
  ) VALUES (
    p_event_id, v_scanner, trim(p_pass_reference), v_result,
    NULL, 'ticket', p_gate_code, v_denial, p_device_id,
    split_part(coalesce(v_holder, ''), ' ', 1),
    nullif(trim(substring(coalesce(v_holder, '') from position(' ' in coalesce(v_holder, ' ') || ' ') + 1)), ''),
    CASE WHEN v_ok AND v_party > 1 THEN v_party::TEXT || ' personnes' ELSE 'Groupe' END,
    jsonb_build_object(
      'ticket_party', true,
      'party_size', CASE WHEN v_ok THEN v_party ELSE NULL END,
      'display_status', v_display,
      'denial_message', v_msg
    )
  )
  RETURNING id INTO v_scan_id;

  INSERT INTO public.scanner_audit_log (
    event_id, access_id, scanner_id, scan_id, pass_reference,
    validation_status, denial_reason, gate_code, device_id, metadata
  ) VALUES (
    p_event_id, NULL, v_scanner, v_scan_id, trim(p_pass_reference),
    v_status, v_denial, p_gate_code, p_device_id,
    jsonb_build_object('ticket_party', true, 'party_size', v_party, 'display_status', v_display)
  )
  RETURNING id INTO v_audit_id;

  RETURN jsonb_build_object(
    'scanId', v_scan_id,
    'auditId', v_audit_id,
    'result', v_result,
    'status', v_status,
    'displayStatus', v_display,
    'denialReason', v_denial,
    'denialMessage', v_msg,
    'holderName', coalesce(v_holder, ''),
    'firstName', split_part(coalesce(v_holder, ''), ' ', 1),
    'lastName', coalesce(nullif(trim(substring(coalesce(v_holder, '') from position(' ' in coalesce(v_holder, ' ') || ' ') + 1)), ''), ''),
    'passType', 'BILLET',
    'passTypeLabel', 'Billet',
    'accessTypeLabel', CASE WHEN v_ok AND v_party > 1 THEN v_party::TEXT || ' personnes' ELSE 'Billet' END,
    'zoneAccess', '[]'::JSONB,
    'eventTitle', v_event.title,
    'gateCode', p_gate_code,
    'gateLabel', coalesce(v_gate_label, p_gate_code::TEXT),
    'passKind', 'ticket',
    'reference', v_token,
    'entryCount', CASE WHEN v_ok THEN v_party ELSE NULL END,
    'maxEntries', CASE WHEN v_arm.id IS NOT NULL THEN v_arm.party_size ELSE NULL END,
    'partySize', CASE WHEN v_ok THEN v_party ELSE NULL END
  );
END;
$$;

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
  IF public.is_ticket_party_reference(p_pass_reference) THEN
    RETURN public.consume_ticket_party_arm(
      p_event_id, p_pass_reference, p_gate_code, p_device_id, auth.uid(), NULL
    );
  END IF;
  RETURN public.validate_pass(p_event_id, p_pass_reference, p_gate_code, p_device_id, auth.uid(), NULL);
END;
$$;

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
  v_gate public.scanner_gate_code;
BEGIN
  SELECT * INTO v_sess FROM public.scanner_temporary_sessions
  WHERE session_token = p_session_token AND device_id = p_device_id
    AND is_active = TRUE AND expires_at > NOW()
  LIMIT 1;
  IF NOT FOUND THEN RAISE EXCEPTION 'scanner_session_invalid'; END IF;

  IF v_sess.approval_status IS DISTINCT FROM 'approved'::public.scanner_session_approval_status THEN
    RAISE EXCEPTION 'scanner_session_pending';
  END IF;

  v_gate := COALESCE(p_gate_code, v_sess.gate_code);

  IF v_sess.allowed_gates IS NOT NULL AND NOT (v_gate = ANY(v_sess.allowed_gates)) THEN
    RAISE EXCEPTION 'scanner_gate_forbidden';
  END IF;

  UPDATE public.scanner_temporary_sessions SET last_scan_at = NOW() WHERE id = v_sess.id;
  UPDATE public.scan_devices SET last_seen_at = NOW() WHERE device_id = p_device_id;

  IF public.is_ticket_party_reference(p_pass_reference) THEN
    RETURN public.consume_ticket_party_arm(
      v_sess.event_id, p_pass_reference, v_gate, p_device_id, NULL, p_session_token
    );
  END IF;

  RETURN public.validate_pass(
    v_sess.event_id,
    p_pass_reference,
    v_gate,
    p_device_id,
    NULL,
    p_session_token
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.ensure_ticket_party_pack(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.arm_ticket_party_entry(UUID, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_ticket_party_pack(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.claim_ticket_party_seat(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.consume_ticket_party_arm(UUID, TEXT, public.scanner_gate_code, TEXT, UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_ticket_party_reference(TEXT) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.ticket_party_extract_token(TEXT) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.validate_access_scan(UUID, TEXT, public.scanner_gate_code, TEXT, INET) TO authenticated;
GRANT EXECUTE ON FUNCTION public.validate_access_scan_anon(TEXT, TEXT, TEXT, public.scanner_gate_code) TO anon, authenticated;



