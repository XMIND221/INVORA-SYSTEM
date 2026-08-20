-- Vague 5 : inbox notifications, historique utilisateur, recherche invités, snapshot hub

CREATE TABLE IF NOT EXISTS public.user_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  event_id UUID REFERENCES public.events (id) ON DELETE SET NULL,
  notification_type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  read_at TIMESTAMPTZ,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_notifications_user
  ON public.user_notifications (user_id, created_at DESC);

ALTER TABLE public.user_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "user_notifications_own" ON public.user_notifications
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "user_notifications_update_own" ON public.user_notifications
  FOR UPDATE USING (user_id = auth.uid());

CREATE TABLE IF NOT EXISTS public.user_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_activity_user
  ON public.user_activity_log (user_id, created_at DESC);

ALTER TABLE public.user_activity_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "user_activity_own" ON public.user_activity_log
  FOR SELECT USING (user_id = auth.uid());

CREATE INDEX IF NOT EXISTS idx_invitations_guest_phone
  ON public.invitations (event_id, guest_phone)
  WHERE guest_phone IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_invitations_guest_name
  ON public.invitations (event_id, guest_name)
  WHERE guest_name IS NOT NULL;

CREATE OR REPLACE FUNCTION public.list_user_activity(
  p_limit INTEGER DEFAULT 50,
  p_offset INTEGER DEFAULT 0
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rows JSONB;
  v_total INTEGER;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'unauthenticated'; END IF;

  SELECT COALESCE(jsonb_agg(row_to_json(t)), '[]'::JSONB), COUNT(*)::INTEGER
  INTO v_rows, v_total
  FROM (
    SELECT id, category, action, entity_type, entity_id, metadata, created_at AS "createdAt"
    FROM public.user_activity_log
    WHERE user_id = auth.uid()
    ORDER BY created_at DESC
    LIMIT GREATEST(p_limit, 1)
    OFFSET GREATEST(p_offset, 0)
  ) t;

  RETURN jsonb_build_object('rows', COALESCE(v_rows, '[]'::JSONB), 'total', COALESCE(v_total, 0));
END;
$$;

CREATE OR REPLACE FUNCTION public.search_event_guests(
  p_event_id UUID,
  p_query TEXT,
  p_limit INTEGER DEFAULT 20
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_q TEXT := lower(trim(coalesce(p_query, '')));
  v_rows JSONB;
BEGIN
  IF NOT public.has_event_role(p_event_id, ARRAY['organizer', 'scanner', 'staff']::TEXT[])
     AND NOT EXISTS (
       SELECT 1 FROM public.events e WHERE e.id = p_event_id AND e.organizer_id = auth.uid()
     ) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  IF length(v_q) < 2 THEN
    RETURN jsonb_build_object('rows', '[]'::JSONB);
  END IF;

  SELECT COALESCE(jsonb_agg(row_to_json(t)), '[]'::JSONB)
  INTO v_rows
  FROM (
    SELECT id, guest_name AS "guestName", guest_phone AS "guestPhone", reference, status
    FROM public.invitations
    WHERE event_id = p_event_id
      AND (
        lower(coalesce(guest_name, '')) LIKE '%' || v_q || '%'
        OR lower(coalesce(guest_phone, '')) LIKE '%' || v_q || '%'
        OR lower(coalesce(reference, '')) LIKE '%' || v_q || '%'
      )
    ORDER BY guest_name NULLS LAST
    LIMIT GREATEST(p_limit, 1)
  ) t;

  RETURN jsonb_build_object('rows', COALESCE(v_rows, '[]'::JSONB));
END;
$$;

CREATE OR REPLACE FUNCTION public.get_event_hub_snapshot(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events%ROWTYPE;
  v_inviter JSONB;
  v_vendre JSONB;
  v_scanner JSONB;
BEGIN
  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'event_not_found'; END IF;

  IF v_event.organizer_id <> auth.uid()
     AND NOT public.has_event_role(p_event_id, ARRAY['organizer', 'admin', 'staff']::TEXT[]) THEN
  RAISE EXCEPTION 'forbidden';
  END IF;

  SELECT jsonb_build_object(
    'created', COUNT(*),
    'claimed', COUNT(*) FILTER (WHERE claimed_at IS NOT NULL)
  ) INTO v_inviter
  FROM public.invitations WHERE event_id = p_event_id;

  SELECT jsonb_build_object(
    'sold', COALESCE(SUM(sold_count), 0),
    'stock', COALESCE(SUM(quantity), 0)
  ) INTO v_vendre
  FROM public.ticket_types WHERE event_id = p_event_id;

  SELECT jsonb_build_object(
    'scansToday', COUNT(*) FILTER (WHERE created_at::DATE = CURRENT_DATE),
    'scansTotal', COUNT(*)
  ) INTO v_scanner
  FROM public.scans WHERE event_id = p_event_id;

  RETURN jsonb_build_object(
    'eventId', p_event_id,
    'status', v_event.status,
    'universe', v_event.universe,
    'inviter', v_inviter,
    'vendre', v_vendre,
    'scanner', v_scanner
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.list_user_activity(INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.search_event_guests(UUID, TEXT, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_event_hub_snapshot(UUID) TO authenticated;
