-- Prestataire Bictorys, bac à sable. La ligne doit exister avant un checkout,
-- à cause de la clé étrangère payment_attempts.provider_id.

INSERT INTO public.payment_providers (id, display_name, provider_type, phase, config)
VALUES (
  'bictorys',
  'Bictorys',
  'aggregator',
  1,
  '{"adapter":"bictorys","mode":"test"}'::JSONB
)
ON CONFLICT (id) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  is_active = TRUE,
  config = EXCLUDED.config;
