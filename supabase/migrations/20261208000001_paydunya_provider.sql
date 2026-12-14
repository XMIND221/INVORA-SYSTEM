-- Prestataire PayDunya. N’active aucun paiement : la ligne doit exister
-- avant que PAYMENT_PROVIDER=paydunya, à cause de la clé étrangère
-- payment_attempts.provider_id et webhook_events.provider_id.

INSERT INTO public.payment_providers (id, display_name, provider_type, phase, config)
VALUES (
  'paydunya',
  'PayDunya',
  'aggregator',
  1,
  '{"adapter":"paydunya","mode":"sandbox"}'::JSONB
)
ON CONFLICT (id) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  is_active = TRUE,
  config = EXCLUDED.config;
