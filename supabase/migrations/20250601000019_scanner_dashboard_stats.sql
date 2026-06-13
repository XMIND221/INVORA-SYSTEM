-- PHASE 21 — Scanner dashboard stats (today + last scan)

CREATE OR REPLACE FUNCTION public.get_scanner_live_stats(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_base JSONB;
  v_incidents INTEGER;
  v_recent JSONB;
  v_today_valid INTEGER;
  v_today_denied INTEGER;
  v_last_scan TIMESTAMPTZ;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_event_role(p_event_id, ARRAY['scanner', 'staff', 'organizer', 'owner']) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  SELECT COUNT(*)::INTEGER INTO v_today_valid FROM public.scans
  WHERE event_id = p_event_id AND result = 'valid'
    AND scanned_at >= date_trunc('day', NOW());

  SELECT COUNT(*)::INTEGER INTO v_today_denied FROM public.scans
  WHERE event_id = p_event_id AND result <> 'valid'
    AND scanned_at >= date_trunc('day', NOW());

  SELECT MAX(scanned_at) INTO v_last_scan FROM public.scans WHERE event_id = p_event_id;

  SELECT jsonb_build_object(
    'entered', (SELECT COUNT(*)::INTEGER FROM public.scans WHERE event_id = p_event_id AND result = 'valid'),
    'expected', (
      SELECT COALESCE(SUM(quantity), 0)::INTEGER FROM public.ticket_types WHERE event_id = p_event_id
    ) + (SELECT COUNT(*)::INTEGER FROM public.invitations WHERE event_id = p_event_id),
    'denied', (SELECT COUNT(*)::INTEGER FROM public.scans WHERE event_id = p_event_id AND result <> 'valid'),
    'todayValidated', v_today_valid,
    'todayDenied', v_today_denied,
    'lastScanAt', v_last_scan,
    'presenceRate', (
      SELECT CASE WHEN denom > 0 THEN ROUND(100.0 * num / denom, 1) ELSE 0 END
      FROM (
        SELECT
          (SELECT COUNT(*) FROM public.scans WHERE event_id = p_event_id AND result = 'valid') AS num,
          GREATEST(1,
            (SELECT COUNT(*) FROM public.invitations WHERE event_id = p_event_id)
            + (SELECT COUNT(*) FROM public.tickets WHERE event_id = p_event_id AND payment_status = 'paid')
          ) AS denom
      ) s
    ),
    'validationRate', (
      CASE WHEN (v_today_valid + v_today_denied) > 0
      THEN ROUND(100.0 * v_today_valid / (v_today_valid + v_today_denied), 1)
      ELSE 0 END
    ),
    'avgValidationMs', (
      SELECT COALESCE(AVG((metadata->>'validation_ms')::INTEGER), 450)
      FROM public.scans WHERE event_id = p_event_id
    ),
    'topGate', (
      SELECT gate_code::TEXT FROM public.scans
      WHERE event_id = p_event_id AND result = 'valid'
      GROUP BY gate_code ORDER BY COUNT(*) DESC LIMIT 1
    )
  ) INTO v_base;

  SELECT COUNT(*)::INTEGER INTO v_incidents
  FROM public.scanner_security_events
  WHERE event_id = p_event_id AND created_at > NOW() - INTERVAL '24 hours';

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'id', s.id,
    'guestName', trim(COALESCE(s.guest_first_name, '') || ' ' || COALESCE(s.guest_last_name, '')),
    'status', CASE WHEN s.result = 'valid' THEN 'validated' ELSE 'denied' END,
    'at', s.scanned_at,
    'displayStatus', s.metadata->>'display_status',
    'gateCode', s.gate_code,
    'accessTypeLabel', COALESCE(s.access_type_label, '—')
  ) ORDER BY s.scanned_at DESC), '[]'::JSONB)
  INTO v_recent
  FROM (
    SELECT * FROM public.scans WHERE event_id = p_event_id ORDER BY scanned_at DESC LIMIT 8
  ) s;

  RETURN v_base || jsonb_build_object('recentIncidents', v_incidents, 'recentScans', v_recent);
END;
$$;
