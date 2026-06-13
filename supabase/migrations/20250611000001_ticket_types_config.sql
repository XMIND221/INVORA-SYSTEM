-- Hub Billets VENDRE — période de vente, accès inclus, ordre d'affichage
ALTER TABLE public.ticket_types
  ADD COLUMN IF NOT EXISTS sale_starts_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS sale_ends_at   TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS benefits       JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS sort_order     INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW();

COMMENT ON COLUMN public.ticket_types.benefits IS 'Accès inclus [{ "id", "label", "included" }]';
