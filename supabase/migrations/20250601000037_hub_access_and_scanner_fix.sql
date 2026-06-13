-- Phase 8.99 — Fix scanner devices ORDER BY + access capacity sync

-- Fix list_event_scanner_devices: last_activity column never existed
CREATE OR REPLACE FUNCTION public.list_event_scanner_devices(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_event_scanner_manage(p_event_id);

  RETURN jsonb_build_object(
    'devices', coalesce((
      SELECT jsonb_agg(row_to_json(d) ORDER BY d.last_scan_at DESC NULLS LAST, d.started_at DESC)
      FROM (
        SELECT
          sts.id AS session_id,
          'temporary'::TEXT AS session_kind,
          sts.device_id,
          coalesce(sts.device_label, 'Appareil terrain') AS device_label,
          sts.gate_code,
          sts.scan_level,
          sts.is_active,
          sts.expires_at,
          sts.last_scan_at,
          sts.created_at AS started_at,
          sts.app_version,
          c.code AS activation_code
        FROM public.scanner_temporary_sessions sts
        LEFT JOIN public.event_scanner_codes c ON c.id = sts.activation_code_id
        WHERE sts.event_id = p_event_id
        UNION ALL
        SELECT
          ss.id,
          'authenticated'::TEXT,
          ss.device_id,
          coalesce(p.full_name, 'Agent connecté'),
          ss.gate_code,
          'standard'::public.scanner_access_level,
          ss.is_active,
          NULL::TIMESTAMPTZ,
          NULL::TIMESTAMPTZ,
          ss.started_at,
          NULL::TEXT,
          NULL::TEXT
        FROM public.scan_sessions ss
        LEFT JOIN public.profiles p ON p.id = ss.scanner_user_id
        WHERE ss.event_id = p_event_id
      ) d
    ), '[]'::JSONB)
  );
END;
$$;

-- Seed access types with max_guests from quantity
CREATE OR REPLACE FUNCTION public.seed_event_access_types(
  p_event_id UUID,
  p_config JSONB
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_item JSONB;
  v_group TEXT;
  v_groups TEXT[] := ARRAY['guest', 'team'];
  v_qty INTEGER;
BEGIN
  IF p_config IS NULL OR p_config = '{}'::JSONB THEN RETURN; END IF;

  DELETE FROM public.access_types WHERE event_id = p_event_id;

  FOREACH v_group IN ARRAY v_groups
  LOOP
    FOR v_item IN SELECT * FROM jsonb_array_elements(coalesce(p_config->v_group, '[]'::JSONB))
    LOOP
      IF coalesce((v_item->>'enabled')::BOOLEAN, TRUE) = FALSE THEN CONTINUE; END IF;
      v_qty := coalesce((v_item->>'quantity')::INTEGER, 0);
      INSERT INTO public.access_types (event_id, code, label, description, max_guests)
      VALUES (
        p_event_id,
        lower(trim(v_item->>'code')),
        coalesce(v_item->>'label', initcap(v_item->>'code')),
        v_item->>'group',
        CASE WHEN v_qty > 0 THEN v_qty ELSE NULL END
      )
      ON CONFLICT (event_id, code) DO UPDATE SET
        label = EXCLUDED.label,
        description = EXCLUDED.description,
        max_guests = EXCLUDED.max_guests;
    END LOOP;
  END LOOP;
END;
$$;

-- Update event access config (capacities by role)
CREATE OR REPLACE FUNCTION public.update_event_access_config(
  p_event_id UUID,
  p_access_types JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_item JSONB;
  v_group TEXT;
  v_groups TEXT[] := ARRAY['guest', 'team'];
  v_total INTEGER := 0;
  v_guest_count INTEGER := 0;
  v_team_count INTEGER := 0;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;
  IF NOT public.is_event_organizer(p_event_id) THEN RAISE EXCEPTION 'forbidden'; END IF;

  FOREACH v_group IN ARRAY v_groups
  LOOP
    FOR v_item IN SELECT * FROM jsonb_array_elements(coalesce(p_access_types->v_group, '[]'::JSONB))
    LOOP
      IF coalesce((v_item->>'enabled')::BOOLEAN, TRUE) = FALSE THEN CONTINUE; END IF;
      v_total := v_total + greatest(coalesce((v_item->>'quantity')::INTEGER, 0), 0);
      IF v_group = 'guest' THEN
        v_guest_count := v_guest_count + 1;
      ELSE
        v_team_count := v_team_count + 1;
      END IF;
    END LOOP;
  END LOOP;

  UPDATE public.events
  SET
    access_types_config = coalesce(p_access_types, '{}'::JSONB),
    capacity = CASE WHEN v_total > 0 THEN v_total ELSE capacity END,
    updated_at = NOW()
  WHERE id = p_event_id;

  PERFORM public.seed_event_access_types(p_event_id, p_access_types);

  PERFORM public.log_event_audit('access_config_updated', p_event_id, jsonb_build_object(
    'total_capacity', v_total,
    'guest_types', v_guest_count,
    'team_types', v_team_count
  ));

  RETURN jsonb_build_object(
    'eventId', p_event_id,
    'totalCapacity', v_total,
    'guestTypes', v_guest_count,
    'teamTypes', v_team_count
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.update_event_access_config(UUID, JSONB) TO authenticated;
