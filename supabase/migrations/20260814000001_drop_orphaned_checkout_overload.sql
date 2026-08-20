-- Phase 4 (paiement) — gap découvert en cartographiant le checkout existant
-- avant d'y brancher PayTech.
--
-- initiate_vendre_checkout a été durci en 20250622000001_harden_checkout.sql
-- par l'ajout d'un 8e paramètre (p_device_id), avec limitation de débit et
-- validation du téléphone. Mais l'ancienne signature à 7 paramètres
-- (20250601000010_payments_checkout_engine.sql:253-307, sans aucune de ces
-- protections) n'a jamais été supprimée : PostgreSQL traite un nombre
-- d'arguments différent comme une fonction distincte, pas un remplacement.
-- Son GRANT EXECUTE ... TO anon, authenticated tient toujours. Les deux
-- versions coexistent donc aujourd'hui, et un appel omettant p_device_id
-- contourne silencieusement la limitation de débit et la validation
-- téléphone ajoutées par le durcissement.
--
-- Le nouveau parcours de paiement de cette phase (Edge Function
-- ticket-purchase-initiate) appelle systématiquement la version à 8
-- paramètres. Cette migration supprime l'ancienne surcharge non protégée
-- pour qu'aucun appel direct ne puisse plus la contourner.

DROP FUNCTION IF EXISTS public.initiate_vendre_checkout(UUID, UUID, INTEGER, TEXT, TEXT, TEXT, TEXT);
