-- Sync réserve : autoriser la baisse du hold jusqu’au plancher (déjà consommés)

CREATE OR REPLACE FUNCTION public.reserve_event_credits(
  p_event_id UUID,
  p_amount INTEGER
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_organizer_id UUID;
  v_universe TEXT;
  v_amount INTEGER := GREATEST(COALESCE(p_amount, 0), 0);
  v_current INTEGER := 0;
  v_consumed INTEGER := 0;
  v_floor INTEGER := 0;
  v_delta INTEGER := 0;
  v_available INTEGER := 0;
  v_held INTEGER := 0;
  v_released INTEGER := 0;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  SELECT e.organizer_id, e.universe::TEXT
  INTO v_organizer_id, v_universe
  FROM public.events e
  WHERE e.id = p_event_id
  FOR UPDATE;

  IF v_organizer_id IS NULL THEN
    RAISE EXCEPTION 'event_not_found';
  END IF;

  IF v_universe IS DISTINCT FROM 'inviter' THEN
    RETURN jsonb_build_object('ok', true, 'skipped', true, 'reason', 'not_inviter');
  END IF;

  IF v_organizer_id <> v_uid AND NOT public.is_event_administrator(p_event_id, v_uid) THEN
    RAISE EXCEPTION 'access_denied';
  END IF;

  INSERT INTO public.event_metrics (event_id, credits_reserved)
  VALUES (p_event_id, 0)
  ON CONFLICT (event_id) DO NOTHING;

  SELECT COALESCE(em.credits_reserved, 0) INTO v_current
  FROM public.event_metrics em
  WHERE em.event_id = p_event_id
  FOR UPDATE;

  v_consumed := public._credit_consumed_on_event(p_event_id);
  v_floor := v_consumed;
  IF v_amount < v_floor THEN
    v_amount := v_floor;
  END IF;

  IF v_amount = v_current THEN
    RETURN jsonb_build_object(
      'ok', true,
      'reserved', v_current,
      'held', GREATEST(v_current - v_consumed, 0),
      'consumed', v_consumed,
      'unchanged', true
    );
  END IF;

  -- Baisse : libère le surplus (sans toucher aux crédits déjà consommés)
  IF v_amount < v_current THEN
    v_released := v_current - v_amount;
    UPDATE public.event_metrics
    SET credits_reserved = v_amount,
        updated_at = NOW()
    WHERE event_id = p_event_id;

    RETURN jsonb_build_object(
      'ok', true,
      'reserved', v_amount,
      'held', GREATEST(v_amount - v_consumed, 0),
      'consumed', v_consumed,
      'released', v_released,
      'available', public._credit_available_for_user(v_organizer_id)
    );
  END IF;

  -- Hausse : besoin de crédits libres
  v_delta := v_amount - v_current;
  v_available := public._credit_available_for_user(v_organizer_id);

  IF v_available < v_delta THEN
    RETURN jsonb_build_object(
      'ok', false,
      'reason', 'insufficient_credits',
      'needed', v_delta,
      'available', v_available,
      'reserved', v_current
    );
  END IF;

  UPDATE public.event_metrics
  SET credits_reserved = v_amount,
      updated_at = NOW()
  WHERE event_id = p_event_id;

  v_held := GREATEST(v_amount - v_consumed, 0);

  RETURN jsonb_build_object(
    'ok', true,
    'reserved', v_amount,
    'held', v_held,
    'consumed', v_consumed,
    'delta', v_delta,
    'available', public._credit_available_for_user(v_organizer_id)
  );
END;
$$;

COMMENT ON FUNCTION public.reset_inviter_guest_claim(UUID) IS
  'Déverrouille l’appareil claimé. Ne rembourse pas et ne reconsomme pas de crédit (déjà débité au 1er claim).';
