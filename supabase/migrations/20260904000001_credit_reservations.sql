-- INVORA — Réservation de crédits à la publication (hold jusqu’au claim)
-- Modèle soft : credit_wallets.balance = achetés ; used = invitations.credit_consumed ;
-- held = SUM(GREATEST(credits_reserved - consumed_on_event, 0)) ;
-- available = purchased - used - held
-- Claim sur un événement : OK si held_this >= 1 OU available >= 1

ALTER TABLE public.event_metrics
  ADD COLUMN IF NOT EXISTS credits_reserved INTEGER NOT NULL DEFAULT 0
    CHECK (credits_reserved >= 0);

COMMENT ON COLUMN public.event_metrics.credits_reserved IS
  'Crédits réservés pour cet événement INVITER (1 place = 1 crédit). Le hold diminue à chaque claim.';

-- Consommés (credit_consumed) pour un événement
CREATE OR REPLACE FUNCTION public._credit_consumed_on_event(p_event_id UUID)
RETURNS INTEGER
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::INTEGER
  FROM public.invitations i
  WHERE i.event_id = p_event_id
    AND i.credit_consumed = TRUE;
$$;

-- Hold actif pour un user (réserves non encore consommées)
CREATE OR REPLACE FUNCTION public._credit_held_for_user(p_user_id UUID)
RETURNS INTEGER
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(SUM(
    GREATEST(COALESCE(em.credits_reserved, 0) - public._credit_consumed_on_event(e.id), 0)
  ), 0)::INTEGER
  FROM public.events e
  JOIN public.event_metrics em ON em.event_id = e.id
  WHERE e.organizer_id = p_user_id
    AND e.universe = 'inviter';
$$;

CREATE OR REPLACE FUNCTION public._credit_held_on_event(p_event_id UUID)
RETURNS INTEGER
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT GREATEST(
    COALESCE((SELECT em.credits_reserved FROM public.event_metrics em WHERE em.event_id = p_event_id), 0)
      - public._credit_consumed_on_event(p_event_id),
    0
  )::INTEGER;
$$;

CREATE OR REPLACE FUNCTION public._credit_used_for_user(p_user_id UUID)
RETURNS INTEGER
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::INTEGER
  FROM public.invitations i
  JOIN public.events e ON e.id = i.event_id
  WHERE e.organizer_id = p_user_id
    AND e.universe = 'inviter'
    AND i.credit_consumed = TRUE;
$$;

CREATE OR REPLACE FUNCTION public._credit_available_for_user(p_user_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_balance INTEGER := 0;
  v_used INTEGER := 0;
  v_held INTEGER := 0;
BEGIN
  SELECT COALESCE(cw.balance, 0) INTO v_balance
  FROM public.credit_wallets cw
  WHERE cw.user_id = p_user_id;

  v_used := public._credit_used_for_user(p_user_id);
  v_held := public._credit_held_for_user(p_user_id);

  RETURN GREATEST(v_balance - v_used - v_held, 0);
END;
$$;

CREATE OR REPLACE FUNCTION public.get_credit_wallet_summary()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_balance INTEGER := 0;
  v_used INTEGER := 0;
  v_held INTEGER := 0;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  SELECT COALESCE(cw.balance, 0) INTO v_balance
  FROM public.credit_wallets cw
  WHERE cw.user_id = v_user_id;

  v_used := public._credit_used_for_user(v_user_id);
  v_held := public._credit_held_for_user(v_user_id);

  RETURN jsonb_build_object(
    'purchased', v_balance,
    'used', v_used,
    'reserved', v_held,
    'remaining', GREATEST(v_balance - v_used - v_held, 0)
  );
END;
$$;

-- Réserve (ou augmente) les crédits pour un événement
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

  IF v_amount <= v_current THEN
    -- déjà couvert (ou baisse non demandée ici — utiliser release)
    RETURN jsonb_build_object(
      'ok', true,
      'reserved', v_current,
      'held', GREATEST(v_current - v_consumed, 0),
      'consumed', v_consumed,
      'unchanged', true
    );
  END IF;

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

-- Libère le hold non consommé (reserved → consumed)
CREATE OR REPLACE FUNCTION public.release_event_credit_reservation(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_organizer_id UUID;
  v_universe TEXT;
  v_current INTEGER := 0;
  v_consumed INTEGER := 0;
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
    RETURN jsonb_build_object('ok', true, 'released', 0, 'skipped', true);
  END IF;

  IF v_organizer_id <> v_uid AND NOT public.is_event_administrator(p_event_id, v_uid) THEN
    RAISE EXCEPTION 'access_denied';
  END IF;

  SELECT COALESCE(em.credits_reserved, 0) INTO v_current
  FROM public.event_metrics em
  WHERE em.event_id = p_event_id
  FOR UPDATE;

  v_consumed := public._credit_consumed_on_event(p_event_id);
  v_released := GREATEST(v_current - v_consumed, 0);

  IF v_released <= 0 THEN
    RETURN jsonb_build_object(
      'ok', true,
      'released', 0,
      'reserved', v_current,
      'consumed', v_consumed
    );
  END IF;

  UPDATE public.event_metrics
  SET credits_reserved = v_consumed,
      updated_at = NOW()
  WHERE event_id = p_event_id;

  RETURN jsonb_build_object(
    'ok', true,
    'released', v_released,
    'reserved', v_consumed,
    'consumed', v_consumed,
    'available', public._credit_available_for_user(v_organizer_id)
  );
END;
$$;

-- Consommation au claim : OK si hold de cet event OU crédits libres
CREATE OR REPLACE FUNCTION public.consume_inviter_credit_on_card_generation(
  p_organizer_id UUID,
  p_event_id UUID,
  p_invitation_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv public.invitations%ROWTYPE;
  v_balance INTEGER := 0;
  v_used INTEGER := 0;
  v_held_this INTEGER := 0;
  v_held_total INTEGER := 0;
  v_available_for_claim INTEGER := 0;
BEGIN
  SELECT * INTO v_inv
  FROM public.invitations
  WHERE id = p_invitation_id AND event_id = p_event_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;

  IF v_inv.credit_consumed THEN
    RETURN FALSE;
  END IF;

  SELECT COALESCE(cw.balance, 0) INTO v_balance
  FROM public.credit_wallets cw
  WHERE cw.user_id = p_organizer_id;

  v_used := public._credit_used_for_user(p_organizer_id);
  v_held_this := public._credit_held_on_event(p_event_id);
  v_held_total := public._credit_held_for_user(p_organizer_id);

  -- Crédits libres + hold de CET événement (les holds des autres restent bloqués)
  v_available_for_claim := GREATEST(v_balance - v_used - (v_held_total - v_held_this), 0);

  IF v_available_for_claim < 1 THEN
    RAISE EXCEPTION 'insufficient_credits';
  END IF;

  UPDATE public.invitations
  SET credit_consumed = TRUE
  WHERE id = p_invitation_id;

  INSERT INTO public.credit_transactions (
    user_id,
    tx_type,
    credits,
    balance_after,
    reference_type,
    reference_id,
    metadata
  ) VALUES (
    p_organizer_id,
    'consumption',
    -1,
    public._credit_available_for_user(p_organizer_id),
    'invitation',
    p_invitation_id,
    jsonb_build_object(
      'event_id', p_event_id,
      'from_reservation', v_held_this >= 1
    )
  );

  UPDATE public.event_metrics em
  SET invitations_claimed = COALESCE(em.invitations_claimed, 0) + 1
  WHERE em.event_id = p_event_id;

  RETURN TRUE;
END;
$$;

-- Stats distribution : exposer réserve / hold
CREATE OR REPLACE FUNCTION public.get_inviter_event_distribution_stats(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_organizer_id UUID;
  v_sent INTEGER := 0;
  v_recovered INTEGER := 0;
  v_downloaded INTEGER := 0;
  v_present INTEGER := 0;
  v_balance INTEGER := 0;
  v_used INTEGER := 0;
  v_held INTEGER := 0;
  v_reserved INTEGER := 0;
  v_consumed_event INTEGER := 0;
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

  SELECT
    COUNT(*) FILTER (WHERE i.status IN ('distributed', 'opened', 'claimed', 'scanned')),
    COUNT(*) FILTER (WHERE i.claimed = TRUE OR i.status IN ('claimed', 'scanned')),
    COUNT(*) FILTER (WHERE i.card_downloaded_at IS NOT NULL),
    COUNT(*) FILTER (WHERE i.status = 'scanned' OR i.scanned_at IS NOT NULL)
  INTO v_sent, v_recovered, v_downloaded, v_present
  FROM public.invitations i
  WHERE i.event_id = p_event_id
    AND i.status NOT IN ('cancelled', 'expired');

  SELECT COALESCE(cw.balance, 0) INTO v_balance
  FROM public.credit_wallets cw
  WHERE cw.user_id = v_organizer_id;

  v_used := public._credit_used_for_user(v_organizer_id);
  v_held := public._credit_held_for_user(v_organizer_id);
  v_reserved := COALESCE((SELECT em.credits_reserved FROM public.event_metrics em WHERE em.event_id = p_event_id), 0);
  v_consumed_event := public._credit_consumed_on_event(p_event_id);

  RETURN jsonb_build_object(
    'invitationsSent', v_sent,
    'cardsRecovered', v_recovered,
    'cardsDownloaded', v_downloaded,
    'presentEventDay', v_present,
    'creditsConsumed', v_used,
    'creditsReserved', v_reserved,
    'creditsHeld', GREATEST(v_reserved - v_consumed_event, 0),
    'creditsConsumedOnEvent', v_consumed_event,
    'creditsRemaining', GREATEST(v_balance - v_used - v_held, 0),
    'creditsPurchased', v_balance
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public._credit_consumed_on_event(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public._credit_held_for_user(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public._credit_held_on_event(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public._credit_available_for_user(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_event_credits(UUID, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.release_event_credit_reservation(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_credit_wallet_summary() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_inviter_event_distribution_stats(UUID) TO authenticated;
