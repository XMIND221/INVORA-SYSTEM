-- Grille INVITER : toute la quantité prend le prix de sa ligne,
-- et la facture monte à chaque crédit ajouté.

CREATE OR REPLACE FUNCTION public.inviter_unit_price_for_quantity(p_quantity INTEGER)
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_quantity IS NULL OR p_quantity < 1 THEN 0
    WHEN p_quantity >= 501 THEN 862
    WHEN p_quantity >= 301 THEN 863
    WHEN p_quantity >= 151 THEN 865
    WHEN p_quantity >= 100 THEN 870
    WHEN p_quantity >= 31 THEN 875
    WHEN p_quantity >= 16 THEN 900
    ELSE 950
  END;
$$;

UPDATE public.pricing_versions
SET grid = jsonb_set(
  grid,
  '{tiers}',
  jsonb_build_array(
    jsonb_build_object('min', 1, 'max', 15, 'unitFcfa', 950),
    jsonb_build_object('min', 16, 'max', 30, 'unitFcfa', 900),
    jsonb_build_object('min', 31, 'max', 99, 'unitFcfa', 875),
    jsonb_build_object('min', 100, 'max', 150, 'unitFcfa', 870),
    jsonb_build_object('min', 151, 'max', 300, 'unitFcfa', 865),
    jsonb_build_object('min', 301, 'max', 500, 'unitFcfa', 863),
    jsonb_build_object('min', 501, 'max', NULL, 'unitFcfa', 862)
  )
)
WHERE version_code = 'inviter-v2';

UPDATE public.credit_packs SET
  price_fcfa = public.inviter_total(credits),
  updated_at = NOW()
WHERE is_active = TRUE;
