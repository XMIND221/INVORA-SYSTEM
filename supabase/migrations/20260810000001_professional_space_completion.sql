-- PROMPT 4 — Espace professionnel INVORA (complète les Prompts 1-2-3)
--
-- Deux lacunes réelles identifiées en relisant l'architecture existante :
--
--  1) create_ticket_checkout ne vérifiait jamais, pour un lieu professionnel,
--     que celui-ci était toujours publié et le dossier toujours approuvé.
--     Un lien direct vers un ticket_type restait donc achetable même après
--     dépublication ou suspension du professionnel — contraire aux TEST 2/13/14
--     du Prompt 4 ("impossible de vendre tant que non approuvé / suspendu").
--
--  2) Aucun système de justificatifs (documents de vérification) n'existait :
--     professional_applications ne portait aucune pièce jointe. Ajouté ici en
--     réutilisant exactement le pattern RLS + storage déjà utilisé pour
--     avatars/event-media (20250601000001_remaining_tables.sql), avec un bucket
--     privé cette fois (jamais public).
--
-- Tout le reste du Prompt 4 (statuts de demande, dashboard, billets/pass,
-- ventes, scanner, séparation des interfaces, RLS professional_applications)
-- est déjà couvert par les migrations 20260808000001/000002/000003 — non
-- dupliqué ici.

-- ─────────────────────────────────────────────────────────────────────────
-- 1) create_ticket_checkout — même signature, ajoute la vérification de
--    disponibilité du lieu professionnel. Comportement inchangé pour les
--    événements non professionnels (is_professional_venue = false).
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
  v_event public.events%ROWTYPE;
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
  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'event_not_found'; END IF;

  IF v_event.is_professional_venue THEN
    IF NOT (v_event.visibility = 'public' AND v_event.status IN ('published', 'live')) THEN
      RAISE EXCEPTION 'venue_not_published';
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM public.professional_applications a
      WHERE a.organizer_id = v_event.organizer_id AND a.status = 'approved'
    ) THEN
      RAISE EXCEPTION 'venue_not_authorized';
    END IF;
  END IF;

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

COMMENT ON FUNCTION public.create_ticket_checkout IS
  'Prompt 4 — pour un lieu professionnel, exige visibility=public + status published/live + dossier approved. Inchangé pour les événements non professionnels.';

-- ─────────────────────────────────────────────────────────────────────────
-- 2) get_organizer_sales_summary — même signature, sépare billets/Pass.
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
    COUNT(*) FILTER (WHERE tt.product_kind = 'billet')::INTEGER AS billet_count,
    COUNT(*) FILTER (WHERE tt.product_kind = 'pass')::INTEGER AS pass_count,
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
    'currency', 'XOF'
  );
END;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 3) Justificatifs — bucket privé + table de métadonnées + RLS.
--    Jamais public. Lisible uniquement par le demandeur et l'administration.
-- ─────────────────────────────────────────────────────────────────────────

INSERT INTO storage.buckets (id, name, public)
VALUES ('professional-documents', 'professional-documents', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "professional_documents_upload_own" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'professional-documents'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "professional_documents_read_own_or_admin" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'professional-documents'
    AND (
      auth.uid()::text = (storage.foldername(name))[1]
      OR public.user_has_permission('admin.global', auth.uid(), 'admin'::public.user_role)
    )
  );

CREATE POLICY "professional_documents_delete_own" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'professional-documents'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE TABLE IF NOT EXISTS public.professional_application_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES public.professional_applications (id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  label TEXT NOT NULL,
  uploaded_by UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_professional_application_documents_application
  ON public.professional_application_documents (application_id);

ALTER TABLE public.professional_application_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "professional_application_documents_select" ON public.professional_application_documents
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.professional_applications a
      WHERE a.id = application_id AND a.organizer_id = auth.uid()
    )
    OR public.user_has_permission('admin.global', auth.uid(), 'admin'::public.user_role)
  );

-- Pas de policy INSERT/UPDATE/DELETE directe : passage obligé par les RPC
-- ci-dessous, qui vérifient explicitement la propriété du dossier et
-- interdisent tout ajout une fois la demande approuvée/rejetée/suspendue
-- (un justificatif ne doit pas pouvoir être glissé après coup sur un dossier
-- déjà tranché sans repasser par un renvoi de demande).

CREATE OR REPLACE FUNCTION public.add_professional_application_document(
  p_application_id UUID,
  p_storage_path TEXT,
  p_label TEXT
)
RETURNS public.professional_application_documents
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_app public.professional_applications;
  v_row public.professional_application_documents;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;

  SELECT * INTO v_app FROM public.professional_applications WHERE id = p_application_id;
  IF NOT FOUND OR v_app.organizer_id <> v_uid THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF v_app.status NOT IN ('pending', 'rejected') THEN
    RAISE EXCEPTION 'application_not_editable';
  END IF;

  INSERT INTO public.professional_application_documents (application_id, storage_path, label, uploaded_by)
  VALUES (p_application_id, p_storage_path, p_label, v_uid)
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

GRANT EXECUTE ON FUNCTION public.add_professional_application_document(UUID, TEXT, TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION public.list_professional_application_documents(p_application_id UUID)
RETURNS SETOF public.professional_application_documents
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.professional_applications a
    WHERE a.id = p_application_id
      AND (a.organizer_id = auth.uid() OR public.user_has_permission('admin.global', auth.uid(), 'admin'::public.user_role))
  ) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  RETURN QUERY
    SELECT * FROM public.professional_application_documents
    WHERE application_id = p_application_id
    ORDER BY created_at DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.list_professional_application_documents(UUID) TO authenticated;

CREATE OR REPLACE FUNCTION public.remove_professional_application_document(p_document_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_owner UUID;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;

  SELECT a.organizer_id INTO v_owner
  FROM public.professional_application_documents d
  JOIN public.professional_applications a ON a.id = d.application_id
  WHERE d.id = p_document_id;

  IF v_owner IS NULL OR v_owner <> v_uid THEN RAISE EXCEPTION 'forbidden'; END IF;

  DELETE FROM public.professional_application_documents WHERE id = p_document_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.remove_professional_application_document(UUID) TO authenticated;

COMMENT ON TABLE public.professional_application_documents IS
  'Prompt 4 — justificatifs de vérification. Stockage privé (bucket professional-documents), jamais accessible publiquement.';
