-- INVITER · réclamation d'accès via Carte Officielle + téléphone enregistré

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

CREATE OR REPLACE FUNCTION public.mark_invitation_claim_started(
  p_token TEXT,
  p_device_id TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_status public.invitation_status;
BEGIN
  UPDATE public.invitations
  SET
    opened_at = COALESCE(opened_at, NOW()),
    status = CASE
      WHEN status IN ('created', 'distributed') THEN 'opened'::public.invitation_status
      ELSE status
    END
  WHERE token = p_token
  RETURNING status INTO v_status;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false);
  END IF;

  RETURN jsonb_build_object('ok', true, 'status', v_status::TEXT);
END;
$$;

GRANT EXECUTE ON FUNCTION public.lookup_inviter_guest_for_claim(UUID, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mark_invitation_claim_started(TEXT, TEXT) TO anon, authenticated;
