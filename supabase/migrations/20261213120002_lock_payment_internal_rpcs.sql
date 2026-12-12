-- =============================================================================
-- Faille : fonctions internes de paiement exécutables par les utilisateurs.
--
-- Un utilisateur connecté pouvait appeler process_paytech_credit_webhook
-- (ou process_payment_webhook) avec sa propre ref_command et un montant NULL :
-- sa transaction passait « completed » sans payer (crédits, plan de salle,
-- packs de messages, billets). Les fonctions referral_* étaient même ouvertes
-- à anon.
--
-- Seuls les webhooks (clé service_role) et des fonctions SECURITY DEFINER
-- (exécutées en tant que propriétaire) les appellent : on retire le droit
-- d'exécution à PUBLIC, anon et authenticated, on le garde pour service_role.
-- =============================================================================

REVOKE ALL ON FUNCTION public.process_paytech_credit_webhook(text, text, text, text, integer, jsonb, boolean) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.process_payment_webhook(text, text, text, uuid, integer, text, jsonb, boolean) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_credit_payment_checkout(uuid, text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.mark_seating_config_paid(uuid, uuid, timestamp with time zone) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.referral_settle_credit_purchase(public.payment_transactions) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.referral_cancel_credit_purchase(uuid) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.process_paytech_credit_webhook(text, text, text, text, integer, jsonb, boolean) TO service_role;
GRANT EXECUTE ON FUNCTION public.process_payment_webhook(text, text, text, uuid, integer, text, jsonb, boolean) TO service_role;
GRANT EXECUTE ON FUNCTION public.update_credit_payment_checkout(uuid, text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.mark_seating_config_paid(uuid, uuid, timestamp with time zone) TO service_role;
GRANT EXECUTE ON FUNCTION public.referral_settle_credit_purchase(public.payment_transactions) TO service_role;
GRANT EXECUTE ON FUNCTION public.referral_cancel_credit_purchase(uuid) TO service_role;
