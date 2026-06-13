-- PHASE 22 — Finance Engine & Commissions (ledger, versions, dashboards, settlement fix)

-- Statut annulé pour retraits
ALTER TYPE public.payout_request_status ADD VALUE IF NOT EXISTS 'cancelled';
ALTER TYPE public.partner_withdrawal_status ADD VALUE IF NOT EXISTS 'cancelled';

-- Versions de grilles (historisation)
CREATE TABLE IF NOT EXISTS public.pricing_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version_code TEXT NOT NULL UNIQUE,
  universe public.finance_universe NOT NULL,
  grid JSONB NOT NULL,
  effective_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  effective_to TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.commission_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version_code TEXT NOT NULL UNIQUE,
  universe public.partner_universe NOT NULL,
  grid JSONB NOT NULL,
  effective_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  effective_to TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.pricing_versions (version_code, universe, grid, is_active)
VALUES
  (
    'inviter-v1',
    'inviter',
    jsonb_build_object(
      'tiers', jsonb_build_array(
        jsonb_build_object('min', 1, 'max', 15, 'unitFcfa', 950),
        jsonb_build_object('min', 16, 'max', 30, 'unitFcfa', 900),
        jsonb_build_object('min', 31, 'max', 99, 'unitFcfa', 850),
        jsonb_build_object('min', 100, 'max', 150, 'unitFcfa', 750),
        jsonb_build_object('min', 151, 'max', 300, 'unitFcfa', 650),
        jsonb_build_object('min', 301, 'max', 500, 'unitFcfa', 550),
        jsonb_build_object('min', 501, 'max', NULL, 'unitFcfa', 300)
      )
    ),
    TRUE
  ),
  (
    'vendre-v1',
    'vendre',
    jsonb_build_object(
      'tiers', jsonb_build_array(
        jsonb_build_object('min', 5000, 'max', 9999, 'commissionFcfa', 500),
        jsonb_build_object('min', 10000, 'max', 19999, 'commissionFcfa', 750),
        jsonb_build_object('min', 20000, 'max', 49999, 'commissionFcfa', 1000),
        jsonb_build_object('min', 50000, 'max', 99999, 'commissionFcfa', 1500),
        jsonb_build_object('min', 100000, 'max', 499999, 'commissionFcfa', 2500),
        jsonb_build_object('min', 500000, 'max', NULL, 'commissionFcfa', 5000)
      )
    ),
    TRUE
  )
ON CONFLICT (version_code) DO NOTHING;

INSERT INTO public.commission_versions (version_code, universe, grid, is_active)
VALUES
  (
    'partner-inviter-v1',
    'inviter',
    jsonb_build_object(
      'tiers', jsonb_build_array(
        jsonb_build_object('min', 1, 'max', 100, 'commissionFcfa', 50),
        jsonb_build_object('min', 101, 'max', 300, 'commissionFcfa', 75),
        jsonb_build_object('min', 301, 'max', 500, 'commissionFcfa', 100),
        jsonb_build_object('min', 501, 'max', NULL, 'commissionFcfa', 125)
      )
    ),
    TRUE
  ),
  (
    'partner-vendre-v1',
    'vendre',
    jsonb_build_object(
      'tiers', jsonb_build_array(
        jsonb_build_object('min', 5000, 'max', 9999, 'partnerFcfa', 100, 'invoraGrossFcfa', 500),
        jsonb_build_object('min', 10000, 'max', 19999, 'partnerFcfa', 150, 'invoraGrossFcfa', 750),
        jsonb_build_object('min', 20000, 'max', 49999, 'partnerFcfa', 200, 'invoraGrossFcfa', 1000),
        jsonb_build_object('min', 50000, 'max', 99999, 'partnerFcfa', 300, 'invoraGrossFcfa', 1500),
        jsonb_build_object('min', 100000, 'max', NULL, 'partnerFcfa', 500, 'invoraGrossFcfa', 2500)
      )
    ),
    TRUE
  )
ON CONFLICT (version_code) DO NOTHING;

-- Ledger événementiel immuable
CREATE TABLE IF NOT EXISTS public.financial_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES public.events (id) ON DELETE SET NULL,
  transaction_id UUID REFERENCES public.transactions (id) ON DELETE SET NULL,
  user_id UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  amount_fcfa INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'XOF',
  entry_type TEXT NOT NULL,
  source TEXT NOT NULL,
  destination TEXT NOT NULL,
  pricing_version TEXT,
  commission_version TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_financial_ledger_event ON public.financial_ledger (event_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_financial_ledger_user ON public.financial_ledger (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_financial_ledger_tx ON public.financial_ledger (transaction_id);

ALTER TABLE public.finance_settlements
  ADD COLUMN IF NOT EXISTS pricing_version TEXT,
  ADD COLUMN IF NOT EXISTS commission_version TEXT,
  ADD COLUMN IF NOT EXISTS invora_net_fcfa INTEGER;

-- Répartition VENDRE : INVORA brut, partenaire, INVORA net
CREATE OR REPLACE FUNCTION public.calculate_vendre_commission_breakdown(p_ticket_price_fcfa INTEGER)
RETURNS JSONB
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v_invora_gross INTEGER;
  v_partner INTEGER;
  v_organizer_net INTEGER;
BEGIN
  SELECT commission_fcfa, organizer_net_fcfa
  INTO v_invora_gross, v_organizer_net
  FROM public.calculate_invora_commission(p_ticket_price_fcfa);

  v_partner := public.calculate_partner_commission_vendre(p_ticket_price_fcfa);

  RETURN jsonb_build_object(
    'ticketPriceFcfa', p_ticket_price_fcfa,
    'invoraGrossFcfa', v_invora_gross,
    'partnerFcfa', v_partner,
    'invoraNetFcfa', GREATEST(v_invora_gross - v_partner, 0),
    'organizerNetFcfa', v_organizer_net,
    'pricingVersion', 'vendre-v1',
    'commissionVersion', 'partner-vendre-v1',
    'currency', 'XOF'
  );
END;
$$;

-- Alias RPC demandé par la spec
CREATE OR REPLACE FUNCTION public.calculate_ticket_commission(p_ticket_price_fcfa INTEGER)
RETURNS JSONB
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT public.calculate_vendre_commission_breakdown(p_ticket_price_fcfa);
$$;

CREATE OR REPLACE FUNCTION public.calculate_inviter_pricing_quote(
  p_quantity INTEGER,
  p_existing_count INTEGER DEFAULT 0
)
RETURNS JSONB
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v_qty INTEGER := GREATEST(COALESCE(p_quantity, 0), 0);
  v_existing INTEGER := GREATEST(COALESCE(p_existing_count, 0), 0);
  v_i INTEGER;
  v_total INTEGER := 0;
  v_unit INTEGER;
  v_current_unit INTEGER;
  v_next_threshold INTEGER;
  v_next_price INTEGER;
  v_until INTEGER;
BEGIN
  IF v_qty = 0 THEN
    v_current_unit := public.calculate_inviter_unit_price(v_existing + 1);
    RETURN jsonb_build_object(
      'quantity', 0,
      'existingCount', v_existing,
      'totalFcfa', 0,
      'unitPriceFcfa', v_current_unit,
      'tierLabel', public.inviter_tier_label(v_existing + 1),
      'nextTierHint', public.inviter_next_tier_hint(v_existing + 1),
      'currency', 'XOF',
      'pricingVersion', 'inviter-v1',
      'volume', 0,
      'unitPrice', v_current_unit,
      'totalAmount', 0
    );
  END IF;

  v_current_unit := public.calculate_inviter_unit_price(v_existing + 1);

  FOR v_i IN 1..v_qty LOOP
    v_unit := public.calculate_inviter_unit_price(v_existing + v_i);
    v_total := v_total + v_unit;
  END LOOP;

  v_next_threshold := public.inviter_next_threshold(v_existing + v_qty);
  v_next_price := CASE WHEN v_next_threshold IS NOT NULL
    THEN public.calculate_inviter_unit_price(v_next_threshold)
    ELSE NULL END;
  v_until := CASE WHEN v_next_threshold IS NOT NULL
    THEN v_next_threshold - (v_existing + v_qty)
    ELSE NULL END;

  RETURN jsonb_build_object(
    'quantity', v_qty,
    'existingCount', v_existing,
    'totalFcfa', v_total,
    'unitPriceFcfa', v_current_unit,
    'averageUnitFcfa', ROUND(v_total::NUMERIC / v_qty)::INTEGER,
    'tierLabel', public.inviter_tier_label(v_existing + 1),
    'nextTierHint', CASE
      WHEN v_until IS NOT NULL AND v_until > 0 AND v_next_price IS NOT NULL THEN
        format('Encore %s accès pour débloquer %s FCFA.', v_until, v_next_price)
      ELSE NULL
    END,
    'currency', 'XOF',
    'pricingVersion', 'inviter-v1',
    'volume', v_qty,
    'unitPrice', v_current_unit,
    'totalAmount', v_total
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.calculate_vendre_pricing_quote(p_price_fcfa INTEGER, p_quantity INTEGER DEFAULT 1)
RETURNS JSONB
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v_breakdown JSONB;
  v_qty INTEGER := GREATEST(COALESCE(p_quantity, 1), 1);
BEGIN
  v_breakdown := public.calculate_vendre_commission_breakdown(p_price_fcfa);
  RETURN jsonb_build_object(
    'priceFcfa', p_price_fcfa,
    'quantity', v_qty,
    'clientTotalFcfa', p_price_fcfa * v_qty,
    'commissionFcfa', (v_breakdown->>'invoraGrossFcfa')::INTEGER * v_qty,
    'organizerNetFcfa', (v_breakdown->>'organizerNetFcfa')::INTEGER * v_qty,
    'commissionPerTicketFcfa', (v_breakdown->>'invoraGrossFcfa')::INTEGER,
    'partnerCommissionPerTicketFcfa', (v_breakdown->>'partnerFcfa')::INTEGER,
    'invoraNetPerTicketFcfa', (v_breakdown->>'invoraNetFcfa')::INTEGER,
    'pricingVersion', v_breakdown->>'pricingVersion',
    'commissionVersion', v_breakdown->>'commissionVersion',
    'currency', 'XOF'
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.append_financial_ledger(
  p_event_id UUID,
  p_transaction_id UUID,
  p_user_id UUID,
  p_amount_fcfa INTEGER,
  p_entry_type TEXT,
  p_source TEXT,
  p_destination TEXT,
  p_pricing_version TEXT DEFAULT NULL,
  p_commission_version TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO public.financial_ledger (
    event_id, transaction_id, user_id, amount_fcfa, entry_type,
    source, destination, pricing_version, commission_version, metadata
  ) VALUES (
    p_event_id, p_transaction_id, p_user_id, p_amount_fcfa, p_entry_type,
    p_source, p_destination, p_pricing_version, p_commission_version, p_metadata
  )
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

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
      v_gross / v_qty
    );
    v_invora := COALESCE(v_tx.commission_fcfa, (public.calculate_vendre_commission_breakdown(v_unit_price)->>'invoraGrossFcfa')::INTEGER * v_qty);
    v_organizer_net := COALESCE(v_tx.organizer_net_fcfa, v_gross - v_invora);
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
    commission_version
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
    v_commission_version
  )
  ON CONFLICT (transaction_id) DO NOTHING
  RETURNING id INTO v_settlement_id;

  IF v_settlement_id IS NULL THEN
    SELECT id INTO v_settlement_id FROM public.finance_settlements WHERE transaction_id = p_transaction_id;
    RETURN v_settlement_id;
  END IF;

  UPDATE public.transactions
  SET partner_commission_fcfa = v_partner
  WHERE id = p_transaction_id;

  PERFORM public.append_financial_ledger(
    v_tx.event_id, p_transaction_id, v_organizer_id, v_gross, 'settlement_gross',
    'client', 'platform', v_pricing_version, v_commission_version,
    jsonb_build_object('settlement_id', v_settlement_id, 'universe', v_universe)
  );

  IF v_organizer_net > 0 THEN
    PERFORM public.append_financial_ledger(
      v_tx.event_id, p_transaction_id, v_organizer_id, v_organizer_net, 'organizer_credit',
      'platform', 'organizer', v_pricing_version, v_commission_version,
      jsonb_build_object('settlement_id', v_settlement_id)
    );
  END IF;

  IF v_invora_net > 0 THEN
    PERFORM public.append_financial_ledger(
      v_tx.event_id, p_transaction_id, NULL, v_invora_net, 'invora_revenue',
      'platform', 'invora', v_pricing_version, v_commission_version,
      jsonb_build_object('settlement_id', v_settlement_id, 'gross', v_invora, 'partner', v_partner)
    );
  END IF;

  IF v_partner > 0 THEN
    PERFORM public.append_financial_ledger(
      v_tx.event_id, p_transaction_id, NULL, v_partner, 'partner_commission',
      'invora_margin', 'partner', v_pricing_version, v_commission_version,
      jsonb_build_object('settlement_id', v_settlement_id)
    );
  END IF;

  INSERT INTO public.finance_audit_log (entity_type, entity_id, action, amount_fcfa, metadata)
  VALUES (
    'settlement', v_settlement_id, 'frozen', v_gross,
    jsonb_build_object(
      'transaction_id', p_transaction_id,
      'universe', v_universe,
      'invora_commission_fcfa', v_invora,
      'partner_commission_fcfa', v_partner,
      'organizer_net_fcfa', v_organizer_net,
      'invora_net_fcfa', v_invora_net,
      'pricing_version', v_pricing_version,
      'commission_version', v_commission_version
    )
  );

  RETURN v_settlement_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_organizer_finance_dashboard(p_organizer_id UUID DEFAULT auth.uid())
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_balance JSONB;
  v_revenue INTEGER;
  v_invora INTEGER;
  v_partner INTEGER;
  v_settlements INTEGER;
  v_vendre INTEGER;
  v_inviter INTEGER;
BEGIN
  IF p_organizer_id IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;

  v_balance := public.get_organizer_balance_summary(p_organizer_id);

  SELECT
    COALESCE(SUM(fs.gross_fcfa), 0),
    COALESCE(SUM(fs.invora_commission_fcfa), 0),
    COALESCE(SUM(fs.partner_commission_fcfa), 0),
    COUNT(*)::INTEGER,
    COALESCE(SUM(CASE WHEN fs.universe = 'vendre' THEN 1 ELSE 0 END), 0)::INTEGER,
    COALESCE(SUM(CASE WHEN fs.universe = 'inviter' THEN 1 ELSE 0 END), 0)::INTEGER
  INTO v_revenue, v_invora, v_partner, v_settlements, v_vendre, v_inviter
  FROM public.finance_settlements fs
  JOIN public.events e ON e.id = fs.event_id
  WHERE e.organizer_id = p_organizer_id AND fs.payment_status = 'paid';

  RETURN jsonb_build_object(
    'balance', v_balance,
    'stats', jsonb_build_object(
      'revenueFcfa', v_revenue,
      'invoraCommissionFcfa', v_invora,
      'partnerCommissionFcfa', v_partner,
      'settlementCount', v_settlements,
      'vendreCount', v_vendre,
      'inviterCount', v_inviter
    ),
    'pricingVersion', 'inviter-v1 / vendre-v1',
    'commissionVersion', 'partner-inviter-v1 / partner-vendre-v1',
    'currency', 'XOF'
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.list_organizer_payout_requests(
  p_limit INTEGER DEFAULT 50,
  p_offset INTEGER DEFAULT 0
)
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'rows', COALESCE((
      SELECT jsonb_agg(row_to_json(x)::JSONB ORDER BY x."requestedAt" DESC)
      FROM (
        SELECT
          r.id,
          r.amount_fcfa AS "amountFcfa",
          r.status::TEXT AS status,
          r.requested_at AS "requestedAt",
          r.processed_at AS "processedAt"
        FROM public.organizer_payout_requests r
        WHERE r.organizer_id = auth.uid()
        ORDER BY r.requested_at DESC
        LIMIT GREATEST(p_limit, 1)
        OFFSET GREATEST(p_offset, 0)
      ) x
    ), '[]'::JSONB),
    'total', (
      SELECT COUNT(*)::INTEGER FROM public.organizer_payout_requests
      WHERE organizer_id = auth.uid()
    )
  );
$$;

CREATE OR REPLACE FUNCTION public.get_financial_ledger(
  p_scope TEXT DEFAULT 'organizer',
  p_limit INTEGER DEFAULT 50,
  p_offset INTEGER DEFAULT 0
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rows JSONB;
  v_total INTEGER;
BEGIN
  IF p_scope = 'partner' THEN
    SELECT COUNT(*)::INTEGER INTO v_total
    FROM public.financial_ledger fl
    WHERE fl.entry_type = 'partner_commission'
      AND EXISTS (
        SELECT 1 FROM public.partners p
        JOIN public.partner_commission_ledger pcl ON pcl.partner_id = p.id
        WHERE p.user_id = auth.uid()
          AND pcl.transaction_id = fl.transaction_id
      );

    SELECT COALESCE(jsonb_agg(row_to_json(x)::JSONB ORDER BY x.created_at DESC), '[]'::JSONB)
    INTO v_rows
    FROM (
      SELECT
        fl.id,
        fl.event_id AS "eventId",
        fl.transaction_id AS "transactionId",
        fl.amount_fcfa AS "amountFcfa",
        fl.currency,
        fl.entry_type AS "entryType",
        fl.source,
        fl.destination,
        fl.pricing_version AS "pricingVersion",
        fl.commission_version AS "commissionVersion",
        fl.created_at AS "createdAt"
      FROM public.financial_ledger fl
      WHERE fl.entry_type = 'partner_commission'
        AND EXISTS (
          SELECT 1 FROM public.partners p
          JOIN public.partner_commission_ledger pcl ON pcl.partner_id = p.id
          WHERE p.user_id = auth.uid()
            AND pcl.transaction_id = fl.transaction_id
        )
      ORDER BY fl.created_at DESC
      LIMIT GREATEST(p_limit, 1)
      OFFSET GREATEST(p_offset, 0)
    ) x;
  ELSE
    SELECT COUNT(*)::INTEGER INTO v_total
    FROM public.financial_ledger fl
    JOIN public.events e ON e.id = fl.event_id
    WHERE e.organizer_id = auth.uid();

    SELECT COALESCE(jsonb_agg(row_to_json(x)::JSONB ORDER BY x.created_at DESC), '[]'::JSONB)
    INTO v_rows
    FROM (
      SELECT
        fl.id,
        fl.event_id AS "eventId",
        fl.transaction_id AS "transactionId",
        fl.amount_fcfa AS "amountFcfa",
        fl.currency,
        fl.entry_type AS "entryType",
        fl.source,
        fl.destination,
        fl.pricing_version AS "pricingVersion",
        fl.commission_version AS "commissionVersion",
        fl.created_at AS "createdAt"
      FROM public.financial_ledger fl
      JOIN public.events e ON e.id = fl.event_id
      WHERE e.organizer_id = auth.uid()
      ORDER BY fl.created_at DESC
      LIMIT GREATEST(p_limit, 1)
      OFFSET GREATEST(p_offset, 0)
    ) x;
  END IF;

  RETURN jsonb_build_object('rows', COALESCE(v_rows, '[]'::JSONB), 'total', COALESCE(v_total, 0));
END;
$$;

CREATE OR REPLACE FUNCTION public.create_organizer_payout_request(p_amount_fcfa INTEGER)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
  v_bal JSONB;
  v_available INTEGER;
BEGIN
  v_bal := public.get_organizer_balance_summary(auth.uid());
  v_available := (v_bal->>'availableFcfa')::INTEGER;
  IF p_amount_fcfa <= 0 THEN RAISE EXCEPTION 'invalid_amount'; END IF;
  IF p_amount_fcfa > v_available THEN
    RAISE EXCEPTION 'insufficient_balance';
  END IF;

  INSERT INTO public.organizer_payout_requests (organizer_id, amount_fcfa)
  VALUES (auth.uid(), p_amount_fcfa)
  RETURNING id INTO v_id;

  PERFORM public.append_financial_ledger(
    NULL, NULL, auth.uid(), p_amount_fcfa, 'payout_request',
    'organizer', 'pending_payout', NULL, NULL,
    jsonb_build_object('payout_id', v_id, 'status', 'pending')
  );

  INSERT INTO public.finance_audit_log (entity_type, entity_id, action, amount_fcfa, metadata)
  VALUES ('organizer_payout', v_id, 'requested', p_amount_fcfa, jsonb_build_object('organizer_id', auth.uid()));

  RETURN v_id;
END;
$$;

-- Immuabilité ledger
CREATE OR REPLACE FUNCTION public.deny_financial_ledger_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'ledger_immutable';
END;
$$;

DROP TRIGGER IF EXISTS financial_ledger_no_update ON public.financial_ledger;
CREATE TRIGGER financial_ledger_no_update
  BEFORE UPDATE OR DELETE ON public.financial_ledger
  FOR EACH ROW EXECUTE FUNCTION public.deny_financial_ledger_mutation();

ALTER TABLE public.pricing_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commission_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_ledger ENABLE ROW LEVEL SECURITY;

CREATE POLICY "pricing_versions_read" ON public.pricing_versions
  FOR SELECT USING (TRUE);

CREATE POLICY "commission_versions_read" ON public.commission_versions
  FOR SELECT USING (TRUE);

CREATE POLICY "financial_ledger_organizer_read" ON public.financial_ledger
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.events e
      WHERE e.id = financial_ledger.event_id AND e.organizer_id = auth.uid()
    )
    OR user_id = auth.uid()
  );

CREATE POLICY "financial_ledger_partner_read" ON public.financial_ledger
  FOR SELECT USING (
    entry_type = 'partner_commission'
    AND EXISTS (
      SELECT 1 FROM public.partners p
      JOIN public.partner_commission_ledger pcl ON pcl.partner_id = p.id
      WHERE p.user_id = auth.uid() AND pcl.transaction_id = financial_ledger.transaction_id
    )
  );

GRANT EXECUTE ON FUNCTION public.calculate_vendre_commission_breakdown(INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.calculate_ticket_commission(INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_organizer_finance_dashboard(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_organizer_payout_requests(INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_financial_ledger(TEXT, INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.append_financial_ledger(UUID, UUID, UUID, INTEGER, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB) TO service_role;

-- Confirmation paiement : normaliser champs INVITER avant figement
CREATE OR REPLACE FUNCTION public.confirm_payment_attempt(
  p_payment_attempt_id UUID,
  p_provider_ref TEXT,
  p_provider_event_id TEXT,
  p_amount_fcfa INTEGER,
  p_provider_id TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_attempt public.payment_attempts%ROWTYPE;
  v_payment_id UUID;
  v_settlement_id UUID;
BEGIN
  SELECT * INTO v_attempt FROM public.payment_attempts
  WHERE id = p_payment_attempt_id FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'payment_attempt_not_found'; END IF;

  IF v_attempt.payment_status = 'paid' THEN
    RETURN jsonb_build_object(
      'status', 'paid',
      'paymentAttemptId', v_attempt.id,
      'idempotent', TRUE
    );
  END IF;

  IF v_attempt.expires_at IS NOT NULL AND v_attempt.expires_at < NOW() THEN
    UPDATE public.payment_attempts SET payment_status = 'expired', updated_at = NOW()
    WHERE id = p_payment_attempt_id;
    RAISE EXCEPTION 'payment_expired';
  END IF;

  IF p_amount_fcfa <> v_attempt.amount_fcfa THEN
    PERFORM public.log_payment_audit(
      'amount_mismatch', v_attempt.transaction_id, v_attempt.id,
      COALESCE(p_provider_id, v_attempt.provider_id), p_provider_event_id,
      v_attempt.user_id, p_amount_fcfa, 'failed'::public.payment_status,
      NULL, jsonb_build_object('expected', v_attempt.amount_fcfa, 'received', p_amount_fcfa)
    );
    RAISE EXCEPTION 'amount_mismatch';
  END IF;

  UPDATE public.payment_attempts
  SET payment_status = 'paid',
      provider_ref = p_provider_ref,
      paid_at = NOW(),
      updated_at = NOW()
  WHERE id = p_payment_attempt_id;

  UPDATE public.transactions
  SET payment_status = 'paid', status = 'completed', provider = COALESCE(p_provider_id, v_attempt.provider_id),
      provider_ref = p_provider_ref, gross_fcfa = v_attempt.amount_fcfa,
      universe = CASE
        WHEN v_attempt.universe IN ('inviter', 'vendre') THEN v_attempt.universe::TEXT::public.finance_universe
        ELSE 'vendre'::public.finance_universe
      END,
      commission_fcfa = CASE
        WHEN v_attempt.universe = 'inviter' THEN v_attempt.amount_fcfa
        ELSE commission_fcfa
      END,
      organizer_net_fcfa = CASE
        WHEN v_attempt.universe = 'inviter' THEN 0
        ELSE organizer_net_fcfa
      END
  WHERE id = v_attempt.transaction_id;

  INSERT INTO public.payments (
    transaction_id, payment_attempt_id, provider, provider_ref,
    amount_fcfa, payment_status, paid_at, universe, provider_event_id
  ) VALUES (
    v_attempt.transaction_id, v_attempt.id, COALESCE(p_provider_id, v_attempt.provider_id),
    p_provider_ref, v_attempt.amount_fcfa, 'paid', NOW(), v_attempt.universe, p_provider_event_id
  )
  RETURNING id INTO v_payment_id;

  IF v_attempt.universe = 'vendre' THEN
    PERFORM public.complete_ticket_payment(v_attempt.transaction_id);
  END IF;

  v_settlement_id := public.freeze_finance_settlement(v_attempt.transaction_id);

  PERFORM public.log_payment_audit(
    'payment_confirmed', v_attempt.transaction_id, v_attempt.id,
    COALESCE(p_provider_id, v_attempt.provider_id), p_provider_event_id,
    v_attempt.user_id, v_attempt.amount_fcfa, 'paid'::public.payment_status
  );

  RETURN jsonb_build_object(
    'status', 'paid',
    'paymentId', v_payment_id,
    'paymentAttemptId', v_attempt.id,
    'transactionId', v_attempt.transaction_id,
    'settlementId', v_settlement_id,
    'universe', v_attempt.universe
  );
END;
$$;
