-- Phase 4 — list_public_ticket_types n'exposait pas sale_starts_at/
-- sale_ends_at, alors que le checkout visiteur doit pouvoir indiquer
-- honnêtement "vente pas encore ouverte"/"vente terminée" avant même de
-- tenter un paiement (Étape 4). Ajout additif de deux champs JSON ; aucune
-- condition de filtrage changée (le filtre professionnel de
-- 20260813000003 reste identique).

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
        'conditions', tt.conditions,
        'saleStartsAt', tt.sale_starts_at,
        'saleEndsAt', tt.sale_ends_at
      ) ORDER BY tt.price_cents)
      FROM public.ticket_types tt
      WHERE tt.event_id = v_event.id AND tt.is_active = TRUE
    ), '[]'::JSONB)
  );
END;
$$;
