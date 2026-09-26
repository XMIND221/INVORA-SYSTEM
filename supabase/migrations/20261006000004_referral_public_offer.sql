-- Offre publique du lien partenaire (/r/CODE) + attribution à la connexion.

CREATE OR REPLACE FUNCTION public.get_public_referral_offer(p_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code TEXT := NULLIF(upper(trim(COALESCE(p_code, ''))), '');
  v_p public.referral_partners%ROWTYPE;
BEGIN
  IF v_code IS NULL THEN
    RETURN jsonb_build_object('valid', FALSE);
  END IF;

  SELECT * INTO v_p
  FROM public.referral_partners
  WHERE upper(code) = v_code AND is_active
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('valid', FALSE, 'code', v_code);
  END IF;

  INSERT INTO public.referral_events (partner_id, client_user_id, kind, metadata)
  VALUES (v_p.id, auth.uid(), 'click', jsonb_build_object('code', v_p.code, 'source', 'public_offer'));

  RETURN jsonb_build_object(
    'valid', TRUE,
    'code', v_p.code,
    'activityName', v_p.activity_name,
    'category', v_p.category,
    'discountFromPct', 5,
    'discountToPct', 10
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.accept_referral_code(p_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_code TEXT := NULLIF(upper(trim(COALESCE(p_code, ''))), '');
  v_p public.referral_partners%ROWTYPE;
  v_attr UUID;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  IF v_code IS NULL THEN RAISE EXCEPTION 'code_required'; END IF;

  SELECT * INTO v_p
  FROM public.referral_partners
  WHERE upper(code) = v_code AND is_active
  LIMIT 1;

  IF NOT FOUND THEN RAISE EXCEPTION 'code_not_found'; END IF;
  IF v_p.user_id = v_user THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'own_code', 'code', v_p.code);
  END IF;

  v_attr := public.referral_ensure_attribution(v_user, v_p.id);

  RETURN jsonb_build_object(
    'ok', TRUE,
    'code', v_p.code,
    'activityName', v_p.activity_name,
    'attributionId', v_attr,
    'locked', TRUE
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_public_referral_offer(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.accept_referral_code(TEXT) TO authenticated;
