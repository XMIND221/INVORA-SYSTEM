-- Colonnes events ajoutées après 20260829000001 (ex. venue_discovery_code)
-- n’avaient plus le GRANT SELECT (liste blanche figée à la migration).
-- Recalcule la liste : tout sauf claim_secret_code.

DO $$
DECLARE
  cols text;
BEGIN
  SELECT string_agg(quote_ident(attname), ', ' ORDER BY attnum)
  INTO cols
  FROM pg_attribute
  WHERE attrelid = 'public.events'::regclass
    AND attnum > 0
    AND NOT attisdropped
    AND attname <> 'claim_secret_code';

  IF cols IS NULL OR length(cols) = 0 THEN
    RAISE EXCEPTION 'events column whitelist empty';
  END IF;

  EXECUTE 'REVOKE SELECT ON public.events FROM PUBLIC, anon, authenticated';
  EXECUTE format('GRANT SELECT (%s) ON public.events TO authenticated', cols);
  EXECUTE format('GRANT SELECT (%s) ON public.events TO anon', cols);
END $$;

NOTIFY pgrst, 'reload schema';
