-- PROFESSIONAL PRICING, COMMISSIONS & VISITOR FEES
--
-- Contexte : introduit le système commercial pour les professionnels VENDRE :
-- - 2 offres (STARTER 15 000 FCFA/mois, 1% commission ; PRO 30 000 FCFA/mois, 2%)
-- - un frais visiteur de 10% ajouté au prix du billet (transparent avant paiement)
-- - une répartition détaillée par transaction : ticket_price, visitor_fee,
--   gross_amount, invora_commission, paytech_fee, venue_amount, currency
--
-- Principes respectés :
-- - Aucune migration existante n'est modifiée (nouveau fichier uniquement).
-- - Le taux de commission est centralisé dans public.professional_plans —
--   jamais recopié en dur ailleurs.
-- - calculate_invora_commission()/calculate_vendre_commission_breakdown()
--   changent de signature (ajout p_event_id) : les anciennes définitions à
--   1 argument sont explicitement DROPées avant recréation pour éviter tout
--   overload orphelin (le même écueil déjà identifié sur
--   initiate_vendre_checkout en Phase 2).
-- - Les frais PayTech réels ne sont jamais inventés : la colonne
--   paytech_fee_fcfa reste NULL tant qu'aucune source réelle ne l'alimente.

-- ─────────────────────────────────────────────────────────────────────────
-- 1) Configuration centralisée des offres professionnelles
-- ─────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.professional_plans (
  code TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  monthly_price_fcfa INTEGER NOT NULL CHECK (monthly_price_fcfa >= 0),
  commission_rate NUMERIC(5, 4) NOT NULL CHECK (commission_rate >= 0 AND commission_rate <= 1),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.professional_plans (code, label, monthly_price_fcfa, commission_rate)
VALUES
  ('starter', 'Starter', 15000, 0.01),
  ('pro', 'Pro', 30000, 0.02)
ON CONFLICT (code) DO UPDATE SET
  label = EXCLUDED.label,
  monthly_price_fcfa = EXCLUDED.monthly_price_fcfa,
  commission_rate = EXCLUDED.commission_rate,
  updated_at = NOW();

ALTER TABLE public.professional_plans ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "professional_plans_read" ON public.professional_plans;
CREATE POLICY "professional_plans_read" ON public.professional_plans
  FOR SELECT USING (TRUE);
-- Aucune policy INSERT/UPDATE/DELETE cliente : seule une migration ou un
-- accès service_role peut modifier les taux — jamais le client.

-- ─────────────────────────────────────────────────────────────────────────
-- 2) Abonnement de l'organisateur (quel plan il a choisi)
-- ─────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.organizer_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id UUID NOT NULL UNIQUE REFERENCES public.profiles (id) ON DELETE CASCADE,
  plan_code TEXT NOT NULL REFERENCES public.professional_plans (code),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_organizer_subscriptions_organizer
  ON public.organizer_subscriptions (organizer_id);

ALTER TABLE public.organizer_subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "organizer_subscriptions_select_own" ON public.organizer_subscriptions;
CREATE POLICY "organizer_subscriptions_select_own" ON public.organizer_subscriptions
  FOR SELECT USING (organizer_id = auth.uid() OR public.user_has_permission('admin.global'));
-- Pas de policy INSERT/UPDATE cliente : le changement de plan passe
-- exclusivement par la fonction SECURITY DEFINER ci-dessous, qui ne permet
-- de choisir que parmi les plans existants (jamais un taux arbitraire).

-- Résout le plan effectif d'un organisateur — 'starter' par défaut si aucun
-- abonnement explicite n'existe encore (pas de formule gratuite : tout
-- organisateur qui vend des billets est au moins au tarif Starter).
CREATE OR REPLACE FUNCTION public.get_organizer_plan(p_organizer_id UUID)
RETURNS public.professional_plans
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT pp.*
  FROM public.professional_plans pp
  WHERE pp.code = COALESCE(
    (
      SELECT os.plan_code FROM public.organizer_subscriptions os
      WHERE os.organizer_id = p_organizer_id AND os.status = 'active'
    ),
    'starter'
  );
$$;

GRANT EXECUTE ON FUNCTION public.get_organizer_plan(UUID) TO authenticated;

-- Choix de plan en self-service — l'organisateur ne peut définir QUE son
-- propre plan (auth.uid()), et uniquement parmi les codes existants dans
-- professional_plans. Le taux de commission n'est jamais un paramètre :
-- il est toujours résolu depuis la table de configuration.
CREATE OR REPLACE FUNCTION public.set_organizer_professional_plan(p_plan_code TEXT)
RETURNS public.organizer_subscriptions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_row public.organizer_subscriptions;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.professional_plans WHERE code = p_plan_code AND is_active) THEN
    RAISE EXCEPTION 'invalid_plan_code';
  END IF;

  INSERT INTO public.organizer_subscriptions (organizer_id, plan_code, status)
  VALUES (v_uid, p_plan_code, 'active')
  ON CONFLICT (organizer_id) DO UPDATE SET
    plan_code = EXCLUDED.plan_code,
    status = 'active',
    updated_at = NOW()
  RETURNING * INTO v_row;

  PERFORM public.log_payment_audit(
    'organizer_plan_changed', NULL, NULL, NULL, NULL, v_uid, NULL, NULL,
    NULL, jsonb_build_object('plan_code', p_plan_code)
  );

  RETURN v_row;
END;
$$;

GRANT EXECUTE ON FUNCTION public.set_organizer_professional_plan(TEXT) TO authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- 3) Frais visiteur (10% du prix du billet, arrondi FCFA entier)
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.calculate_visitor_fee(p_ticket_price_fcfa INTEGER)
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_ticket_price_fcfa IS NULL OR p_ticket_price_fcfa <= 0 THEN 0
    ELSE ROUND(p_ticket_price_fcfa * 0.10)::INTEGER
  END;
$$;

GRANT EXECUTE ON FUNCTION public.calculate_visitor_fee(INTEGER) TO anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- 4) calculate_invora_commission — remplace le barème fixe par le taux du
--    plan de l'organisateur. DROP explicite de l'ancienne signature à 1
--    argument pour ne jamais laisser un overload orphelin.
-- ─────────────────────────────────────────────────────────────────────────

DROP FUNCTION IF EXISTS public.calculate_invora_commission(INTEGER);

CREATE OR REPLACE FUNCTION public.calculate_invora_commission(
  p_price_fcfa INTEGER,
  p_event_id UUID DEFAULT NULL
)
RETURNS TABLE (
  price_fcfa INTEGER,
  commission_fcfa INTEGER,
  organizer_net_fcfa INTEGER,
  currency TEXT,
  plan_code TEXT,
  commission_rate NUMERIC
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_organizer_id UUID;
  v_plan public.professional_plans;
  v_commission INTEGER;
BEGIN
  IF p_price_fcfa IS NULL OR p_price_fcfa < 0 THEN
    RAISE EXCEPTION 'invalid_price';
  END IF;

  IF p_event_id IS NOT NULL THEN
    SELECT organizer_id INTO v_organizer_id FROM public.events WHERE id = p_event_id;
  END IF;

  IF v_organizer_id IS NOT NULL THEN
    v_plan := public.get_organizer_plan(v_organizer_id);
  ELSE
    -- Pas d'événement/organisateur résolvable (ex. simulateur public de
    -- prix affiché avant sélection d'un événement) : taux Starter par
    -- défaut, jamais un taux inventé plus favorable.
    SELECT * INTO v_plan FROM public.professional_plans WHERE code = 'starter';
  END IF;

  v_commission := ROUND(p_price_fcfa * v_plan.commission_rate)::INTEGER;

  RETURN QUERY
  SELECT
    p_price_fcfa,
    v_commission,
    GREATEST(p_price_fcfa - v_commission, 0),
    'XOF'::TEXT,
    v_plan.code,
    v_plan.commission_rate;
END;
$$;

GRANT EXECUTE ON FUNCTION public.calculate_invora_commission(INTEGER, UUID) TO anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- 5) calculate_vendre_commission_breakdown — répartition complète
--    (ticket_price, visitor_fee, gross_amount, commission, paytech_fee,
--    venue_amount). Même traitement DROP + recréation pour éviter tout
--    overload orphelin sur l'ancienne signature à 1 argument.
-- ─────────────────────────────────────────────────────────────────────────

DROP FUNCTION IF EXISTS public.calculate_vendre_commission_breakdown(INTEGER);

CREATE OR REPLACE FUNCTION public.calculate_vendre_commission_breakdown(
  p_ticket_price_fcfa INTEGER,
  p_event_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invora_gross INTEGER;
  v_organizer_net_pre_fee INTEGER;
  v_partner INTEGER;
  v_visitor_fee INTEGER;
  v_gross_amount INTEGER;
  v_plan_code TEXT;
  v_commission_rate NUMERIC;
BEGIN
  SELECT commission_fcfa, organizer_net_fcfa, plan_code, commission_rate
  INTO v_invora_gross, v_organizer_net_pre_fee, v_plan_code, v_commission_rate
  FROM public.calculate_invora_commission(p_ticket_price_fcfa, p_event_id);

  v_partner := public.calculate_partner_commission_vendre(p_ticket_price_fcfa);
  v_visitor_fee := public.calculate_visitor_fee(p_ticket_price_fcfa);
  v_gross_amount := p_ticket_price_fcfa + v_visitor_fee;

  RETURN jsonb_build_object(
    'ticketPriceFcfa', p_ticket_price_fcfa,
    'visitorFeeFcfa', v_visitor_fee,
    'grossAmountFcfa', v_gross_amount,
    'invoraGrossFcfa', v_invora_gross,
    'partnerFcfa', v_partner,
    'invoraNetFcfa', GREATEST(v_invora_gross - v_partner, 0),
    -- Montant professionnel : prix billet - commission INVORA. Les frais
    -- visiteur (v_visitor_fee) financent le circuit de paiement/INVORA, pas
    -- le lieu — voir venueAmountFcfa ci-dessous pour le montant final une
    -- fois les frais PayTech réels connus (paytechFeeFcfa NULL sinon).
    'organizerNetFcfa', v_organizer_net_pre_fee,
    'paytechFeeFcfa', NULL,
    'venueAmountFcfa', v_organizer_net_pre_fee,
    'planCode', v_plan_code,
    'commissionRate', v_commission_rate,
    'pricingVersion', 'vendre-v1',
    'commissionVersion', 'partner-vendre-v1',
    'currency', 'XOF'
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.calculate_vendre_commission_breakdown(INTEGER, UUID) TO anon, authenticated;

DROP FUNCTION IF EXISTS public.calculate_ticket_commission(INTEGER);

CREATE OR REPLACE FUNCTION public.calculate_ticket_commission(
  p_ticket_price_fcfa INTEGER,
  p_event_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE sql
STABLE
AS $$
  SELECT public.calculate_vendre_commission_breakdown(p_ticket_price_fcfa, p_event_id);
$$;

GRANT EXECUTE ON FUNCTION public.calculate_ticket_commission(INTEGER, UUID) TO anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- 6) calculate_vendre_pricing_quote — devis visiteur (billet + frais +
--    total), affiché avant paiement. DROP explicite (ancienne signature à
--    2 arguments existait déjà, on ajoute p_event_id).
-- ─────────────────────────────────────────────────────────────────────────

DROP FUNCTION IF EXISTS public.calculate_vendre_pricing_quote(INTEGER, INTEGER);

CREATE OR REPLACE FUNCTION public.calculate_vendre_pricing_quote(
  p_price_fcfa INTEGER,
  p_quantity INTEGER DEFAULT 1,
  p_event_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  v_breakdown JSONB;
  v_qty INTEGER := GREATEST(COALESCE(p_quantity, 1), 1);
  v_visitor_fee INTEGER;
  v_gross INTEGER;
BEGIN
  v_breakdown := public.calculate_vendre_commission_breakdown(p_price_fcfa, p_event_id);
  v_visitor_fee := (v_breakdown->>'visitorFeeFcfa')::INTEGER;
  v_gross := (v_breakdown->>'grossAmountFcfa')::INTEGER;

  RETURN jsonb_build_object(
    'priceFcfa', p_price_fcfa,
    'visitorFeeFcfa', v_visitor_fee,
    'totalPerTicketFcfa', v_gross,
    'quantity', v_qty,
    'clientTotalFcfa', v_gross * v_qty,
    'commissionFcfa', (v_breakdown->>'invoraGrossFcfa')::INTEGER * v_qty,
    'organizerNetFcfa', (v_breakdown->>'organizerNetFcfa')::INTEGER * v_qty,
    'commissionPerTicketFcfa', (v_breakdown->>'invoraGrossFcfa')::INTEGER,
    'partnerCommissionPerTicketFcfa', (v_breakdown->>'partnerFcfa')::INTEGER,
    'invoraNetPerTicketFcfa', (v_breakdown->>'invoraNetFcfa')::INTEGER,
    'planCode', v_breakdown->>'planCode',
    'commissionRate', (v_breakdown->>'commissionRate')::NUMERIC,
    'pricingVersion', v_breakdown->>'pricingVersion',
    'commissionVersion', v_breakdown->>'commissionVersion',
    'currency', 'XOF'
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.calculate_vendre_pricing_quote(INTEGER, INTEGER, UUID) TO anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- 7) Colonnes de répartition détaillée — transactions & finance_settlements
-- ─────────────────────────────────────────────────────────────────────────

ALTER TABLE public.transactions
  ADD COLUMN IF NOT EXISTS ticket_price_fcfa INTEGER,
  ADD COLUMN IF NOT EXISTS visitor_fee_fcfa INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS paytech_fee_fcfa INTEGER,
  ADD COLUMN IF NOT EXISTS plan_code_snapshot TEXT;

ALTER TABLE public.finance_settlements
  ADD COLUMN IF NOT EXISTS ticket_price_fcfa INTEGER,
  ADD COLUMN IF NOT EXISTS visitor_fee_fcfa INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS paytech_fee_fcfa INTEGER,
  ADD COLUMN IF NOT EXISTS venue_amount_fcfa INTEGER,
  ADD COLUMN IF NOT EXISTS plan_code_snapshot TEXT;

COMMENT ON COLUMN public.transactions.paytech_fee_fcfa IS
  'Frais réels PayTech pour cette transaction. NULL tant que le fournisseur PayTech ne renvoie pas cette donnée — jamais un tarif inventé.';
COMMENT ON COLUMN public.finance_settlements.venue_amount_fcfa IS
  'Montant final revenant au lieu. Égal à organizer_net_fcfa tant que paytech_fee_fcfa est NULL (frais PayTech non déduits faute de donnée réelle) ; sera recalculé = organizer_net_fcfa - paytech_fee_fcfa dès que la source réelle sera branchée.';

-- ─────────────────────────────────────────────────────────────────────────
-- 8) sync_ticket_type_pricing — propage l'event_id du ticket_type pour que
--    l'aperçu de commission affiché à l'organisateur reflète son vrai plan.
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.sync_ticket_type_pricing()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  SELECT c.commission_fcfa, c.organizer_net_fcfa
  INTO NEW.commission_fcfa, NEW.organizer_net_fcfa
  FROM public.calculate_invora_commission(NEW.price_cents, NEW.event_id) AS c;
  RETURN NEW;
END;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 9) create_ticket_checkout — le visiteur paie prix billet + frais visiteur.
--    C'est le point critique : le montant réellement envoyé au paiement est
--    calculé ici, côté serveur, jamais fourni par le client.
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.create_ticket_checkout(
  p_event_id UUID,
  p_ticket_type_id UUID,
  p_quantity INTEGER,
  p_buyer_name TEXT,
  p_buyer_phone TEXT,
  p_buyer_email TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_type public.ticket_types%ROWTYPE;
  v_breakdown JSONB;
  v_unit_ticket_price INTEGER;
  v_unit_visitor_fee INTEGER;
  v_unit_gross INTEGER;
  v_unit_commission INTEGER;
  v_unit_organizer_net INTEGER;
  v_tx_id UUID;
  v_total_ticket_price INTEGER;
  v_total_visitor_fee INTEGER;
  v_total_gross INTEGER;
  v_plan_code TEXT;
BEGIN
  SELECT * INTO v_type FROM public.ticket_types WHERE id = p_ticket_type_id AND event_id = p_event_id;
  IF NOT FOUND OR NOT v_type.is_active THEN
    RAISE EXCEPTION 'ticket_type_unavailable';
  END IF;

  IF v_type.quantity IS NOT NULL AND (v_type.sold_count + p_quantity) > v_type.quantity THEN
    RAISE EXCEPTION 'insufficient_stock';
  END IF;

  v_breakdown := public.calculate_vendre_commission_breakdown(v_type.price_cents, p_event_id);
  v_unit_ticket_price := (v_breakdown->>'ticketPriceFcfa')::INTEGER;
  v_unit_visitor_fee := (v_breakdown->>'visitorFeeFcfa')::INTEGER;
  v_unit_gross := (v_breakdown->>'grossAmountFcfa')::INTEGER;
  v_unit_commission := (v_breakdown->>'invoraGrossFcfa')::INTEGER;
  v_unit_organizer_net := (v_breakdown->>'organizerNetFcfa')::INTEGER;
  v_plan_code := v_breakdown->>'planCode';

  v_total_ticket_price := v_unit_ticket_price * p_quantity;
  v_total_visitor_fee := v_unit_visitor_fee * p_quantity;
  v_total_gross := v_unit_gross * p_quantity;

  INSERT INTO public.transactions (
    event_id, amount_cents, currency, status, payment_status,
    ticket_type_id, quantity, commission_fcfa, organizer_net_fcfa,
    ticket_price_fcfa, visitor_fee_fcfa, gross_fcfa, plan_code_snapshot,
    buyer_name, buyer_phone, buyer_email, ticket_token
  )
  VALUES (
    p_event_id,
    v_total_gross,
    'XOF',
    'pending',
    'pending',
    p_ticket_type_id,
    p_quantity,
    v_unit_commission * p_quantity,
    v_unit_organizer_net * p_quantity,
    v_total_ticket_price,
    v_total_visitor_fee,
    v_total_gross,
    v_plan_code,
    p_buyer_name,
    p_buyer_phone,
    p_buyer_email,
    encode(gen_random_bytes(12), 'hex')
  )
  RETURNING id INTO v_tx_id;

  RETURN v_tx_id;
END;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 10) freeze_finance_settlement — enregistre la répartition détaillée au
--     moment du règlement (paiement confirmé), sans jamais inventer les
--     frais PayTech.
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.freeze_finance_settlement(p_transaction_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tx public.transactions%ROWTYPE;
  v_attempt public.payment_attempts%ROWTYPE;
  v_settlement_id UUID;
  v_gross INTEGER;
  v_invora INTEGER;
  v_partner INTEGER;
  v_organizer_net INTEGER;
  v_invora_net INTEGER;
  v_universe public.finance_universe;
  v_pricing_version TEXT;
  v_commission_version TEXT;
  v_unit_price INTEGER;
  v_qty INTEGER;
  v_campaign_code TEXT;
  v_organizer_id UUID;
  v_ticket_price_fcfa INTEGER;
  v_visitor_fee_fcfa INTEGER;
  v_paytech_fee_fcfa INTEGER;
  v_venue_amount_fcfa INTEGER;
  v_plan_code TEXT;
BEGIN
  SELECT * INTO v_tx FROM public.transactions WHERE id = p_transaction_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'transaction_not_found'; END IF;
  IF v_tx.payment_status <> 'paid' THEN
    RAISE EXCEPTION 'payment_not_paid';
  END IF;

  SELECT * INTO v_attempt FROM public.payment_attempts
  WHERE transaction_id = p_transaction_id AND payment_status = 'paid'
  ORDER BY paid_at DESC NULLS LAST LIMIT 1;

  v_gross := COALESCE(v_tx.gross_fcfa, v_tx.amount_cents);
  v_universe := COALESCE(v_tx.universe, 'vendre'::public.finance_universe);
  v_qty := GREATEST(COALESCE(v_tx.quantity, 1), 1);
  v_ticket_price_fcfa := COALESCE(v_tx.ticket_price_fcfa, v_gross);
  v_visitor_fee_fcfa := COALESCE(v_tx.visitor_fee_fcfa, 0);
  -- Frais PayTech réels : à ce jour l'intégration PayTech (webhook IPN) ne
  -- transmet aucun montant de frais — on ne les invente jamais, on laisse
  -- NULL pour qu'ils soient renseignés dès qu'une source réelle existera
  -- (voir commentaire de colonne + rapport final).
  v_paytech_fee_fcfa := v_tx.paytech_fee_fcfa;
  v_plan_code := v_tx.plan_code_snapshot;

  SELECT organizer_id INTO v_organizer_id FROM public.events WHERE id = v_tx.event_id;

  IF v_universe = 'inviter' THEN
    v_invora := v_gross;
    v_organizer_net := 0;
    v_pricing_version := 'inviter-v1';
    v_commission_version := 'partner-inviter-v1';

    UPDATE public.transactions
    SET commission_fcfa = v_invora,
        organizer_net_fcfa = 0,
        universe = 'inviter'
    WHERE id = p_transaction_id;

    v_campaign_code := COALESCE(v_attempt.metadata->>'campaign_code', v_attempt.metadata->>'campaignCode');
    IF v_campaign_code IS NOT NULL AND v_campaign_code <> '' THEN
      PERFORM public.record_partner_conversion(
        v_campaign_code,
        'inviter_batch',
        p_transaction_id,
        COALESCE((v_attempt.metadata->>'quantity')::INTEGER, v_qty),
        p_transaction_id,
        'inviter_payment'
      );
    END IF;
  ELSE
    v_unit_price := COALESCE(
      (SELECT tt.price_cents FROM public.ticket_types tt WHERE tt.id = v_tx.ticket_type_id),
      v_ticket_price_fcfa / v_qty
    );
    v_invora := COALESCE(v_tx.commission_fcfa, (public.calculate_vendre_commission_breakdown(v_unit_price, v_tx.event_id)->>'invoraGrossFcfa')::INTEGER * v_qty);
    v_organizer_net := COALESCE(v_tx.organizer_net_fcfa, v_ticket_price_fcfa - v_invora);
    v_pricing_version := 'vendre-v1';
    v_commission_version := 'partner-vendre-v1';

    v_campaign_code := COALESCE(v_attempt.metadata->>'campaign_code', v_attempt.metadata->>'campaignCode');
    IF v_campaign_code IS NOT NULL AND v_campaign_code <> '' THEN
      PERFORM public.attribute_partner_vendre_sale(p_transaction_id, v_campaign_code, v_unit_price);
    END IF;
  END IF;

  SELECT COALESCE(SUM(commission_fcfa), 0)::INTEGER INTO v_partner
  FROM public.partner_commission_ledger
  WHERE transaction_id = p_transaction_id;

  v_invora_net := GREATEST(v_invora - v_partner, 0);

  -- Montant final lieu : net organisateur moins frais PayTech réels si
  -- connus, sinon inchangé (pas de déduction inventée).
  v_venue_amount_fcfa := CASE
    WHEN v_paytech_fee_fcfa IS NOT NULL THEN GREATEST(v_organizer_net - v_paytech_fee_fcfa, 0)
    ELSE v_organizer_net
  END;

  INSERT INTO public.finance_settlements (
    transaction_id,
    event_id,
    universe,
    gross_fcfa,
    invora_commission_fcfa,
    partner_commission_fcfa,
    organizer_net_fcfa,
    invora_net_fcfa,
    reference_code,
    payment_status,
    pricing_version,
    commission_version,
    ticket_price_fcfa,
    visitor_fee_fcfa,
    paytech_fee_fcfa,
    venue_amount_fcfa,
    plan_code_snapshot
  ) VALUES (
    v_tx.id,
    v_tx.event_id,
    v_universe,
    v_gross,
    v_invora,
    v_partner,
    v_organizer_net,
    v_invora_net,
    v_tx.reference_code,
    v_tx.payment_status,
    v_pricing_version,
    v_commission_version,
    v_ticket_price_fcfa,
    v_visitor_fee_fcfa,
    v_paytech_fee_fcfa,
    v_venue_amount_fcfa,
    v_plan_code
  )
  ON CONFLICT (transaction_id) DO NOTHING
  RETURNING id INTO v_settlement_id;

  IF v_settlement_id IS NULL THEN
    SELECT id INTO v_settlement_id FROM public.finance_settlements WHERE transaction_id = p_transaction_id;
    RETURN v_settlement_id;
  END IF;

  RETURN v_settlement_id;
END;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 11) Fonction dédiée à l'enregistrement des frais PayTech réels une fois
--     connus (webhook enrichi, rapprochement manuel, export PayTech...).
--     Ne fait AUCUNE hypothèse de valeur — reçoit le montant réel en entrée.
--     Réservée service_role (jamais appelable côté client).
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.record_paytech_fee(
  p_transaction_id UUID,
  p_paytech_fee_fcfa INTEGER
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_paytech_fee_fcfa IS NULL OR p_paytech_fee_fcfa < 0 THEN
    RAISE EXCEPTION 'invalid_paytech_fee';
  END IF;

  UPDATE public.transactions
  SET paytech_fee_fcfa = p_paytech_fee_fcfa
  WHERE id = p_transaction_id;

  UPDATE public.finance_settlements
  SET paytech_fee_fcfa = p_paytech_fee_fcfa,
      venue_amount_fcfa = GREATEST(organizer_net_fcfa - p_paytech_fee_fcfa, 0)
  WHERE transaction_id = p_transaction_id;
END;
$$;

REVOKE ALL ON FUNCTION public.record_paytech_fee(UUID, INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_paytech_fee(UUID, INTEGER) TO service_role;

-- ─────────────────────────────────────────────────────────────────────────
-- 12) Vue de reporting professionnel — ventes brutes / commissions /
--     frais PayTech / net / nombre de billets sur une période, par
--     organisateur. Lecture seule, filtrée par organisateur (RLS déjà en
--     place sur finance_settlements via events.organizer_id — on ajoute une
--     RPC pratique plutôt qu'une nouvelle table).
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
    COUNT(*)::INTEGER AS ticket_count,
    COALESCE(SUM(fs.gross_fcfa), 0)::INTEGER AS gross_sales_fcfa,
    COALESCE(SUM(fs.ticket_price_fcfa), 0)::INTEGER AS ticket_price_total_fcfa,
    COALESCE(SUM(fs.visitor_fee_fcfa), 0)::INTEGER AS visitor_fee_total_fcfa,
    COALESCE(SUM(fs.invora_commission_fcfa), 0)::INTEGER AS invora_commission_total_fcfa,
    COALESCE(SUM(fs.paytech_fee_fcfa), 0)::INTEGER AS paytech_fee_total_fcfa,
    COUNT(*) FILTER (WHERE fs.paytech_fee_fcfa IS NULL)::INTEGER AS paytech_fee_missing_count,
    COALESCE(SUM(fs.venue_amount_fcfa), 0)::INTEGER AS net_amount_fcfa
  INTO v_row
  FROM public.finance_settlements fs
  JOIN public.events e ON e.id = fs.event_id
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
    'grossSalesFcfa', v_row.gross_sales_fcfa,
    'ticketPriceTotalFcfa', v_row.ticket_price_total_fcfa,
    'visitorFeeTotalFcfa', v_row.visitor_fee_total_fcfa,
    'invoraCommissionTotalFcfa', v_row.invora_commission_total_fcfa,
    'paytechFeeTotalFcfa', v_row.paytech_fee_total_fcfa,
    'paytechFeeMissingCount', v_row.paytech_fee_missing_count,
    'netAmountFcfa', v_row.net_amount_fcfa,
    'currency', 'XOF'
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_organizer_sales_summary(TIMESTAMPTZ, TIMESTAMPTZ) TO authenticated;
