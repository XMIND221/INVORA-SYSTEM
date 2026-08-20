-- Phase 3 (Billets & Pass) — gap découvert en construisant l'écran visiteur :
-- list_public_ticket_types (20260808000002:593-642) ne vérifiait que
-- e.universe = 'vendre' et ticket_types.is_active = TRUE. Pour un lieu
-- professionnel, elle ne vérifiait ni events.visibility/status, ni que le
-- dossier professionnel était toujours 'approved' — les mêmes conditions
-- que create_ticket_checkout impose déjà à l'achat (20260810000001:59-69).
-- Un professionnel pouvait donc publier une offre individuelle
-- (is_active=TRUE) avant même de publier son établissement, et cette offre
-- devenait immédiatement visible publiquement (fonction SECURITY DEFINER,
-- accordée à anon+authenticated), en contradiction avec "le visiteur ne doit
-- voir que les offres réellement publiées selon les règles backend".
--
-- Correction : pour un événement is_professional_venue, exiger
-- visibility='public' AND status IN ('published','live') AND un dossier
-- professionnel encore approuvé, avant de renvoyer la moindre offre —
-- exactement la même garde que create_ticket_checkout, pour que les deux
-- chemins (lecture publique, achat) restent cohérents. Comportement
-- strictement inchangé pour les événements non professionnels.

CREATE OR REPLACE FUNCTION public.list_public_ticket_types(p_event_key TEXT)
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
  FROM public.events e
  WHERE (e.id::TEXT = p_event_key OR e.slug = p_event_key)
    AND e.universe = 'vendre'
  LIMIT 1;

  IF v_event.id IS NULL THEN
    RETURN jsonb_build_object('eventId', NULL, 'ticketingStatus', 'draft', 'types', '[]'::JSONB);
  END IF;

  IF v_event.is_professional_venue THEN
    IF NOT (v_event.visibility = 'public' AND v_event.status IN ('published', 'live')) THEN
      RETURN jsonb_build_object('eventId', v_event.id, 'ticketingStatus', 'draft', 'types', '[]'::JSONB);
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM public.professional_applications a
      WHERE a.organizer_id = v_event.organizer_id AND a.status = 'approved'
    ) THEN
      RETURN jsonb_build_object('eventId', v_event.id, 'ticketingStatus', 'draft', 'types', '[]'::JSONB);
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'eventId', v_event.id,
    'ticketingStatus', COALESCE(v_event.ticketing_status::TEXT, 'draft'),
    'types', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', tt.id,
        'eventId', tt.event_id,
        'code', tt.code,
        'name', tt.name,
        'description', tt.description,
        'priceFcfa', tt.price_cents,
        'commissionFcfa', tt.commission_fcfa,
        'organizerNetFcfa', tt.organizer_net_fcfa,
        'quantity', tt.quantity,
        'soldCount', tt.sold_count,
        'isActive', tt.is_active,
        'ticketingStatus', tt.ticketing_status,
        'productKind', tt.product_kind,
        'validFrom', tt.valid_from,
        'validUntil', tt.valid_until,
        'entriesAllowed', tt.entries_allowed,
        'conditions', tt.conditions
      ) ORDER BY tt.price_cents)
      FROM public.ticket_types tt
      WHERE tt.event_id = v_event.id AND tt.is_active = TRUE
    ), '[]'::JSONB)
  );
END;
$$;

COMMENT ON FUNCTION public.list_public_ticket_types IS
  'Phase 3 billets/pass — pour un lieu professionnel, exige visibility=public + status published/live '
  '+ dossier approved avant de renvoyer la moindre offre (même garde que create_ticket_checkout). '
  'Comportement inchangé pour les événements non professionnels.';
