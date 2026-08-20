-- INVITER · code secret événement pour réclamation Mother Card

ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS claim_secret_code TEXT;

CREATE OR REPLACE FUNCTION public.generate_event_claim_secret()
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
$$;

CREATE OR REPLACE FUNCTION public.ensure_event_claim_secret(p_event_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code TEXT;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;

  IF NOT (
    public.is_event_organizer(p_event_id)
    OR public.is_event_administrator(p_event_id)
    OR public.has_event_role(p_event_id, ARRAY['owner', 'organizer', 'staff'])
  ) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  SELECT claim_secret_code INTO v_code
  FROM public.events
  WHERE id = p_event_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'event_not_found';
  END IF;

  IF v_code IS NOT NULL AND length(trim(v_code)) >= 4 THEN
    RETURN trim(v_code);
  END IF;

  v_code := public.generate_event_claim_secret();

  UPDATE public.events
  SET claim_secret_code = v_code, updated_at = NOW()
  WHERE id = p_event_id;

  RETURN v_code;
END;
$$;

CREATE OR REPLACE FUNCTION public.publish_experience(p_event_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;
  IF NOT public.is_event_organizer(p_event_id) THEN RAISE EXCEPTION 'forbidden'; END IF;

  UPDATE public.events
  SET
    status = 'published',
    published_at = COALESCE(published_at, NOW()),
    claim_secret_code = COALESCE(claim_secret_code, public.generate_event_claim_secret()),
    updated_at = NOW()
  WHERE id = p_event_id AND status IN ('draft', 'scheduled');

  IF NOT FOUND THEN
    RAISE EXCEPTION 'invalid_status_transition';
  END IF;

  PERFORM public.log_event_audit('experience_published', p_event_id, '{}'::JSONB);
  RETURN p_event_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.ensure_event_claim_secret(UUID) TO authenticated;
