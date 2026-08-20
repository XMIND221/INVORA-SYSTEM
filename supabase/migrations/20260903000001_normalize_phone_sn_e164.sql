-- SN : 9 chiffres 7x/3x → 221… pour que le claim WhatsApp (+221) matche l’invité saisi en local.

CREATE OR REPLACE FUNCTION public.normalize_phone_e164(p_phone TEXT)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v TEXT;
BEGIN
  v := regexp_replace(coalesce(trim(p_phone), ''), '[^0-9]', '', 'g');
  IF v LIKE '00%' THEN
    v := substr(v, 3);
  END IF;
  IF length(v) < 8 THEN
    RETURN NULLIF(v, '');
  END IF;
  IF length(v) = 9 AND v ~ '^[73][0-9]{8}$' THEN
    RETURN '221' || v;
  END IF;
  IF length(v) = 10 AND v ~ '^0[73][0-9]{8}$' THEN
    RETURN '221' || substr(v, 2);
  END IF;
  RETURN v;
END;
$$;
