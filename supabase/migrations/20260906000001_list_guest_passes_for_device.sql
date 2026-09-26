-- Restaurer les passes déjà claimés sur CET appareil (sans re-saisir le secret).

CREATE OR REPLACE FUNCTION public.list_guest_passes_for_device(
  p_device_id TEXT,
  p_event_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_device TEXT := nullif(trim(coalesce(p_device_id, '')), '');
BEGIN
  IF v_device IS NULL OR length(v_device) < 8 THEN
    RETURN '[]'::JSONB;
  END IF;

  RETURN COALESCE((
    SELECT jsonb_agg(row_to_json(x)::jsonb ORDER BY x.viewed_at DESC)
    FROM (
      SELECT
        ga.public_token AS "publicToken",
        ga.event_id AS "eventId",
        ga.access_kind::TEXT AS "accessKind",
        ga.public_token AS "reference",
        ga.viewed_at AS viewed_at
      FROM public.guest_accesses ga
      WHERE ga.device_id = v_device
        AND (p_event_id IS NULL OR ga.event_id = p_event_id)

      UNION

      SELECT
        COALESCE(nullif(trim(i.token), ''), i.unique_code) AS "publicToken",
        i.event_id AS "eventId",
        'invitation'::TEXT AS "accessKind",
        COALESCE(nullif(trim(i.unique_code), ''), i.token) AS "reference",
        COALESCE(i.claimed_at, i.created_at) AS viewed_at
      FROM public.invitations i
      WHERE i.claimed_device_id = v_device
        AND i.status NOT IN ('cancelled', 'expired')
        AND (p_event_id IS NULL OR i.event_id = p_event_id)
        AND COALESCE(nullif(trim(i.token), ''), i.unique_code) IS NOT NULL
    ) x
  ), '[]'::JSONB);
END;
$$;

GRANT EXECUTE ON FUNCTION public.list_guest_passes_for_device(TEXT, UUID) TO anon, authenticated;

COMMENT ON FUNCTION public.list_guest_passes_for_device(TEXT, UUID) IS
  'Liste les tokens de pass liés à cet appareil uniquement (guest_accesses + invitations.claimed_device_id).';
