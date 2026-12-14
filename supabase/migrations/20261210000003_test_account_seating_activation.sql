-- Plan de salle : activation sans paiement pour les comptes test (parcours QA),
-- sur le même principe que claim_test_credits. Jamais pour un compte client réel.

CREATE OR REPLACE FUNCTION public.activate_seating_plan_test(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_owner UUID;
  v_cfg JSONB;
  v_now TIMESTAMPTZ := NOW();
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  IF p_event_id IS NULL THEN RAISE EXCEPTION 'event_required'; END IF;
  IF NOT public.is_invora_test_account(v_user) THEN RAISE EXCEPTION 'not_test_account'; END IF;

  SELECT organizer_id, seating_config INTO v_owner, v_cfg
  FROM public.events WHERE id = p_event_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'event_not_found'; END IF;
  IF v_owner <> v_user THEN RAISE EXCEPTION 'not_event_owner'; END IF;

  -- L’option est retenue pour l’événement.
  v_cfg := COALESCE(v_cfg, '{}'::jsonb);
  UPDATE public.events
  SET seating_config = v_cfg || jsonb_build_object(
        'option', COALESCE(v_cfg->'option', '{}'::jsonb) || jsonb_build_object('choice', 'selected')
      ),
      updated_at = v_now
  WHERE id = p_event_id;

  INSERT INTO public.seating_plan_fees (event_id, organizer_id, amount_fcfa, status, paid_at)
  VALUES (p_event_id, v_user, public.seating_plan_fee_fcfa(), 'paid', v_now)
  ON CONFLICT (event_id) DO UPDATE
    SET status = 'paid',
        paid_at = COALESCE(public.seating_plan_fees.paid_at, v_now),
        updated_at = v_now;

  PERFORM public.mark_seating_config_paid(p_event_id, NULL, v_now);

  -- Trace « test » dans l’option, pour la distinguer d’un vrai paiement.
  UPDATE public.events
  SET seating_config = jsonb_set(seating_config, '{option,testActivation}', 'true'::jsonb, TRUE)
  WHERE id = p_event_id;

  RETURN jsonb_build_object('ok', TRUE, 'eventId', p_event_id, 'paidAt', v_now, 'test', TRUE);
END;
$$;

REVOKE ALL ON FUNCTION public.activate_seating_plan_test(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.activate_seating_plan_test(UUID) TO authenticated;

COMMENT ON FUNCTION public.activate_seating_plan_test(UUID) IS
  'Compte test uniquement : active le plan de salle d’un événement sans paiement Bictorys.';
