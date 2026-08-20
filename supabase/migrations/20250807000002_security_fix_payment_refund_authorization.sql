-- SECURITY FIX (Phase 1B, critique #2) — create_payment_refund sans autorisation
--
-- Problème constaté par audit :
-- `create_payment_refund(p_payment_id, ...)` (définie dans
-- 20250601000010_payments_checkout_engine.sql) était accordée à
-- `authenticated` sans jamais vérifier que l'appelant est propriétaire de
-- l'événement lié au paiement, ni admin plateforme. N'importe quel
-- utilisateur authentifié pouvait rembourser N'IMPORTE QUEL paiement `paid`
-- du système en connaissant/devinant son UUID. Le paramètre
-- `p_requested_by UUID DEFAULT auth.uid()` était en plus falsifiable par
-- l'appelant, compromettant la traçabilité de la demande.
--
-- Vérification propriétaire/organisateur/admin/partenaire/visiteur :
-- - propriétaire du paiement (acheteur) : `transactions.user_id`
-- - organisateur : `events.organizer_id = auth.uid()` OU
--   `has_event_role(event_id, ['owner','organizer'])`
-- - administrateur : `user_has_permission('admin.global')`
-- - partenaire / visiteur simple : AUCUN de ces rôles ne doit pouvoir
--   déclencher un remboursement — seuls acheteur (demande), organisateur et
--   admin (traitement) sont légitimes ici. Un remboursement est une action
--   organisateur/admin ; l'acheteur seul n'a pas d'usage métier documenté
--   pour se rembourser lui-même sans validation — il n'est donc PAS
--   autorisé non plus par ce correctif (aligné sur l'absence de tout appel
--   client à ce RPC en dehors d'un flux organisateur/admin dans le code
--   actuel : src/services/payment.service.ts:requestRefund).
--
-- Correctif : ajout du contrôle d'autorisation AVANT toute lecture/écriture
-- sensible, suppression de la confiance dans p_requested_by (remplacé par
-- auth.uid() en dur), messages d'erreur explicites distincts par cas.

CREATE OR REPLACE FUNCTION public.create_payment_refund(
  p_payment_id UUID,
  p_amount_fcfa INTEGER,
  p_reason TEXT DEFAULT NULL,
  p_is_partial BOOLEAN DEFAULT FALSE,
  p_requested_by UUID DEFAULT NULL -- conservé pour compat de signature, ignoré (voir plus bas)
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_payment public.payments%ROWTYPE;
  v_event_id UUID;
  v_organizer_id UUID;
  v_refund_id UUID;
  v_caller UUID := auth.uid();
BEGIN
  IF v_caller IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;

  SELECT * INTO v_payment FROM public.payments WHERE id = p_payment_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'payment_not_found';
  END IF;

  SELECT t.event_id, e.organizer_id INTO v_event_id, v_organizer_id
  FROM public.transactions t
  JOIN public.events e ON e.id = t.event_id
  WHERE t.id = v_payment.transaction_id;

  IF v_event_id IS NULL THEN
    RAISE EXCEPTION 'payment_event_not_found';
  END IF;

  IF v_organizer_id IS DISTINCT FROM v_caller
     AND NOT public.has_event_role(v_event_id, ARRAY['owner', 'organizer'])
     AND NOT public.user_has_permission('admin.global') THEN
    RAISE EXCEPTION 'forbidden_refund_not_owner_organizer_or_admin';
  END IF;

  IF v_payment.payment_status <> 'paid' THEN
    RAISE EXCEPTION 'payment_not_refundable';
  END IF;
  IF p_amount_fcfa > v_payment.amount_fcfa THEN
    RAISE EXCEPTION 'refund_exceeds_payment';
  END IF;

  INSERT INTO public.refunds (
    payment_id, transaction_id, amount_fcfa, reason, is_partial, requested_by, status
  ) VALUES (
    p_payment_id, v_payment.transaction_id, p_amount_fcfa, p_reason, p_is_partial, v_caller, 'pending'
  )
  RETURNING id INTO v_refund_id;

  UPDATE public.payments SET payment_status = CASE WHEN p_is_partial THEN payment_status ELSE 'refunded' END
  WHERE id = p_payment_id;

  UPDATE public.transactions SET payment_status = 'refunded' WHERE id = v_payment.transaction_id AND NOT p_is_partial;

  PERFORM public.log_payment_audit(
    'refund_requested', v_payment.transaction_id, v_payment.payment_attempt_id,
    v_payment.provider, NULL, v_caller, p_amount_fcfa, 'refunded'::public.payment_status,
    NULL, jsonb_build_object('refund_id', v_refund_id, 'reason', p_reason)
  );

  RETURN v_refund_id;
END;
$$;

-- Le GRANT existant (TO authenticated) reste inchangé : la vérification se
-- fait désormais à l'intérieur de la fonction, ce qui permet de garder des
-- messages d'erreur explicites (forbidden_refund_not_owner_organizer_or_admin)
-- plutôt qu'un simple refus d'exécution au niveau du GRANT.
