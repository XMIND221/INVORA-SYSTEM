-- FALCON établissement : 2000 FCFA / 1 crédit (pas 2). Idempotent si 20260926000001 déjà appliquée.

CREATE OR REPLACE FUNCTION public.scanner_seat_tariff(p_is_venue BOOLEAN)
RETURNS TABLE (amount_fcfa INTEGER, credits INTEGER)
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT
    CASE WHEN coalesce(p_is_venue, FALSE) THEN 2000 ELSE 1000 END,
    1;
$$;

COMMENT ON FUNCTION public.scanner_seat_tariff IS
  'Tarif siège scanner : FALCON établissement 2000 FCFA / 1 crédit ; Sécurité événement 1000 FCFA / 1 crédit.';
