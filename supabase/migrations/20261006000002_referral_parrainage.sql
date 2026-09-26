-- Parrainage Gagnant — partenaire officiel (achats de crédits).
-- L'ancien moteur partners / partner_campaigns n'est pas droppé.

-- ─────────────────────────────────────────────────────────────────────────
-- 1) Palier 501+ = 525 F (source serveur)
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.inviter_unit_price_for_quantity(p_quantity INTEGER)
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_quantity IS NULL OR p_quantity < 1 THEN 0
    WHEN p_quantity >= 501 THEN 525
    WHEN p_quantity >= 301 THEN 550
    WHEN p_quantity >= 151 THEN 650
    WHEN p_quantity >= 100 THEN 750
    WHEN p_quantity >= 31 THEN 850
    WHEN p_quantity >= 16 THEN 900
    ELSE 950
  END;
$$;

UPDATE public.pricing_versions
SET grid = jsonb_set(
  grid,
  '{tiers}',
  (
    SELECT jsonb_agg(
      CASE
        WHEN (elem->>'min')::INTEGER = 501
          THEN jsonb_set(elem, '{unitFcfa}', '525'::jsonb)
        ELSE elem
      END
    )
    FROM jsonb_array_elements(grid->'tiers') elem
  )
)
WHERE version_code = 'inviter-v2';

-- ─────────────────────────────────────────────────────────────────────────
-- 2) Types
-- ─────────────────────────────────────────────────────────────────────────

DO $$ BEGIN
  CREATE TYPE public.referral_category AS ENUM (
    'traiteur', 'restaurant', 'agence_event', 'photographe', 'animateur',
    'hotel', 'salle', 'conference', 'coworking', 'agence_voyage',
    'agence_tourisme', 'guide'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.referral_application_status AS ENUM (
    'pending', 'approved', 'rejected', 'suspended'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.referral_partner_tier AS ENUM (
    'partenaire', 'ambassadeur', 'ambassadeur_pro', 'elite'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.referral_attribution_status AS ENUM (
    'active', 'expired', 'transferred'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.referral_commission_status AS ENUM (
    'pending', 'available', 'blocked', 'cancelled'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.referral_withdrawal_status AS ENUM (
    'requested', 'reviewing', 'paid', 'rejected'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.referral_event_kind AS ENUM (
    'click', 'signup', 'attribution', 'purchase', 'fraud', 'partner_change', 'withdrawal'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ─────────────────────────────────────────────────────────────────────────
-- 3) Tables
-- ─────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.referral_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  category public.referral_category NOT NULL,
  activity_name TEXT NOT NULL,
  activity_city TEXT NOT NULL,
  activity_phone TEXT NOT NULL,
  activity_email TEXT NOT NULL,
  proof_note TEXT,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  payout_method TEXT CHECK (payout_method IN ('mobile_money', 'bank_transfer', 'other')),
  payout_contact TEXT,
  accepted_terms_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status public.referral_application_status NOT NULL DEFAULT 'pending',
  rejection_reason TEXT,
  reviewed_by UUID REFERENCES public.profiles (id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_referral_applications_user ON public.referral_applications (user_id);
CREATE INDEX IF NOT EXISTS idx_referral_applications_status ON public.referral_applications (status);

DROP TRIGGER IF EXISTS trg_referral_applications_updated_at ON public.referral_applications;
CREATE TRIGGER trg_referral_applications_updated_at
  BEFORE UPDATE ON public.referral_applications
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.referral_partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles (id) ON DELETE CASCADE,
  application_id UUID REFERENCES public.referral_applications (id) ON DELETE SET NULL,
  code TEXT NOT NULL UNIQUE,
  category public.referral_category NOT NULL,
  activity_name TEXT NOT NULL,
  status_tier public.referral_partner_tier NOT NULL DEFAULT 'partenaire',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  payout_method TEXT,
  payout_contact TEXT,
  payout_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_referral_partners_code_upper
  ON public.referral_partners (upper(code));

DROP TRIGGER IF EXISTS trg_referral_partners_updated_at ON public.referral_partners;
CREATE TRIGGER trg_referral_partners_updated_at
  BEFORE UPDATE ON public.referral_partners
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.referral_attributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  partner_id UUID NOT NULL REFERENCES public.referral_partners (id) ON DELETE CASCADE,
  status public.referral_attribution_status NOT NULL DEFAULT 'active',
  starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ends_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '12 months'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_referral_attributions_one_active
  ON public.referral_attributions (client_user_id)
  WHERE status = 'active';

CREATE INDEX IF NOT EXISTS idx_referral_attributions_partner
  ON public.referral_attributions (partner_id, status);

CREATE TABLE IF NOT EXISTS public.referral_commissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID NOT NULL REFERENCES public.referral_partners (id) ON DELETE CASCADE,
  client_user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  payment_transaction_id UUID NOT NULL UNIQUE REFERENCES public.payment_transactions (id) ON DELETE CASCADE,
  credits INTEGER NOT NULL CHECK (credits > 0),
  catalog_fcfa INTEGER NOT NULL CHECK (catalog_fcfa >= 0),
  discount_fcfa INTEGER NOT NULL CHECK (discount_fcfa >= 0),
  paid_fcfa INTEGER NOT NULL CHECK (paid_fcfa >= 0),
  commission_fcfa INTEGER NOT NULL CHECK (commission_fcfa >= 0),
  margin_fcfa INTEGER NOT NULL,
  status public.referral_commission_status NOT NULL DEFAULT 'pending',
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_referral_commissions_partner
  ON public.referral_commissions (partner_id, status);

DROP TRIGGER IF EXISTS trg_referral_commissions_updated_at ON public.referral_commissions;
CREATE TRIGGER trg_referral_commissions_updated_at
  BEFORE UPDATE ON public.referral_commissions
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.referral_withdrawals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID NOT NULL REFERENCES public.referral_partners (id) ON DELETE CASCADE,
  amount_fcfa INTEGER NOT NULL CHECK (amount_fcfa >= 10000),
  status public.referral_withdrawal_status NOT NULL DEFAULT 'requested',
  requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  processed_at TIMESTAMPTZ,
  processed_by UUID REFERENCES public.profiles (id),
  note TEXT
);

CREATE INDEX IF NOT EXISTS idx_referral_withdrawals_partner
  ON public.referral_withdrawals (partner_id, status);

CREATE TABLE IF NOT EXISTS public.referral_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID REFERENCES public.referral_partners (id) ON DELETE SET NULL,
  client_user_id UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  kind public.referral_event_kind NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_referral_events_partner
  ON public.referral_events (partner_id, created_at DESC);

ALTER TABLE public.referral_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_attributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_commissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_withdrawals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "referral_applications_select_own" ON public.referral_applications
  FOR SELECT USING (
    user_id = auth.uid()
    OR public.user_has_permission('admin.global', auth.uid(), 'admin'::public.user_role)
  );

CREATE POLICY "referral_partners_select_own" ON public.referral_partners
  FOR SELECT USING (
    user_id = auth.uid()
    OR public.user_has_permission('admin.global', auth.uid(), 'admin'::public.user_role)
  );

CREATE POLICY "referral_attributions_select_own" ON public.referral_attributions
  FOR SELECT USING (
    client_user_id = auth.uid()
    OR partner_id IN (SELECT id FROM public.referral_partners WHERE user_id = auth.uid())
    OR public.user_has_permission('admin.global', auth.uid(), 'admin'::public.user_role)
  );

CREATE POLICY "referral_commissions_select_own" ON public.referral_commissions
  FOR SELECT USING (
    partner_id IN (SELECT id FROM public.referral_partners WHERE user_id = auth.uid())
    OR client_user_id = auth.uid()
    OR public.user_has_permission('admin.global', auth.uid(), 'admin'::public.user_role)
  );

CREATE POLICY "referral_withdrawals_select_own" ON public.referral_withdrawals
  FOR SELECT USING (
    partner_id IN (SELECT id FROM public.referral_partners WHERE user_id = auth.uid())
    OR public.user_has_permission('admin.global', auth.uid(), 'admin'::public.user_role)
  );

CREATE POLICY "referral_events_select_own" ON public.referral_events
  FOR SELECT USING (
    partner_id IN (SELECT id FROM public.referral_partners WHERE user_id = auth.uid())
    OR client_user_id = auth.uid()
    OR public.user_has_permission('admin.global', auth.uid(), 'admin'::public.user_role)
  );

-- ─────────────────────────────────────────────────────────────────────────
-- 4) Calculs
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.referral_discount_bps(p_quantity INTEGER)
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_quantity IS NULL OR p_quantity < 1 THEN 0
    WHEN p_quantity >= 301 THEN 1000
    WHEN p_quantity >= 100 THEN 700
    ELSE 500
  END;
$$;

CREATE OR REPLACE FUNCTION public.referral_commission_bps(p_quantity INTEGER)
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_quantity IS NULL OR p_quantity < 1 THEN 0
    WHEN p_quantity >= 501 THEN 2600
    WHEN p_quantity >= 301 THEN 2400
    WHEN p_quantity >= 151 THEN 2200
    WHEN p_quantity >= 100 THEN 2000
    WHEN p_quantity >= 31 THEN 1300
    WHEN p_quantity >= 16 THEN 1100
    ELSE 900
  END;
$$;

CREATE OR REPLACE FUNCTION public.referral_code_prefix(p_category public.referral_category)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE p_category
    WHEN 'traiteur' THEN 'TRAITEUR'
    WHEN 'restaurant' THEN 'RESTO'
    WHEN 'agence_event' THEN 'AGENCE'
    WHEN 'photographe' THEN 'PHOTO'
    WHEN 'animateur' THEN 'ANIM'
    WHEN 'hotel' THEN 'HOTEL'
    WHEN 'salle' THEN 'SALLE'
    WHEN 'conference' THEN 'CONF'
    WHEN 'coworking' THEN 'COWORK'
    WHEN 'agence_voyage' THEN 'VOYAGE'
    WHEN 'agence_tourisme' THEN 'TOUR'
    WHEN 'guide' THEN 'GUIDE'
  END;
$$;

CREATE OR REPLACE FUNCTION public.referral_issue_code(p_category public.referral_category)
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  v_prefix TEXT := public.referral_code_prefix(p_category);
  v_n INTEGER := 1;
  v_code TEXT;
BEGIN
  SELECT COUNT(*) + 1 INTO v_n
  FROM public.referral_partners
  WHERE upper(code) LIKE v_prefix || '%';

  LOOP
    v_code := v_prefix || v_n::TEXT;
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.referral_partners WHERE upper(code) = v_code);
    v_n := v_n + 1;
  END LOOP;
  RETURN v_code;
END;
$$;

CREATE OR REPLACE FUNCTION public.referral_refresh_tier(p_partner_id UUID)
RETURNS VOID
LANGUAGE plpgsql
AS $$
DECLARE
  v_clients INTEGER;
  v_tier public.referral_partner_tier;
BEGIN
  SELECT COUNT(DISTINCT client_user_id) INTO v_clients
  FROM public.referral_attributions
  WHERE partner_id = p_partner_id;

  v_tier := CASE
    WHEN v_clients >= 50 THEN 'elite'::public.referral_partner_tier
    WHEN v_clients >= 25 THEN 'ambassadeur_pro'::public.referral_partner_tier
    WHEN v_clients >= 10 THEN 'ambassadeur'::public.referral_partner_tier
    ELSE 'partenaire'::public.referral_partner_tier
  END;

  UPDATE public.referral_partners SET status_tier = v_tier WHERE id = p_partner_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.quote_referral_credit_purchase(
  p_quantity INTEGER,
  p_referral_code TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_qty INTEGER := GREATEST(COALESCE(p_quantity, 0), 0);
  v_catalog INTEGER;
  v_disc_bps INTEGER := 0;
  v_comm_bps INTEGER := 0;
  v_discount INTEGER := 0;
  v_commission INTEGER := 0;
  v_paid INTEGER;
  v_partner public.referral_partners%ROWTYPE;
  v_attr public.referral_attributions%ROWTYPE;
  v_user UUID := auth.uid();
  v_code TEXT := NULLIF(upper(trim(COALESCE(p_referral_code, ''))), '');
BEGIN
  v_catalog := public.inviter_total(v_qty);

  IF v_user IS NOT NULL THEN
    SELECT * INTO v_attr
    FROM public.referral_attributions
    WHERE client_user_id = v_user
      AND status = 'active'
      AND ends_at > NOW()
    LIMIT 1;

    IF FOUND THEN
      SELECT * INTO v_partner FROM public.referral_partners WHERE id = v_attr.partner_id AND is_active;
    ELSIF v_code IS NOT NULL THEN
      SELECT * INTO v_partner
      FROM public.referral_partners
      WHERE upper(code) = v_code AND is_active
      LIMIT 1;
    END IF;

    IF v_partner.id IS NOT NULL AND v_partner.user_id = v_user THEN
      v_partner.id := NULL;
      v_partner.code := NULL;
    END IF;
  ELSIF v_code IS NOT NULL THEN
    SELECT * INTO v_partner
    FROM public.referral_partners
    WHERE upper(code) = v_code AND is_active
    LIMIT 1;
  END IF;

  IF v_partner.id IS NOT NULL AND v_qty >= 1 THEN
    v_disc_bps := public.referral_discount_bps(v_qty);
    v_comm_bps := public.referral_commission_bps(v_qty);
    v_discount := (v_catalog * v_disc_bps) / 10000;
    v_commission := (v_catalog * v_comm_bps) / 10000;
  END IF;

  v_paid := v_catalog - v_discount;

  RETURN jsonb_build_object(
    'quantity', v_qty,
    'unitPriceFcfa', public.inviter_unit_price_for_quantity(v_qty),
    'catalogFcfa', v_catalog,
    'discountBps', v_disc_bps,
    'discountFcfa', v_discount,
    'paidFcfa', v_paid,
    'commissionBps', v_comm_bps,
    'commissionFcfa', v_commission,
    'marginFcfa', v_paid - v_commission,
    'partnerId', v_partner.id,
    'partnerCode', v_partner.code,
    'locked', v_attr.id IS NOT NULL
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.resolve_referral_for_checkout(p_referral_code TEXT DEFAULT NULL)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_q JSONB := public.quote_referral_credit_purchase(1, p_referral_code);
BEGIN
  RETURN jsonb_build_object(
    'partnerId', v_q->'partnerId',
    'partnerCode', v_q->'partnerCode',
    'locked', v_q->'locked',
    'hasPartner', (v_q->>'partnerId') IS NOT NULL AND (v_q->>'partnerId') <> ''
  );
END;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 5) Candidature + admin
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.submit_referral_application(
  p_category public.referral_category,
  p_activity_name TEXT,
  p_activity_city TEXT,
  p_activity_phone TEXT,
  p_activity_email TEXT,
  p_first_name TEXT,
  p_last_name TEXT,
  p_phone TEXT,
  p_email TEXT,
  p_proof_note TEXT DEFAULT NULL,
  p_payout_method TEXT DEFAULT NULL,
  p_payout_contact TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_id UUID;
  v_row public.referral_applications%ROWTYPE;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  IF length(trim(p_activity_name)) < 2 THEN RAISE EXCEPTION 'invalid_activity'; END IF;

  SELECT * INTO v_row
  FROM public.referral_applications
  WHERE user_id = v_user
  ORDER BY created_at DESC
  LIMIT 1;

  IF v_row.id IS NOT NULL AND v_row.status IN ('pending', 'approved') THEN
    RAISE EXCEPTION 'application_already_open';
  END IF;

  IF v_row.id IS NOT NULL AND v_row.status IN ('rejected', 'suspended') THEN
    UPDATE public.referral_applications SET
      category = p_category,
      activity_name = trim(p_activity_name),
      activity_city = trim(p_activity_city),
      activity_phone = trim(p_activity_phone),
      activity_email = trim(p_activity_email),
      first_name = trim(p_first_name),
      last_name = trim(p_last_name),
      phone = trim(p_phone),
      email = trim(p_email),
      proof_note = NULLIF(trim(COALESCE(p_proof_note, '')), ''),
      payout_method = p_payout_method,
      payout_contact = NULLIF(trim(COALESCE(p_payout_contact, '')), ''),
      status = 'pending',
      rejection_reason = NULL,
      reviewed_by = NULL,
      reviewed_at = NULL
    WHERE id = v_row.id
    RETURNING id INTO v_id;
  ELSE
    INSERT INTO public.referral_applications (
      user_id, category, activity_name, activity_city, activity_phone, activity_email,
      first_name, last_name, phone, email, proof_note, payout_method, payout_contact
    ) VALUES (
      v_user, p_category, trim(p_activity_name), trim(p_activity_city),
      trim(p_activity_phone), trim(p_activity_email),
      trim(p_first_name), trim(p_last_name), trim(p_phone), trim(p_email),
      NULLIF(trim(COALESCE(p_proof_note, '')), ''),
      p_payout_method,
      NULLIF(trim(COALESCE(p_payout_contact, '')), '')
    )
    RETURNING id INTO v_id;
  END IF;

  RETURN jsonb_build_object('id', v_id, 'status', 'pending');
END;
$$;

CREATE OR REPLACE FUNCTION public.get_my_referral_application()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_app public.referral_applications%ROWTYPE;
  v_partner public.referral_partners%ROWTYPE;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;

  SELECT * INTO v_app
  FROM public.referral_applications
  WHERE user_id = v_user
  ORDER BY created_at DESC
  LIMIT 1;

  SELECT * INTO v_partner FROM public.referral_partners WHERE user_id = v_user;

  IF v_app.id IS NULL AND v_partner.id IS NULL THEN
    RETURN NULL;
  END IF;

  RETURN jsonb_build_object(
    'application', CASE WHEN v_app.id IS NULL THEN NULL ELSE to_jsonb(v_app) END,
    'partner', CASE WHEN v_partner.id IS NULL THEN NULL ELSE to_jsonb(v_partner) END
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.list_referral_applications_admin(
  p_status public.referral_application_status DEFAULT NULL
)
RETURNS SETOF public.referral_applications
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_permission('admin.global');
  RETURN QUERY
  SELECT *
  FROM public.referral_applications
  WHERE p_status IS NULL OR status = p_status
  ORDER BY created_at DESC;
END;
$$;

CREATE OR REPLACE FUNCTION public.review_referral_application(
  p_id UUID,
  p_decision public.referral_application_status,
  p_reason TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_app public.referral_applications%ROWTYPE;
  v_partner_id UUID;
  v_code TEXT;
BEGIN
  PERFORM public.assert_permission('admin.global');
  IF p_decision NOT IN ('approved', 'rejected', 'suspended') THEN
    RAISE EXCEPTION 'invalid_decision';
  END IF;

  SELECT * INTO v_app FROM public.referral_applications WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'application_not_found'; END IF;

  UPDATE public.referral_applications SET
    status = p_decision,
    rejection_reason = CASE WHEN p_decision = 'rejected' THEN NULLIF(trim(COALESCE(p_reason, '')), '') ELSE rejection_reason END,
    reviewed_by = auth.uid(),
    reviewed_at = NOW()
  WHERE id = p_id;

  IF p_decision = 'approved' THEN
    SELECT id, code INTO v_partner_id, v_code
    FROM public.referral_partners WHERE user_id = v_app.user_id;

    IF v_partner_id IS NULL THEN
      v_code := public.referral_issue_code(v_app.category);
      INSERT INTO public.referral_partners (
        user_id, application_id, code, category, activity_name,
        payout_method, payout_contact, is_active
      ) VALUES (
        v_app.user_id, v_app.id, v_code, v_app.category, v_app.activity_name,
        v_app.payout_method, v_app.payout_contact, TRUE
      )
      RETURNING id INTO v_partner_id;
    ELSE
      UPDATE public.referral_partners
      SET is_active = TRUE, application_id = v_app.id
      WHERE id = v_partner_id;
    END IF;

    INSERT INTO public.user_roles (user_id, role, source, is_active)
    VALUES (v_app.user_id, 'partenaire', 'referral', TRUE)
    ON CONFLICT (user_id, role) DO UPDATE SET is_active = TRUE, source = 'referral';
  END IF;

  IF p_decision = 'suspended' THEN
    UPDATE public.referral_partners SET is_active = FALSE WHERE user_id = v_app.user_id;
  END IF;

  RETURN jsonb_build_object('id', p_id, 'status', p_decision, 'code', v_code, 'partnerId', v_partner_id);
END;
$$;

-- Rôle partenaire = Parrainage Gagnant validé, plus l'ancien partners auto-créé.
CREATE OR REPLACE FUNCTION public.get_user_available_roles(p_user_id UUID DEFAULT auth.uid())
RETURNS public.user_role[]
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(array_agg(DISTINCT r ORDER BY r), ARRAY[]::public.user_role[])
  FROM (
    SELECT p.primary_role AS r FROM public.profiles p WHERE p.id = p_user_id
    UNION
    SELECT ur.role AS r FROM public.user_roles ur
    WHERE ur.user_id = p_user_id AND ur.is_active = TRUE
    UNION
    SELECT 'scanner'::public.user_role
    FROM public.event_roles er
    WHERE er.user_id = p_user_id AND er.role = 'scanner'
    UNION
    SELECT 'partenaire'::public.user_role
    FROM public.referral_partners rp
    WHERE rp.user_id = p_user_id AND rp.is_active
  ) x;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 6) Checkout crédits
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.referral_ensure_attribution(
  p_client UUID,
  p_partner_id UUID
)
RETURNS UUID
LANGUAGE plpgsql
AS $$
DECLARE
  v_id UUID;
BEGIN
  SELECT id INTO v_id
  FROM public.referral_attributions
  WHERE client_user_id = p_client AND status = 'active' AND ends_at > NOW()
  LIMIT 1;

  IF v_id IS NOT NULL THEN
    RETURN v_id;
  END IF;

  INSERT INTO public.referral_attributions (client_user_id, partner_id)
  VALUES (p_client, p_partner_id)
  RETURNING id INTO v_id;

  INSERT INTO public.referral_events (partner_id, client_user_id, kind, metadata)
  VALUES (p_partner_id, p_client, 'attribution', '{}'::JSONB);

  PERFORM public.referral_refresh_tier(p_partner_id);
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.referral_bind_purchase_quote(
  p_user_id UUID,
  p_quantity INTEGER,
  p_referral_code TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_quote JSONB;
  v_partner_id UUID;
BEGIN
  v_quote := public.quote_referral_credit_purchase(p_quantity, p_referral_code);
  v_partner_id := NULLIF(v_quote->>'partnerId', '')::UUID;

  IF v_partner_id IS NOT NULL THEN
    PERFORM public.referral_ensure_attribution(p_user_id, v_partner_id);
    v_quote := v_quote || jsonb_build_object('locked', TRUE);
  END IF;

  RETURN v_quote;
END;
$$;

DROP FUNCTION IF EXISTS public.create_credit_purchase_by_quantity(INTEGER);

CREATE OR REPLACE FUNCTION public.create_credit_purchase_by_quantity(
  p_quantity INTEGER,
  p_referral_code TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_qty INTEGER := GREATEST(COALESCE(p_quantity, 0), 0);
  v_tx_id UUID;
  v_ref TEXT;
  v_quote JSONB;
  v_amount INTEGER;
  v_unit INTEGER;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  IF v_qty < 1 OR v_qty > 5000 THEN RAISE EXCEPTION 'invalid_quantity'; END IF;

  v_quote := public.referral_bind_purchase_quote(v_user_id, v_qty, p_referral_code);
  v_amount := COALESCE((v_quote->>'paidFcfa')::INTEGER, public.inviter_total(v_qty));
  IF v_amount <= 0 THEN RAISE EXCEPTION 'invalid_quantity'; END IF;
  v_unit := public.inviter_unit_price_for_quantity(v_qty);
  v_ref := 'INVORA-CR-' || replace(gen_random_uuid()::TEXT, '-', '');

  INSERT INTO public.payment_transactions (
    user_id, provider_id, credit_pack_id, credits, amount_fcfa,
    currency, ref_command, status, metadata
  ) VALUES (
    v_user_id, 'paytech', NULL, v_qty, v_amount, 'XOF', v_ref, 'pending',
    jsonb_build_object(
      'pack_label', v_qty::TEXT || ' crédits INVORA',
      'pricingVersion', 'inviter-v2',
      'unitPriceFcfa', v_unit,
      'purchaseMode', 'custom_quantity',
      'referral', v_quote
    )
  )
  RETURNING id INTO v_tx_id;

  RETURN jsonb_build_object(
    'paymentTransactionId', v_tx_id,
    'refCommand', v_ref,
    'credits', v_qty,
    'amountFcfa', v_amount,
    'currency', 'XOF',
    'packLabel', v_qty::TEXT || ' crédits INVORA',
    'referral', v_quote
  );
END;
$$;

DROP FUNCTION IF EXISTS public.create_credit_purchase(UUID);

CREATE OR REPLACE FUNCTION public.create_credit_purchase(
  p_pack_id UUID,
  p_referral_code TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_pack public.credit_packs%ROWTYPE;
  v_tx_id UUID;
  v_ref TEXT;
  v_quote JSONB;
  v_amount INTEGER;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;

  SELECT * INTO v_pack FROM public.credit_packs WHERE id = p_pack_id AND is_active = TRUE;
  IF NOT FOUND THEN RAISE EXCEPTION 'credit_pack_not_found'; END IF;

  v_quote := public.referral_bind_purchase_quote(v_user_id, v_pack.credits, p_referral_code);
  v_amount := COALESCE((v_quote->>'paidFcfa')::INTEGER, public.inviter_total(v_pack.credits));
  IF v_amount <= 0 THEN RAISE EXCEPTION 'invalid_quantity'; END IF;
  v_ref := 'INVORA-CR-' || replace(gen_random_uuid()::TEXT, '-', '');

  INSERT INTO public.payment_transactions (
    user_id, provider_id, credit_pack_id, credits, amount_fcfa,
    currency, ref_command, status, metadata
  ) VALUES (
    v_user_id, 'paytech', v_pack.id, v_pack.credits, v_amount, 'XOF', v_ref, 'pending',
    jsonb_build_object(
      'pack_label', v_pack.label,
      'pricingVersion', 'inviter-v2',
      'unitPriceFcfa', public.inviter_unit_price_for_quantity(v_pack.credits),
      'referral', v_quote
    )
  )
  RETURNING id INTO v_tx_id;

  RETURN jsonb_build_object(
    'paymentTransactionId', v_tx_id,
    'refCommand', v_ref,
    'credits', v_pack.credits,
    'amountFcfa', v_amount,
    'currency', 'XOF',
    'packLabel', v_pack.label,
    'referral', v_quote
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.referral_settle_credit_purchase(p_tx public.payment_transactions)
RETURNS VOID
LANGUAGE plpgsql
AS $$
DECLARE
  v_quote JSONB;
  v_partner_id UUID;
  v_comm INTEGER;
  v_catalog INTEGER;
  v_discount INTEGER;
  v_paid INTEGER;
BEGIN
  v_quote := COALESCE(p_tx.metadata->'referral', '{}'::JSONB);
  v_partner_id := NULLIF(v_quote->>'partnerId', '')::UUID;
  IF v_partner_id IS NULL THEN RETURN; END IF;

  v_catalog := COALESCE((v_quote->>'catalogFcfa')::INTEGER, public.inviter_total(p_tx.credits));
  v_discount := COALESCE((v_quote->>'discountFcfa')::INTEGER, 0);
  v_paid := COALESCE((v_quote->>'paidFcfa')::INTEGER, p_tx.amount_fcfa);
  v_comm := COALESCE((v_quote->>'commissionFcfa')::INTEGER, 0);
  IF v_comm <= 0 THEN RETURN; END IF;

  INSERT INTO public.referral_commissions (
    partner_id, client_user_id, payment_transaction_id, credits,
    catalog_fcfa, discount_fcfa, paid_fcfa, commission_fcfa, margin_fcfa,
    status, metadata
  ) VALUES (
    v_partner_id, p_tx.user_id, p_tx.id, p_tx.credits,
    v_catalog, v_discount, v_paid, v_comm, v_paid - v_comm,
    'available',
    jsonb_build_object('ref_command', p_tx.ref_command)
  )
  ON CONFLICT (payment_transaction_id) DO UPDATE
    SET status = CASE
      WHEN public.referral_commissions.status = 'cancelled' THEN 'available'
      ELSE public.referral_commissions.status
    END;

  INSERT INTO public.referral_events (partner_id, client_user_id, kind, metadata)
  VALUES (v_partner_id, p_tx.user_id, 'purchase', jsonb_build_object('paymentTransactionId', p_tx.id));
END;
$$;

CREATE OR REPLACE FUNCTION public.referral_cancel_credit_purchase(p_tx_id UUID)
RETURNS VOID
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE public.referral_commissions
  SET status = 'cancelled'
  WHERE payment_transaction_id = p_tx_id
    AND status IN ('pending', 'available');
END;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 7) Webhook : figer / annuler la commission
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.process_paytech_credit_webhook(
  p_provider_event_id TEXT,
  p_event_type TEXT,
  p_ref_command TEXT,
  p_provider_token TEXT,
  p_amount_fcfa INTEGER,
  p_payload JSONB,
  p_allow_test_amount BOOLEAN DEFAULT FALSE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_webhook_id UUID;
  v_tx public.payment_transactions%ROWTYPE;
  v_wallet public.credit_wallets%ROWTYPE;
  v_new_balance INTEGER;
  v_credit_tx_id UUID;
  v_payment_method TEXT;
  v_amount_ok BOOLEAN;
  v_test_meta JSONB := '{}'::jsonb;
BEGIN
  IF p_provider_event_id IS NULL OR trim(p_provider_event_id) = '' THEN
    RAISE EXCEPTION 'provider_event_id_required';
  END IF;

  v_payment_method := COALESCE(
    NULLIF(trim(p_payload->>'payment_method'), ''),
    NULLIF(trim(p_payload->>'payment_type'), ''),
    'PayTech'
  );

  INSERT INTO public.payment_webhooks (
    provider_id, provider_event_id, event_type, payload, processing_status
  ) VALUES (
    'paytech', p_provider_event_id, p_event_type, COALESCE(p_payload, '{}'::JSONB), 'processing'
  )
  ON CONFLICT (provider_id, provider_event_id) DO NOTHING
  RETURNING id INTO v_webhook_id;

  IF v_webhook_id IS NULL THEN
    RETURN jsonb_build_object('duplicate', TRUE, 'status', 'ignored');
  END IF;

  SELECT * INTO v_tx FROM public.payment_transactions WHERE ref_command = p_ref_command FOR UPDATE;

  IF NOT FOUND THEN
    UPDATE public.payment_webhooks
    SET processing_status = 'failed', last_error = 'payment_transaction_not_found', processed_at = NOW()
    WHERE provider_id = 'paytech' AND provider_event_id = p_provider_event_id;
    RAISE EXCEPTION 'payment_transaction_not_found';
  END IF;

  UPDATE public.payment_webhooks SET payment_transaction_id = v_tx.id WHERE id = v_webhook_id;

  IF p_event_type = 'sale_canceled' THEN
    UPDATE public.payment_transactions
    SET status = 'cancelled', failed_at = NOW(), updated_at = NOW(),
        provider_token = COALESCE(p_provider_token, provider_token),
        metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object('payment_method', v_payment_method)
    WHERE id = v_tx.id AND status IN ('pending', 'processing');
    PERFORM public.referral_cancel_credit_purchase(v_tx.id);
    UPDATE public.payment_webhooks SET processing_status = 'processed', processed_at = NOW() WHERE id = v_webhook_id;
    RETURN jsonb_build_object('status', 'cancelled', 'paymentTransactionId', v_tx.id);
  END IF;

  IF p_event_type IN ('sale_failed', 'payment_failed') THEN
    UPDATE public.payment_transactions
    SET status = 'failed', failed_at = NOW(), updated_at = NOW(),
        provider_token = COALESCE(p_provider_token, provider_token),
        metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object('payment_method', v_payment_method)
    WHERE id = v_tx.id AND status IN ('pending', 'processing');
    PERFORM public.referral_cancel_credit_purchase(v_tx.id);
    UPDATE public.payment_webhooks SET processing_status = 'processed', processed_at = NOW() WHERE id = v_webhook_id;
    RETURN jsonb_build_object('status', 'failed', 'paymentTransactionId', v_tx.id);
  END IF;

  IF p_event_type <> 'sale_complete' THEN
    UPDATE public.payment_webhooks SET processing_status = 'ignored', processed_at = NOW() WHERE id = v_webhook_id;
    RETURN jsonb_build_object('status', 'ignored', 'eventType', p_event_type);
  END IF;

  IF v_tx.status = 'completed' THEN
    UPDATE public.payment_webhooks SET processing_status = 'processed', processed_at = NOW() WHERE id = v_webhook_id;
    RETURN jsonb_build_object('status', 'already_completed', 'paymentTransactionId', v_tx.id);
  END IF;

  v_amount_ok := p_amount_fcfa IS NULL OR p_amount_fcfa = v_tx.amount_fcfa;

  IF NOT v_amount_ok AND p_allow_test_amount THEN
    IF p_amount_fcfa IS NOT NULL AND p_amount_fcfa BETWEEN 100 AND 150 AND v_tx.amount_fcfa > 150 THEN
      v_amount_ok := TRUE;
      v_test_meta := jsonb_build_object(
        'paytech_test_mode', TRUE,
        'paytech_charged_fcfa', p_amount_fcfa,
        'paytech_expected_fcfa', v_tx.amount_fcfa
      );
    END IF;
  END IF;

  IF NOT v_amount_ok THEN
    UPDATE public.payment_webhooks
    SET processing_status = 'failed', last_error = 'amount_mismatch', processed_at = NOW()
    WHERE id = v_webhook_id;
    RAISE EXCEPTION 'amount_mismatch';
  END IF;

  UPDATE public.payment_transactions
  SET status = 'completed', paid_at = NOW(),
      provider_token = COALESCE(p_provider_token, provider_token),
      updated_at = NOW(),
      metadata = COALESCE(metadata, '{}'::jsonb)
        || jsonb_build_object('payment_method', v_payment_method)
        || v_test_meta
  WHERE id = v_tx.id;

  SELECT * INTO v_tx FROM public.payment_transactions WHERE id = v_tx.id;

  INSERT INTO public.credit_wallets (user_id, balance)
  VALUES (v_tx.user_id, v_tx.credits)
  ON CONFLICT (user_id) DO UPDATE
  SET balance = public.credit_wallets.balance + EXCLUDED.balance, updated_at = NOW()
  RETURNING * INTO v_wallet;

  v_new_balance := v_wallet.balance;

  INSERT INTO public.credit_transactions (
    user_id, tx_type, credits, balance_after, reference_type, reference_id, metadata
  ) VALUES (
    v_tx.user_id, 'purchase', v_tx.credits, v_new_balance, 'payment_transaction', v_tx.id,
    jsonb_build_object('ref_command', v_tx.ref_command, 'provider', 'paytech', 'payment_method', v_payment_method) || v_test_meta
  )
  RETURNING id INTO v_credit_tx_id;

  PERFORM public.referral_settle_credit_purchase(v_tx);

  UPDATE public.payment_webhooks SET processing_status = 'processed', processed_at = NOW() WHERE id = v_webhook_id;

  RETURN jsonb_build_object(
    'status', 'completed',
    'paymentTransactionId', v_tx.id,
    'creditsAdded', v_tx.credits,
    'balance', v_new_balance,
    'creditTransactionId', v_credit_tx_id,
    'testMode', (v_test_meta <> '{}'::jsonb)
  );
END;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 8) Wallet / retrait / admin hold
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.get_my_referral_dashboard()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_p public.referral_partners%ROWTYPE;
  v_available INTEGER;
  v_pending INTEGER;
  v_earned INTEGER;
  v_withdrawn INTEGER;
  v_held INTEGER;
  v_clients INTEGER;
  v_clicks INTEGER;
  v_purchases INTEGER;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  SELECT * INTO v_p FROM public.referral_partners WHERE user_id = v_user;
  IF NOT FOUND THEN RETURN NULL; END IF;

  SELECT
    COALESCE(SUM(commission_fcfa) FILTER (WHERE status = 'available'), 0),
    COALESCE(SUM(commission_fcfa) FILTER (WHERE status = 'pending'), 0),
    COALESCE(SUM(commission_fcfa) FILTER (WHERE status IN ('available', 'pending')), 0),
    COALESCE(SUM(catalog_fcfa) FILTER (WHERE status IN ('available', 'pending')), 0),
    COUNT(*) FILTER (WHERE status IN ('available', 'pending'))
  INTO v_available, v_pending, v_earned, v_held, v_purchases
  FROM public.referral_commissions
  WHERE partner_id = v_p.id;

  SELECT COALESCE(SUM(amount_fcfa), 0) INTO v_withdrawn
  FROM public.referral_withdrawals
  WHERE partner_id = v_p.id AND status = 'paid';

  SELECT COALESCE(SUM(amount_fcfa), 0) INTO v_held
  FROM public.referral_withdrawals
  WHERE partner_id = v_p.id AND status IN ('requested', 'reviewing');

  v_available := GREATEST(v_available - v_held, 0);

  SELECT COUNT(DISTINCT client_user_id) INTO v_clients
  FROM public.referral_attributions WHERE partner_id = v_p.id;

  SELECT COUNT(*) INTO v_clicks
  FROM public.referral_events WHERE partner_id = v_p.id AND kind = 'click';

  RETURN jsonb_build_object(
    'partner', to_jsonb(v_p),
    'wallet', jsonb_build_object(
      'availableFcfa', v_available,
      'pendingFcfa', v_pending,
      'earnedFcfa', v_earned,
      'withdrawnFcfa', v_withdrawn
    ),
    'stats', jsonb_build_object(
      'clients', v_clients,
      'clicks', v_clicks,
      'purchases', v_purchases,
      'conversionRate', CASE WHEN v_clicks > 0 THEN round((v_purchases::NUMERIC / v_clicks) * 100, 1) ELSE 0 END
    ),
    'commissions', COALESCE((
      SELECT jsonb_agg(to_jsonb(c) ORDER BY c.created_at DESC)
      FROM (
        SELECT id, client_user_id, credits, catalog_fcfa, commission_fcfa, status, created_at
        FROM public.referral_commissions
        WHERE partner_id = v_p.id
        ORDER BY created_at DESC
        LIMIT 40
      ) c
    ), '[]'::JSONB),
    'withdrawals', COALESCE((
      SELECT jsonb_agg(to_jsonb(w) ORDER BY w.requested_at DESC)
      FROM (
        SELECT id, amount_fcfa, status, requested_at, processed_at
        FROM public.referral_withdrawals
        WHERE partner_id = v_p.id
        ORDER BY requested_at DESC
        LIMIT 20
      ) w
    ), '[]'::JSONB)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.referral_request_withdrawal(p_amount_fcfa INTEGER)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_p public.referral_partners%ROWTYPE;
  v_dash JSONB;
  v_available INTEGER;
  v_id UUID;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  IF p_amount_fcfa IS NULL OR p_amount_fcfa < 10000 THEN RAISE EXCEPTION 'min_withdrawal_10000'; END IF;

  SELECT * INTO v_p FROM public.referral_partners WHERE user_id = v_user AND is_active;
  IF NOT FOUND THEN RAISE EXCEPTION 'not_referral_partner'; END IF;
  IF COALESCE(v_p.payout_contact, '') = '' THEN RAISE EXCEPTION 'payout_contact_required'; END IF;

  v_dash := public.get_my_referral_dashboard();
  v_available := COALESCE((v_dash->'wallet'->>'availableFcfa')::INTEGER, 0);
  IF p_amount_fcfa > v_available THEN RAISE EXCEPTION 'insufficient_available'; END IF;

  INSERT INTO public.referral_withdrawals (partner_id, amount_fcfa)
  VALUES (v_p.id, p_amount_fcfa)
  RETURNING id INTO v_id;

  INSERT INTO public.referral_events (partner_id, kind, metadata)
  VALUES (v_p.id, 'withdrawal', jsonb_build_object('id', v_id, 'amount', p_amount_fcfa));

  RETURN jsonb_build_object('id', v_id, 'status', 'requested', 'amountFcfa', p_amount_fcfa);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_review_referral_withdrawal(
  p_id UUID,
  p_decision public.referral_withdrawal_status,
  p_note TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_permission('admin.global');
  IF p_decision NOT IN ('reviewing', 'paid', 'rejected') THEN
    RAISE EXCEPTION 'invalid_decision';
  END IF;

  UPDATE public.referral_withdrawals
  SET status = p_decision,
      processed_at = CASE WHEN p_decision IN ('paid', 'rejected') THEN NOW() ELSE processed_at END,
      processed_by = auth.uid(),
      note = NULLIF(trim(COALESCE(p_note, '')), '')
  WHERE id = p_id;

  IF NOT FOUND THEN RAISE EXCEPTION 'withdrawal_not_found'; END IF;
  RETURN jsonb_build_object('id', p_id, 'status', p_decision);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_block_referral_commission(
  p_id UUID,
  p_blocked BOOLEAN DEFAULT TRUE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_permission('admin.global');
  UPDATE public.referral_commissions
  SET status = CASE WHEN p_blocked THEN 'blocked'::public.referral_commission_status ELSE 'available'::public.referral_commission_status END
  WHERE id = p_id AND status IN ('pending', 'available', 'blocked');
  IF NOT FOUND THEN RAISE EXCEPTION 'commission_not_found'; END IF;
  RETURN jsonb_build_object('id', p_id, 'blocked', p_blocked);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_change_referral_partner(
  p_client_user_id UUID,
  p_new_partner_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_old UUID;
BEGIN
  PERFORM public.assert_permission('admin.global');

  IF NOT EXISTS (SELECT 1 FROM public.referral_partners WHERE id = p_new_partner_id AND is_active) THEN
    RAISE EXCEPTION 'partner_not_found';
  END IF;

  UPDATE public.referral_attributions
  SET status = 'transferred'
  WHERE client_user_id = p_client_user_id AND status = 'active'
  RETURNING partner_id INTO v_old;

  INSERT INTO public.referral_attributions (client_user_id, partner_id)
  VALUES (p_client_user_id, p_new_partner_id);

  INSERT INTO public.referral_events (partner_id, client_user_id, kind, metadata)
  VALUES (p_new_partner_id, p_client_user_id, 'partner_change', jsonb_build_object('from', v_old));

  PERFORM public.referral_refresh_tier(p_new_partner_id);
  RETURN jsonb_build_object('clientUserId', p_client_user_id, 'partnerId', p_new_partner_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.record_referral_click(p_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_p public.referral_partners%ROWTYPE;
BEGIN
  SELECT * INTO v_p FROM public.referral_partners WHERE upper(code) = upper(trim(p_code)) AND is_active;
  IF NOT FOUND THEN RAISE EXCEPTION 'code_not_found'; END IF;

  INSERT INTO public.referral_events (partner_id, client_user_id, kind, metadata)
  VALUES (v_p.id, auth.uid(), 'click', jsonb_build_object('code', v_p.code));

  RETURN jsonb_build_object('ok', TRUE, 'code', v_p.code);
END;
$$;

GRANT EXECUTE ON FUNCTION public.quote_referral_credit_purchase(INTEGER, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.resolve_referral_for_checkout(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.submit_referral_application(
  public.referral_category, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT
) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_referral_application() TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_referral_applications_admin(public.referral_application_status) TO authenticated;
GRANT EXECUTE ON FUNCTION public.review_referral_application(UUID, public.referral_application_status, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_credit_purchase_by_quantity(INTEGER, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_credit_purchase(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_referral_dashboard() TO authenticated;
GRANT EXECUTE ON FUNCTION public.referral_request_withdrawal(INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_review_referral_withdrawal(UUID, public.referral_withdrawal_status, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_block_referral_commission(UUID, BOOLEAN) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_change_referral_partner(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_referral_click(TEXT) TO anon, authenticated;
