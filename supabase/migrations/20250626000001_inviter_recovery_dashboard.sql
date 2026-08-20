-- Tableau de bord — cartes récupérées par les invités (nom, date, heure, statut)

CREATE OR REPLACE FUNCTION public.list_inviter_card_recoveries(
  p_event_id UUID,
  p_limit INTEGER DEFAULT 50
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_organizer_id UUID;
  v_rows JSONB;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  SELECT e.organizer_id INTO v_organizer_id
  FROM public.events e
  WHERE e.id = p_event_id AND e.universe = 'inviter';

  IF v_organizer_id IS NULL OR (v_organizer_id <> v_uid AND NOT public.is_event_administrator(p_event_id, v_uid)) THEN
    RAISE EXCEPTION 'access_denied';
  END IF;

  SELECT coalesce(jsonb_agg(row_to_json(t)::JSONB ORDER BY t."claimedAt" DESC NULLS LAST), '[]'::JSONB)
  INTO v_rows
  FROM (
    SELECT
      i.id,
      coalesce(
        nullif(trim(i.guest_first_name), ''),
        nullif(trim(i.guest_name), ''),
        'Invité'
      ) AS "guestName",
      i.claimed_at AS "claimedAt",
      to_char(i.claimed_at AT TIME ZONE 'Africa/Dakar', 'DD/MM/YYYY') AS "claimedDate",
      to_char(i.claimed_at AT TIME ZONE 'Africa/Dakar', 'HH24:MI') AS "claimedTime",
      CASE
        WHEN i.status = 'scanned' OR i.scanned_at IS NOT NULL THEN 'Présent Jour J'
        WHEN i.claimed = TRUE OR i.status IN ('claimed', 'scanned') THEN 'Carte récupérée'
        ELSE 'En attente'
      END AS "statusLabel"
    FROM public.invitations i
    WHERE i.event_id = p_event_id
      AND (i.claimed = TRUE OR i.status IN ('claimed', 'scanned'))
      AND i.status NOT IN ('cancelled', 'expired')
    ORDER BY i.claimed_at DESC NULLS LAST
    LIMIT GREATEST(1, LEAST(coalesce(p_limit, 50), 100))
  ) t;

  RETURN v_rows;
END;
$$;

GRANT EXECUTE ON FUNCTION public.list_inviter_card_recoveries(UUID, INTEGER) TO authenticated;
