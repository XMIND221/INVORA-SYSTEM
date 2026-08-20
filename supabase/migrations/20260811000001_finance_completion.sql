-- PROMPT 5 — Finalisation du système financier INVORA
--
-- Constat de lecture du code existant (aucune invention de frais) :
--  * PayTech est réellement intégré (supabase/functions/_shared/credit-payments/
--    paytech-provider.ts, payments-paytech-webhook) mais UNIQUEMENT pour
--    l'achat de crédits INVORA. L'achat de billets/pass passe par le moteur
--    multi-provider générique (payment-webhook-processor + payment_providers :
--    wave/orange_money/free_money/stripe/card…), dont le webhook normalisé
--    (NormalizedWebhookEvent, supabase/functions/_shared/payment-adapters/
--    types.ts) ne transporte AUCUN champ de frais prestataire. Aucun provider
--    actuellement branché sur le paiement de billets ne renvoie de frais
--    exploitable. paytech_fee_fcfa reste donc NULL tant qu'aucune intégration
--    réelle ne le fournit (déjà la décision prise au Prompt 1, confirmée
--    correcte ici — non modifiée).
--  * confirm_payment_attempt (20250601000020) est déjà idempotent (verrou
--    FOR UPDATE + retour immédiat si déjà 'paid'), vérifie déjà le montant
--    serveur contre le montant reçu (amount_mismatch), et webhook_events a
--    déjà une contrainte UNIQUE (provider_id, provider_event_id). Rien à
--    modifier ici — déjà conforme aux sections 9/11/21/22/27.
--  * create_ticket_checkout (Prompt 1, durci Prompt 4) résout déjà le prix
--    depuis ticket_types en base, jamais depuis le client — déjà conforme
--    à la section 8.
--
-- Deux failles financières réelles trouvées et corrigées ici :
--
--  1) create_payment_refund (durci pour l'autorisation au Phase 1B, fichier
--     20250807000002) ne mettait à jour QUE payments/transactions. Ni
--     tickets.payment_status, ni finance_settlements.payment_status
--     n'étaient jamais repassés à 'refunded'. Conséquence concrète : la
--     protection Wallet/scanner ajoutée au Prompt 3 (qui lit
--     tickets.payment_status) ne se déclenchait jamais pour un vrai
--     remboursement, et le solde/les ventes du professionnel (qui filtrent
--     finance_settlements.payment_status = 'paid') continuaient de compter
--     la vente remboursée comme valide — contraire à la section 15.
--
--  2) get_organizer_sales_summary ne filtrait pas du tout par
--     payment_status : une vente remboursée gonflait le chiffre d'affaires
--     et le montant net affichés au professionnel.

-- ─────────────────────────────────────────────────────────────────────────
-- 1) create_payment_refund — même signature que la version durcie Phase 1B.
--    Propage le remboursement aux billets et au règlement figé.
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.create_payment_refund(
  p_payment_id UUID,
  p_amount_fcfa INTEGER,
  p_reason TEXT DEFAULT NULL,
  p_is_partial BOOLEAN DEFAULT FALSE,
  p_requested_by UUID DEFAULT NULL -- ignoré, conservé pour compat de signature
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

  -- Un remboursement total invalide réellement l'accès (Prompt 3/4/5) : le
  -- billet ne doit plus jamais être scannable ni afficher un QR utilisable.
  IF NOT p_is_partial THEN
    UPDATE public.tickets SET payment_status = 'refunded'
    WHERE transaction_id = v_payment.transaction_id;

    -- Le montant figé (gross/commission/net) n'est jamais réécrit — seul le
    -- statut change, pour que la vente sorte des totaux "payé" du
    -- professionnel sans perdre la trace historique du montant d'origine.
    UPDATE public.finance_settlements SET payment_status = 'refunded'
    WHERE transaction_id = v_payment.transaction_id;
  END IF;

  PERFORM public.log_payment_audit(
    'refund_requested', v_payment.transaction_id, v_payment.payment_attempt_id,
    v_payment.provider, NULL, v_caller, p_amount_fcfa, 'refunded'::public.payment_status,
    NULL, jsonb_build_object('refund_id', v_refund_id, 'reason', p_reason)
  );

  RETURN v_refund_id;
END;
$$;

COMMENT ON FUNCTION public.create_payment_refund IS
  'Prompt 5 — propage désormais le remboursement à tickets.payment_status et finance_settlements.payment_status (jamais les montants figés), pour que Wallet/scanner/solde professionnel reflètent réellement le remboursement.';

-- ─────────────────────────────────────────────────────────────────────────
-- 2) get_organizer_sales_summary — même signature, exclut les ventes
--    remboursées des totaux "réels" et expose un récapitulatif distinct.
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.get_organizer_sales_summary(
  p_from TIMESTAMPTZ DEFAULT (NOW() - INTERVAL '30 days'),
  p_to TIMESTAMPTZ DEFAULT NOW()
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_row RECORD;
  v_plan public.professional_plans;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;

  v_plan := public.get_organizer_plan(v_uid);

  SELECT
    COUNT(*) FILTER (WHERE fs.payment_status = 'paid')::INTEGER AS ticket_count,
    COUNT(*) FILTER (WHERE fs.payment_status = 'paid' AND tt.product_kind = 'billet')::INTEGER AS billet_count,
    COUNT(*) FILTER (WHERE fs.payment_status = 'paid' AND tt.product_kind = 'pass')::INTEGER AS pass_count,
    COALESCE(SUM(fs.gross_fcfa) FILTER (WHERE fs.payment_status = 'paid'), 0)::INTEGER AS gross_sales_fcfa,
    COALESCE(SUM(fs.ticket_price_fcfa) FILTER (WHERE fs.payment_status = 'paid'), 0)::INTEGER AS ticket_price_total_fcfa,
    COALESCE(SUM(fs.visitor_fee_fcfa) FILTER (WHERE fs.payment_status = 'paid'), 0)::INTEGER AS visitor_fee_total_fcfa,
    COALESCE(SUM(fs.invora_commission_fcfa) FILTER (WHERE fs.payment_status = 'paid'), 0)::INTEGER AS invora_commission_total_fcfa,
    COALESCE(SUM(fs.paytech_fee_fcfa) FILTER (WHERE fs.payment_status = 'paid'), 0)::INTEGER AS paytech_fee_total_fcfa,
    COUNT(*) FILTER (WHERE fs.payment_status = 'paid' AND fs.paytech_fee_fcfa IS NULL)::INTEGER AS paytech_fee_missing_count,
    COALESCE(SUM(fs.venue_amount_fcfa) FILTER (WHERE fs.payment_status = 'paid'), 0)::INTEGER AS net_amount_fcfa,
    COUNT(*) FILTER (WHERE fs.payment_status = 'refunded')::INTEGER AS refunded_count,
    COALESCE(SUM(fs.gross_fcfa) FILTER (WHERE fs.payment_status = 'refunded'), 0)::INTEGER AS refunded_amount_fcfa
  INTO v_row
  FROM public.finance_settlements fs
  JOIN public.events e ON e.id = fs.event_id
  LEFT JOIN public.transactions tx ON tx.id = fs.transaction_id
  LEFT JOIN public.ticket_types tt ON tt.id = tx.ticket_type_id
  WHERE e.organizer_id = v_uid
    AND fs.universe = 'vendre'
    AND fs.frozen_at BETWEEN p_from AND p_to;

  RETURN jsonb_build_object(
    'planCode', v_plan.code,
    'planLabel', v_plan.label,
    'monthlyPriceFcfa', v_plan.monthly_price_fcfa,
    'commissionRate', v_plan.commission_rate,
    'periodFrom', p_from,
    'periodTo', p_to,
    'ticketCount', v_row.ticket_count,
    'billetCount', v_row.billet_count,
    'passCount', v_row.pass_count,
    'grossSalesFcfa', v_row.gross_sales_fcfa,
    'ticketPriceTotalFcfa', v_row.ticket_price_total_fcfa,
    'visitorFeeTotalFcfa', v_row.visitor_fee_total_fcfa,
    'invoraCommissionTotalFcfa', v_row.invora_commission_total_fcfa,
    'paytechFeeTotalFcfa', v_row.paytech_fee_total_fcfa,
    'paytechFeeMissingCount', v_row.paytech_fee_missing_count,
    'netAmountFcfa', v_row.net_amount_fcfa,
    'refundedCount', v_row.refunded_count,
    'refundedAmountFcfa', v_row.refunded_amount_fcfa,
    'currency', 'XOF'
  );
END;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 3) Statuts d'abonnement professionnel — élargit le CHECK existant.
--    Règle définie ici (aucune ne préexistait) : un abonnement non 'active'
--    fait retomber get_organizer_plan() sur le tarif Starter par défaut
--    (déjà son comportement — COALESCE vers 'starter' si aucune ligne
--    'active' trouvée). Aucune vente n'est bloquée pour ce seul motif : la
--    formule Starter reste vendable sans abonnement actif, conformément à
--    "pas de formule gratuite mais Starter reste le plancher". Les données
--    de l'abonnement ne sont jamais supprimées, seul le statut change.
-- ─────────────────────────────────────────────────────────────────────────

ALTER TABLE public.organizer_subscriptions DROP CONSTRAINT IF EXISTS organizer_subscriptions_status_check;
ALTER TABLE public.organizer_subscriptions
  ADD CONSTRAINT organizer_subscriptions_status_check
  CHECK (status IN ('active', 'past_due', 'cancelled', 'expired', 'inactive'));

CREATE OR REPLACE FUNCTION public.set_organizer_subscription_status(
  p_organizer_id UUID,
  p_status TEXT
)
RETURNS public.organizer_subscriptions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.organizer_subscriptions;
BEGIN
  PERFORM public.assert_permission('admin.global');

  IF p_status NOT IN ('active', 'past_due', 'cancelled', 'expired', 'inactive') THEN
    RAISE EXCEPTION 'invalid_subscription_status';
  END IF;

  UPDATE public.organizer_subscriptions
  SET status = p_status, updated_at = NOW()
  WHERE organizer_id = p_organizer_id
  RETURNING * INTO v_row;

  IF NOT FOUND THEN RAISE EXCEPTION 'subscription_not_found'; END IF;

  PERFORM public.log_payment_audit(
    'organizer_subscription_status_changed', NULL, NULL, NULL, NULL,
    p_organizer_id, NULL, NULL, NULL, jsonb_build_object('status', p_status)
  );

  RETURN v_row;
END;
$$;

GRANT EXECUTE ON FUNCTION public.set_organizer_subscription_status(UUID, TEXT) TO authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- 4) get_admin_finance_overview — vue d'ensemble plateforme, filtrable.
--    Réutilise finance_settlements comme seule source de vérité (déjà
--    utilisé par tous les tableaux de bord organisateur existants).
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.get_admin_finance_overview(
  p_from TIMESTAMPTZ DEFAULT (NOW() - INTERVAL '30 days'),
  p_to TIMESTAMPTZ DEFAULT NOW(),
  p_organizer_id UUID DEFAULT NULL,
  p_status TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_settled RECORD;
  v_pending_count INTEGER;
  v_failed_count INTEGER;
BEGIN
  PERFORM public.assert_permission('admin.global');

  IF p_status IS NOT NULL AND p_status NOT IN ('paid', 'refunded') THEN
    RAISE EXCEPTION 'invalid_status_filter';
  END IF;

  SELECT
    COUNT(*) FILTER (WHERE fs.payment_status = 'paid')::INTEGER AS volume,
    COALESCE(SUM(fs.gross_fcfa) FILTER (WHERE fs.payment_status = 'paid'), 0)::INTEGER AS gross_fcfa,
    COALESCE(SUM(fs.visitor_fee_fcfa) FILTER (WHERE fs.payment_status = 'paid'), 0)::INTEGER AS visitor_fee_fcfa,
    COALESCE(SUM(fs.invora_commission_fcfa) FILTER (WHERE fs.payment_status = 'paid'), 0)::INTEGER AS commission_fcfa,
    COALESCE(SUM(fs.paytech_fee_fcfa) FILTER (WHERE fs.payment_status = 'paid'), 0)::INTEGER AS paytech_fee_fcfa,
    COALESCE(SUM(fs.venue_amount_fcfa) FILTER (WHERE fs.payment_status = 'paid'), 0)::INTEGER AS amount_due_professionals_fcfa,
    COUNT(*) FILTER (WHERE fs.payment_status = 'refunded')::INTEGER AS refunded_count,
    COALESCE(SUM(fs.gross_fcfa) FILTER (WHERE fs.payment_status = 'refunded'), 0)::INTEGER AS refunded_fcfa
  INTO v_settled
  FROM public.finance_settlements fs
  JOIN public.events e ON e.id = fs.event_id
  WHERE fs.universe = 'vendre'
    AND fs.frozen_at BETWEEN p_from AND p_to
    AND (p_organizer_id IS NULL OR e.organizer_id = p_organizer_id)
    AND (p_status IS NULL OR fs.payment_status::TEXT = p_status);

  SELECT COUNT(*) INTO v_pending_count
  FROM public.payment_attempts pa
  JOIN public.transactions t ON t.id = pa.transaction_id
  JOIN public.events e ON e.id = t.event_id
  WHERE pa.universe = 'vendre'
    AND pa.payment_status IN ('pending', 'processing')
    AND pa.created_at BETWEEN p_from AND p_to
    AND (p_organizer_id IS NULL OR e.organizer_id = p_organizer_id);

  SELECT COUNT(*) INTO v_failed_count
  FROM public.payment_attempts pa
  JOIN public.transactions t ON t.id = pa.transaction_id
  JOIN public.events e ON e.id = t.event_id
  WHERE pa.universe = 'vendre'
    AND pa.payment_status IN ('failed', 'expired', 'cancelled')
    AND pa.created_at BETWEEN p_from AND p_to
    AND (p_organizer_id IS NULL OR e.organizer_id = p_organizer_id);

  RETURN jsonb_build_object(
    'periodFrom', p_from,
    'periodTo', p_to,
    'volume', v_settled.volume,
    'grossFcfa', v_settled.gross_fcfa,
    'visitorFeeFcfa', v_settled.visitor_fee_fcfa,
    'commissionFcfa', v_settled.commission_fcfa,
    'paytechFeeFcfa', v_settled.paytech_fee_fcfa,
    'netInvoraRevenueFcfa', v_settled.commission_fcfa - COALESCE(v_settled.paytech_fee_fcfa, 0),
    'amountDueProfessionalsFcfa', v_settled.amount_due_professionals_fcfa,
    'refundedCount', v_settled.refunded_count,
    'refundedFcfa', v_settled.refunded_fcfa,
    'pendingCount', v_pending_count,
    'failedCount', v_failed_count,
    'currency', 'XOF'
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_admin_finance_overview(TIMESTAMPTZ, TIMESTAMPTZ, UUID, TEXT) TO authenticated;

-- Liste des professionnels pour le filtre admin (nom + id, sans données financières).
CREATE OR REPLACE FUNCTION public.list_organizers_for_admin_finance_filter()
RETURNS TABLE (organizer_id UUID, label TEXT)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_permission('admin.global');
  RETURN QUERY
    SELECT DISTINCT p.id, COALESCE(a.establishment_public_name, a.establishment_name, p.full_name, p.email)
    FROM public.profiles p
    JOIN public.professional_applications a ON a.organizer_id = p.id
    WHERE a.status = 'approved'
    ORDER BY 2;
END;
$$;

GRANT EXECUTE ON FUNCTION public.list_organizers_for_admin_finance_filter() TO authenticated;
