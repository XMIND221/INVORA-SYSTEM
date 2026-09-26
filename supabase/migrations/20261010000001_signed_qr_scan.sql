-- QR signés : le flash vérifie s= / token. Plus de LIKE / ILIKE sur la référence.

CREATE OR REPLACE FUNCTION public.build_universal_qr_payload(
  p_reference TEXT,
  p_event_id UUID,
  p_signature TEXT
)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT
    'invora://pass/' || p_reference
    || CASE
      WHEN p_signature IS NULL
        OR btrim(p_signature) = ''
        OR lower(btrim(p_signature)) = 'pending'
      THEN ''
      ELSE '?s=' || p_signature
    END;
$$;

CREATE OR REPLACE FUNCTION public.parse_scan_reference(p_raw TEXT)
RETURNS TABLE (
  raw_text TEXT,
  reference TEXT,
  signature TEXT,
  invite_token TEXT,
  payload_event_id UUID
)
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v TEXT := trim(coalesce(p_raw, ''));
  v_path TEXT;
  v_json JSONB;
  v_event TEXT;
BEGIN
  raw_text := v;
  reference := NULL;
  signature := NULL;
  invite_token := NULL;
  payload_event_id := NULL;

  IF v = '' THEN
    RETURN NEXT;
    RETURN;
  END IF;

  IF v ~* '^invora://pass/' THEN
    v_path := regexp_replace(v, '^invora://pass/', '', 'i');
    reference := split_part(v_path, '?', 1);
    IF v_path ~* '[?&]s=' THEN
      signature := (regexp_match(v_path, '[?&]s=([A-Fa-f0-9]+)'))[1];
    END IF;
    RETURN NEXT;
    RETURN;
  END IF;

  BEGIN
    v_json := convert_from(decode(v, 'base64'), 'UTF8')::JSONB;
  EXCEPTION WHEN OTHERS THEN
    v_json := NULL;
  END;

  IF v_json IS NOT NULL AND (v_json ? 'referenceId' OR v_json ? 'token') THEN
    invite_token := NULLIF(btrim(coalesce(v_json->>'token', '')), '');
    v_event := NULLIF(btrim(coalesce(v_json->>'eventId', '')), '');
    IF v_event IS NOT NULL THEN
      BEGIN
        payload_event_id := v_event::UUID;
      EXCEPTION WHEN OTHERS THEN
        payload_event_id := NULL;
      END;
    END IF;
    reference := NULLIF(btrim(coalesce(v_json->>'uniqueCode', v_json->>'referenceId', '')), '');
    RETURN NEXT;
    RETURN;
  END IF;

  v := regexp_replace(v, '^invora://', '', 'i');
  reference := split_part(v, '?', 1);
  RETURN NEXT;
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
  v_parsed RECORD;
  v_ref TEXT;
  v_pass public.universal_passes%ROWTYPE;
  v_legacy RECORD;
  v_inv public.invitations%ROWTYPE;
  v_expected TEXT;
BEGIN
  SELECT * INTO v_parsed FROM public.parse_scan_reference(p_reference) LIMIT 1;
  v_ref := NULLIF(btrim(coalesce(v_parsed.reference, '')), '');

  IF v_parsed.payload_event_id IS NOT NULL AND v_parsed.payload_event_id IS DISTINCT FROM p_event_id THEN
    RETURN NULL;
  END IF;

  IF v_parsed.invite_token IS NOT NULL THEN
    SELECT i.* INTO v_inv
    FROM public.invitations i
    WHERE i.event_id = p_event_id
      AND i.token = v_parsed.invite_token
      AND i.status NOT IN ('cancelled', 'expired')
    LIMIT 1;
    IF NOT FOUND THEN
      RETURN NULL;
    END IF;
    PERFORM public.sync_universal_pass_from_invitation(v_inv.id);
    SELECT * INTO v_pass
    FROM public.universal_passes
    WHERE event_id = p_event_id AND source_kind = 'invitation' AND source_id = v_inv.id
    LIMIT 1;
  ELSE
    IF v_ref IS NULL OR v_ref = '' THEN
      RETURN NULL;
    END IF;

    SELECT * INTO v_pass
    FROM public.universal_passes
    WHERE event_id = p_event_id
      AND (
        reference = v_ref
        OR qr_payload = v_parsed.raw_text
        OR qr_payload = 'invora://pass/' || v_ref
      )
    LIMIT 1;

    IF NOT FOUND THEN
      SELECT * INTO v_legacy FROM public.resolve_scan_pass(p_event_id, v_ref) LIMIT 1;
      IF NOT FOUND THEN
        RETURN NULL;
      END IF;
      IF v_legacy.pass_kind = 'invitation' THEN
        PERFORM public.sync_universal_pass_from_invitation(v_legacy.access_id);
      ELSE
        PERFORM public.sync_universal_pass_from_ticket(v_legacy.access_id);
      END IF;
      SELECT * INTO v_pass
      FROM public.universal_passes
      WHERE event_id = p_event_id AND source_id = v_legacy.access_id
      LIMIT 1;
    END IF;
  END IF;

  IF v_pass.id IS NULL THEN
    RETURN NULL;
  END IF;

  v_expected := v_pass.signature;
  IF v_expected IS NULL OR v_expected = '' OR lower(v_expected) = 'pending' THEN
    v_expected := public.compute_universal_pass_signature(v_pass.id, v_pass.reference, v_pass.event_id);
  END IF;

  IF v_parsed.signature IS NOT NULL THEN
    IF lower(v_parsed.signature) IS DISTINCT FROM lower(v_expected) THEN
      RETURN NULL;
    END IF;
  END IF;

  RETURN v_pass;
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
  v_parsed RECORD;
  v_ref TEXT;
  v_dp public.digital_passes%ROWTYPE;
BEGIN
  SELECT * INTO v_parsed FROM public.parse_scan_reference(p_pass_reference) LIMIT 1;
  v_ref := NULLIF(btrim(coalesce(v_parsed.reference, '')), '');

  IF v_parsed.invite_token IS NOT NULL THEN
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
      AND i.token = v_parsed.invite_token
      AND i.status NOT IN ('cancelled', 'expired')
    LIMIT 1;
    RETURN;
  END IF;

  IF v_ref IS NULL THEN
    RETURN;
  END IF;

  SELECT * INTO v_dp
  FROM public.digital_passes dp
  WHERE dp.event_id = p_event_id
    AND (dp.reference = v_ref OR dp.qr_payload = v_parsed.raw_text OR dp.public_token = v_ref)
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
      i.qr_payload = v_parsed.raw_text
      OR i.unique_code = v_ref
      OR i.token = v_ref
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
      OR t.qr_payload = v_parsed.raw_text
      OR t.qr_payload = v_ref
    )
  LIMIT 1;
END;
$$;

CREATE OR REPLACE FUNCTION public.ticket_party_extract_token(p_ref TEXT)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v TEXT := trim(coalesce(p_ref, ''));
BEGIN
  v := regexp_replace(v, '^invora://pass/', '', 'i');
  v := split_part(v, '?', 1);
  IF v ~* '^PARTY\.' THEN
    RETURN NULLIF(substring(v from 7), '');
  END IF;
  RETURN NULL;
END;
$$;

UPDATE public.universal_passes up
SET
  signature = public.compute_universal_pass_signature(up.id, up.reference, up.event_id),
  qr_payload = public.build_universal_qr_payload(
    up.reference,
    up.event_id,
    public.compute_universal_pass_signature(up.id, up.reference, up.event_id)
  )
WHERE up.reference IS NOT NULL AND btrim(up.reference) <> '';

REVOKE ALL ON FUNCTION public.parse_scan_reference(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.parse_scan_reference(TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.ticket_party_extract_token(TEXT) TO authenticated, anon;

COMMENT ON FUNCTION public.build_universal_qr_payload(TEXT, UUID, TEXT) IS
  'QR invora://pass/{ref}?s={hex} — le scanner vérifie s= au flash.';
COMMENT ON FUNCTION public.resolve_universal_pass(UUID, TEXT) IS
  'Lookup exact + preuve QR (signature s= ou token invitation). Pas de LIKE.';
