-- Code Parrainage officiel INVORA : INV-PAR-XXXX-YYYY
-- Aléatoire, alphabet sans ambiguïté, clé de contrôle, plus de TRAITEUR1.

CREATE OR REPLACE FUNCTION public.referral_code_alphabet()
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
$$;

CREATE OR REPLACE FUNCTION public.referral_normalize_code(p_code TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT NULLIF(upper(regexp_replace(trim(COALESCE(p_code, '')), '[^A-Z0-9]', '', 'g')), '');
$$;

CREATE OR REPLACE FUNCTION public.referral_is_official_code(p_norm TEXT)
RETURNS BOOLEAN
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT COALESCE(p_norm, '') LIKE 'INVPAR%' AND char_length(COALESCE(p_norm, '')) = 14;
$$;

CREATE OR REPLACE FUNCTION public.referral_code_checksum_ok(p_norm TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v_alpha TEXT := public.referral_code_alphabet();
  v_payload TEXT;
  v_sum INTEGER := 0;
  v_i INTEGER;
  v_ch TEXT;
  v_idx INTEGER;
  v_expect TEXT;
BEGIN
  IF NOT public.referral_is_official_code(p_norm) THEN
    RETURN FALSE;
  END IF;

  v_payload := substr(p_norm, 7, 8);
  FOR v_i IN 1..7 LOOP
    v_ch := substr(v_payload, v_i, 1);
    v_idx := position(v_ch IN v_alpha);
    IF v_idx < 1 THEN
      RETURN FALSE;
    END IF;
    v_sum := v_sum + v_i * (v_idx - 1);
  END LOOP;

  v_expect := substr(v_alpha, (v_sum % 32) + 1, 1);
  RETURN substr(v_payload, 8, 1) = v_expect;
END;
$$;

CREATE OR REPLACE FUNCTION public.referral_format_official_code(p_payload8 TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT 'INV-PAR-' || substr(p_payload8, 1, 4) || '-' || substr(p_payload8, 5, 4);
$$;

CREATE OR REPLACE FUNCTION public.referral_issue_code(p_category public.referral_category)
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  v_alpha TEXT := public.referral_code_alphabet();
  v_bytes BYTEA;
  v_payload TEXT;
  v_sum INTEGER;
  v_i INTEGER;
  v_idx INTEGER;
  v_check TEXT;
  v_code TEXT;
  v_guard INTEGER := 0;
BEGIN
  LOOP
    v_guard := v_guard + 1;
    IF v_guard > 32 THEN
      RAISE EXCEPTION 'referral_code_issue_failed';
    END IF;

    v_bytes := decode(replace(gen_random_uuid()::TEXT || gen_random_uuid()::TEXT, '-', ''), 'hex');
    v_payload := '';
    v_sum := 0;

    FOR v_i IN 0..6 LOOP
      v_idx := get_byte(v_bytes, v_i) % 32;
      v_payload := v_payload || substr(v_alpha, v_idx + 1, 1);
      v_sum := v_sum + (v_i + 1) * v_idx;
    END LOOP;

    v_check := substr(v_alpha, (v_sum % 32) + 1, 1);
    v_code := public.referral_format_official_code(v_payload || v_check);

    EXIT WHEN NOT EXISTS (
      SELECT 1
      FROM public.referral_partners
      WHERE public.referral_normalize_code(code) = public.referral_normalize_code(v_code)
    );
  END LOOP;

  RETURN v_code;
END;
$$;

CREATE OR REPLACE FUNCTION public.referral_lookup_partner(p_code TEXT)
RETURNS public.referral_partners
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_norm TEXT := public.referral_normalize_code(p_code);
  v_p public.referral_partners%ROWTYPE;
BEGIN
  IF v_norm IS NULL THEN
    RETURN NULL;
  END IF;

  IF public.referral_is_official_code(v_norm)
     AND NOT public.referral_code_checksum_ok(v_norm) THEN
    RETURN NULL;
  END IF;

  SELECT * INTO v_p
  FROM public.referral_partners
  WHERE public.referral_normalize_code(code) = v_norm
    AND is_active
  LIMIT 1;

  RETURN v_p;
END;
$$;

DROP INDEX IF EXISTS public.idx_referral_partners_code_upper;
CREATE UNIQUE INDEX IF NOT EXISTS idx_referral_partners_code_norm
  ON public.referral_partners (public.referral_normalize_code(code));

CREATE OR REPLACE FUNCTION public.quote_referral_credit_purchase(
  p_quantity INTEGER,
  p_referral_code TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_qty INTEGER := GREATEST(COALESCE(p_quantity, 0), 0);
  v_catalog INTEGER;
  v_disc_bps INTEGER := 0;
  v_comm_bps INTEGER := 0;
  v_discount INTEGER := 0;
  v_commission INTEGER := 0;
  v_paid INTEGER;
  v_partner public.referral_partners%ROWTYPE;
  v_attr public.referral_attributions%ROWTYPE;
  v_user UUID := auth.uid();
  v_code TEXT := NULLIF(trim(COALESCE(p_referral_code, '')), '');
BEGIN
  v_catalog := public.inviter_total(v_qty);

  IF v_user IS NOT NULL THEN
    SELECT * INTO v_attr
    FROM public.referral_attributions
    WHERE client_user_id = v_user
      AND status = 'active'
      AND ends_at > NOW()
    LIMIT 1;

    IF FOUND THEN
      SELECT * INTO v_partner FROM public.referral_partners WHERE id = v_attr.partner_id AND is_active;
    ELSIF v_code IS NOT NULL THEN
      v_partner := public.referral_lookup_partner(v_code);
    END IF;

    IF v_partner.id IS NOT NULL AND v_partner.user_id = v_user THEN
      v_partner.id := NULL;
      v_partner.code := NULL;
    END IF;
  ELSIF v_code IS NOT NULL THEN
    v_partner := public.referral_lookup_partner(v_code);
  END IF;

  IF v_partner.id IS NOT NULL AND v_qty >= 1 THEN
    v_disc_bps := public.referral_discount_bps(v_qty);
    v_comm_bps := public.referral_commission_bps(v_qty);
    v_discount := (v_catalog * v_disc_bps) / 10000;
    v_commission := (v_catalog * v_comm_bps) / 10000;
  END IF;

  v_paid := v_catalog - v_discount;

  RETURN jsonb_build_object(
    'quantity', v_qty,
    'unitPriceFcfa', public.inviter_unit_price_for_quantity(v_qty),
    'catalogFcfa', v_catalog,
    'discountBps', v_disc_bps,
    'discountFcfa', v_discount,
    'paidFcfa', v_paid,
    'commissionBps', v_comm_bps,
    'commissionFcfa', v_commission,
    'marginFcfa', v_paid - v_commission,
    'partnerId', v_partner.id,
    'partnerCode', v_partner.code,
    'locked', v_attr.id IS NOT NULL
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.get_public_referral_offer(p_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_p public.referral_partners%ROWTYPE;
BEGIN
  IF NULLIF(trim(COALESCE(p_code, '')), '') IS NULL THEN
    RETURN jsonb_build_object('valid', FALSE);
  END IF;

  v_p := public.referral_lookup_partner(p_code);
  IF v_p.id IS NULL THEN
    RETURN jsonb_build_object('valid', FALSE);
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
  v_p public.referral_partners%ROWTYPE;
  v_attr UUID;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  IF NULLIF(trim(COALESCE(p_code, '')), '') IS NULL THEN RAISE EXCEPTION 'code_required'; END IF;

  v_p := public.referral_lookup_partner(p_code);
  IF v_p.id IS NULL THEN RAISE EXCEPTION 'code_not_found'; END IF;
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

CREATE OR REPLACE FUNCTION public.record_referral_click(p_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_p public.referral_partners%ROWTYPE;
BEGIN
  v_p := public.referral_lookup_partner(p_code);
  IF v_p.id IS NULL THEN RAISE EXCEPTION 'code_not_found'; END IF;

  INSERT INTO public.referral_events (partner_id, client_user_id, kind, metadata)
  VALUES (v_p.id, auth.uid(), 'click', jsonb_build_object('code', v_p.code));

  RETURN jsonb_build_object('ok', TRUE, 'code', v_p.code);
END;
$$;

DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT id, category
    FROM public.referral_partners
    WHERE NOT public.referral_is_official_code(public.referral_normalize_code(code))
       OR NOT public.referral_code_checksum_ok(public.referral_normalize_code(code))
  LOOP
    UPDATE public.referral_partners
    SET code = public.referral_issue_code(r.category)
    WHERE id = r.id;
  END LOOP;
END
$$;
