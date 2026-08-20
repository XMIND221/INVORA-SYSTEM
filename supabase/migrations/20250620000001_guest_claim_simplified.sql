-- Parcours invité simplifié : lien sécurisé + téléphone + OTP (sans code secret)

CREATE OR REPLACE FUNCTION public.lookup_inviter_guest_for_claim(
  p_event_id UUID,
  p_phone TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_norm TEXT;
  v_inv public.invitations%ROWTYPE;
BEGIN
  v_norm := regexp_replace(coalesce(trim(p_phone), ''), '[^0-9+]', '', 'g');
  IF length(v_norm) < 8 THEN
    RETURN jsonb_build_object('found', false, 'reason', 'invalid_phone');
  END IF;

  SELECT i.* INTO v_inv
  FROM public.invitations i
  WHERE i.event_id = p_event_id
    AND i.status NOT IN ('cancelled', 'expired')
    AND regexp_replace(coalesce(i.guest_phone, ''), '[^0-9+]', '', 'g') = v_norm
  ORDER BY i.created_at DESC
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('found', false, 'reason', 'not_registered');
  END IF;

  IF v_inv.claimed = true OR v_inv.status = 'claimed' THEN
    RETURN jsonb_build_object('found', false, 'reason', 'already_claimed');
  END IF;

  IF v_inv.status IN ('cancelled', 'expired') THEN
    RETURN jsonb_build_object('found', false, 'reason', 'expired');
  END IF;

  RETURN jsonb_build_object(
    'found', true,
    'reference', coalesce(nullif(trim(v_inv.unique_code), ''), v_inv.token),
    'token', v_inv.token,
    'firstName', coalesce(
      nullif(trim(v_inv.guest_first_name), ''),
      nullif(split_part(coalesce(v_inv.guest_name, ''), ' ', 1), ''),
      'Invité'
    ),
    'accessTypeCode', coalesce(v_inv.access_type_code, 'standard'),
    'invitationId', v_inv.id
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.get_public_claim_preview(p_key TEXT)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events%ROWTYPE;
BEGIN
  SELECT * INTO v_event
  FROM public.events
  WHERE (id::TEXT = p_key OR slug = p_key)
    AND universe = 'inviter'
    AND status NOT IN ('archived', 'cancelled')
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('found', false);
  END IF;

  RETURN jsonb_build_object(
    'found', true,
    'id', v_event.id,
    'slug', v_event.slug,
    'title', v_event.title,
    'startsAt', v_event.starts_at,
    'endsAt', v_event.ends_at,
    'location', coalesce(v_event.location, ''),
    'coverUrl', v_event.cover_url,
    'status', v_event.status::TEXT
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.complete_guest_invitation_claim(
  p_token TEXT,
  p_device_id TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv public.invitations%ROWTYPE;
BEGIN
  UPDATE public.invitations
  SET
    claimed = true,
    claimed_at = COALESCE(claimed_at, NOW()),
    status = CASE
      WHEN status IN ('created', 'distributed', 'opened') THEN 'claimed'::public.invitation_status
      ELSE status
    END
  WHERE token = p_token
    AND status NOT IN ('cancelled', 'expired')
  RETURNING * INTO v_inv;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found');
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'invitationId', v_inv.id,
    'status', v_inv.status::TEXT
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_public_claim_preview(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.complete_guest_invitation_claim(TEXT, TEXT) TO anon, authenticated;
