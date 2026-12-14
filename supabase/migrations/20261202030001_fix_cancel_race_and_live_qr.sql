-- Corrige trois trous de la migration 20261202020001, déjà en production.
-- Une demande refusée peut être redéposée.
-- Accepter n'annule pas un billet déjà scanné.
-- Un QR d'invitation figé ne passe plus sans horodatage.

CREATE OR REPLACE FUNCTION public.request_access_cancellation(p_access_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_ticket public.tickets%ROWTYPE;
  v_start TIMESTAMPTZ;
  v_id UUID;
  v_status TEXT;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;

  SELECT * INTO v_ticket FROM public.tickets WHERE id = p_access_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'access_not_found';
  END IF;

  IF v_ticket.user_id IS DISTINCT FROM auth.uid()
     AND v_ticket.owner_id IS DISTINCT FROM auth.uid()
     AND v_ticket.claimed_by IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  IF v_ticket.scanned_at IS NOT NULL OR v_ticket.status IN ('used', 'cancelled') THEN
    RAISE EXCEPTION 'already_used';
  END IF;

  IF v_ticket.payment_status <> 'paid' THEN
    RAISE EXCEPTION 'not_paid';
  END IF;

  SELECT starts_at INTO v_start FROM public.events WHERE id = v_ticket.event_id;
  IF v_start IS NULL OR v_start < NOW() + INTERVAL '48 hours' THEN
    RAISE EXCEPTION 'too_late';
  END IF;

  INSERT INTO public.access_cancellation_requests (access_id, pass_kind, event_id, requester_id)
  VALUES (v_ticket.id, 'ticket', v_ticket.event_id, auth.uid())
  ON CONFLICT (access_id, pass_kind) DO UPDATE
    SET         status = CASE
          WHEN public.access_cancellation_requests.status <> 'pending' THEN 'pending'
          ELSE public.access_cancellation_requests.status
        END,
        requester_id = CASE
          WHEN public.access_cancellation_requests.status <> 'pending' THEN EXCLUDED.requester_id
          ELSE public.access_cancellation_requests.requester_id
        END,
        created_at = CASE
          WHEN public.access_cancellation_requests.status <> 'pending' THEN NOW()
          ELSE public.access_cancellation_requests.created_at
        END,
        decided_at = CASE
          WHEN public.access_cancellation_requests.status <> 'pending' THEN NULL
          ELSE public.access_cancellation_requests.decided_at
        END,
        decided_by = CASE
          WHEN public.access_cancellation_requests.status <> 'pending' THEN NULL
          ELSE public.access_cancellation_requests.decided_by
        END
  RETURNING id, status INTO v_id, v_status;

  RETURN jsonb_build_object('id', v_id, 'status', v_status);
END;
$$;

CREATE OR REPLACE FUNCTION public.decide_access_cancellation(
  p_request_id UUID,
  p_accept BOOLEAN
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_req public.access_cancellation_requests%ROWTYPE;
  v_ticket public.tickets%ROWTYPE;
  v_updated INTEGER;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;

  SELECT * INTO v_req
  FROM public.access_cancellation_requests
  WHERE id = p_request_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'request_not_found';
  END IF;

  IF NOT public.has_event_role(v_req.event_id, ARRAY['owner', 'organizer']) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  IF v_req.status <> 'pending' THEN
    RETURN jsonb_build_object('id', v_req.id, 'status', v_req.status);
  END IF;

  IF p_accept THEN
    SELECT * INTO v_ticket
    FROM public.tickets
    WHERE id = v_req.access_id
    FOR UPDATE;

    IF NOT FOUND
       OR v_ticket.scanned_at IS NOT NULL
       OR v_ticket.status IN ('used', 'cancelled') THEN
      UPDATE public.access_cancellation_requests
      SET status = 'refused',
          decided_at = NOW(),
          decided_by = auth.uid()
      WHERE id = v_req.id;

      RETURN jsonb_build_object('id', v_req.id, 'status', 'refused', 'reason', 'already_used');
    END IF;

    UPDATE public.tickets
    SET status = 'cancelled'
    WHERE id = v_ticket.id
      AND scanned_at IS NULL
      AND status IS DISTINCT FROM 'used'
      AND status IS DISTINCT FROM 'cancelled';

    GET DIAGNOSTICS v_updated = ROW_COUNT;

    IF v_updated <> 1 THEN
      UPDATE public.access_cancellation_requests
      SET status = 'refused',
          decided_at = NOW(),
          decided_by = auth.uid()
      WHERE id = v_req.id;

      RETURN jsonb_build_object('id', v_req.id, 'status', 'refused', 'reason', 'already_used');
    END IF;

    PERFORM public.sync_universal_pass_from_ticket(v_req.access_id);

    UPDATE public.universal_passes
    SET status = 'CANCELLED', updated_at = NOW()
    WHERE source_kind = 'ticket'
      AND source_id = v_req.access_id;
  END IF;

  UPDATE public.access_cancellation_requests
  SET status = CASE WHEN p_accept THEN 'accepted' ELSE 'refused' END,
      decided_at = NOW(),
      decided_by = auth.uid()
  WHERE id = v_req.id;

  RETURN jsonb_build_object(
    'id', v_req.id,
    'status', CASE WHEN p_accept THEN 'accepted' ELSE 'refused' END
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.resolve_universal_pass(
  p_event_id UUID,
  p_reference TEXT
)
RETURNS public.universal_passes
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_parsed RECORD;
  v_ref TEXT;
  v_pass public.universal_passes%ROWTYPE;
  v_legacy RECORD;
  v_inv public.invitations%ROWTYPE;
  v_expected TEXT;
  v_bucket BIGINT;
  v_now_bucket BIGINT;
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
    IF v_pass.id IS NULL THEN
      RETURN NULL;
    END IF;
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

    IF v_pass.id IS NULL THEN
      RETURN NULL;
    END IF;
  END IF;

  v_bucket := NULL;
  IF coalesce(v_parsed.raw_text, '') ~* '[?&]t=' THEN
    v_bucket := ((regexp_match(v_parsed.raw_text, '[?&]t=([0-9]+)'))[1])::BIGINT;
  END IF;

  IF v_bucket IS NULL THEN
    RETURN NULL;
  END IF;

  v_now_bucket := floor(extract(epoch FROM NOW()) / 60)::BIGINT;
  IF v_bucket < v_now_bucket - 15 OR v_bucket > v_now_bucket + 1 THEN
    RETURN NULL;
  END IF;

  v_expected := encode(
    extensions.digest(
      v_pass.id::TEXT || ':' || v_pass.reference || ':' || v_pass.event_id::TEXT || ':' || v_bucket::TEXT,
      'sha256'
    ),
    'hex'
  );

  IF v_parsed.signature IS NULL OR lower(v_parsed.signature) IS DISTINCT FROM lower(v_expected) THEN
    RETURN NULL;
  END IF;

  RETURN v_pass;
END;
$$;
