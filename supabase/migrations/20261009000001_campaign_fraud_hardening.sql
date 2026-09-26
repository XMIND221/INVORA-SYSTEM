-- Campagne QA 2026-09-08 : téléphone vide → 23502, freeze callable par tout
-- authenticated, admin parrainage STABLE + INSERT audit → 405 au lieu de access_denied.

CREATE OR REPLACE FUNCTION public.log_claim_lookup_attempt(
  p_event_id UUID,
  p_phone_norm TEXT,
  p_device_id TEXT DEFAULT NULL,
  p_challenge_created BOOLEAN DEFAULT FALSE
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
  v_phone TEXT := NULLIF(trim(COALESCE(p_phone_norm, '')), '');
BEGIN
  IF v_phone IS NULL THEN
    RETURN NULL;
  END IF;
  INSERT INTO public.claim_lookup_attempts (event_id, phone_norm, device_id, challenge_created)
  VALUES (p_event_id, v_phone, p_device_id, p_challenge_created)
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

DO $$
DECLARE
  def TEXT;
BEGIN
  def := pg_get_functiondef('public.claim_inviter_guest_access(text, text, text, text)'::regprocedure);
  IF def IS NULL THEN
    RAISE EXCEPTION 'claim_inviter_guest_access introuvable';
  END IF;
  def := replace(def, 'CREATE FUNCTION', 'CREATE OR REPLACE FUNCTION');
  IF position('IF v_norm IS NULL OR length(v_norm) < 8 THEN' in def) = 0 THEN
    def := replace(
      def,
      'IF length(v_norm) < 8 THEN',
      'IF v_norm IS NULL OR length(v_norm) < 8 THEN'
    );
    IF position('IF v_norm IS NULL OR length(v_norm) < 8 THEN' in def) = 0 THEN
      RAISE EXCEPTION 'garde invalid_phone introuvable dans claim_inviter_guest_access';
    END IF;
    EXECUTE def;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.assert_permission(p_permission TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.user_has_permission(p_permission) THEN
    BEGIN
      PERFORM public.log_security_event('access_denied', jsonb_build_object('permission', p_permission));
    EXCEPTION
      WHEN read_only_sql_transaction THEN
        NULL;
      WHEN OTHERS THEN
        NULL;
    END;
    RAISE EXCEPTION 'access_denied';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.freeze_finance_settlement(UUID) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.freeze_finance_settlement(UUID) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.freeze_finance_settlement(UUID) TO service_role;

COMMENT ON FUNCTION public.freeze_finance_settlement(UUID) IS
  'Règlement interne — service_role / webhooks uniquement. Pas un RPC visiteur.';
