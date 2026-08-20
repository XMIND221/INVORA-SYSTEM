-- Phase 3 (Billets & Pass) — corrections backend obligatoires révélées par l'audit.
--
-- A) 'free' est déjà comparé au type payment_status dans get_digital_pass_by_reference
--    (20250601000029:169) et sync_universal_pass_from_ticket (20250601000027:365) via
--    des clauses `NOT IN ('paid', 'free')`, mais 'free' n'a jamais été ajouté à l'enum
--    (créé dans 20250601000003, complété dans 20250601000010 avec processing/expired/
--    cancelled/disputed — jamais 'free'). Vérifié en direct sur le projet lié :
--    `SELECT 'free'::public.payment_status` échoue avec 22P02 "invalid input value".
--    Conséquence réelle : ces deux fonctions échouent pour TOUT ticket (pas seulement
--    les gratuits), car Postgres doit caster le littéral 'free' avant toute comparaison.
--    Correction : ajouter 'free' à l'enum (ADD VALUE, isolé dans sa propre migration —
--    même précaution que 20260808000003_wallet_status_enum_value.sql). Aucune valeur
--    existante n'est renommée ni supprimée ; aucun code n'assigne encore 'free' à un
--    ticket (le paiement n'est pas construit dans cette phase) — cette migration rend
--    seulement le littéral déjà référencé valide, sans changer le comportement actuel
--    d'aucun ticket existant.
--
-- B) sold_count (ticket_types) est aujourd'hui modifiable directement par le
--    propriétaire via PostgREST : la seule policy RLS de la table
--    ("ticket_types_organizer", FOR ALL USING (is_event_organizer(event_id))) ne
--    restreint aucune colonne. Vérifié en direct : authenticated a INSERT+UPDATE sur
--    ticket_types.sold_count. Seul écrivain légitime actuel : la fonction SECURITY
--    DEFINER _complete_ticket_payment_internal (owner postgres, 20250601000010:603),
--    appelée uniquement après confirmation de paiement — jamais par le client.
--    Correction : révoquer INSERT/UPDATE sur cette seule colonne pour authenticated
--    et anon. Les fonctions SECURITY DEFINER s'exécutant comme "postgres" restent
--    inaffectées. Toutes les autres colonnes (nom, prix, description, quantité,
--    dates, conditions, etc.) restent pleinement modifiables par le propriétaire,
--    inchangé. Correspondance : apps/mobile/services/ticket-types.service.ts
--    n'envoie plus sold_count à l'INSERT (retiré dans le même changement, la valeur
--    par défaut de la colonne — 0 — s'applique déjà).

ALTER TYPE public.payment_status ADD VALUE IF NOT EXISTS 'free';

REVOKE INSERT (sold_count), UPDATE (sold_count) ON public.ticket_types FROM authenticated, anon;

COMMENT ON COLUMN public.ticket_types.sold_count IS
  'Compteur de ventes — jamais écrit par le client (INSERT/UPDATE révoqués pour authenticated/anon). '
  'Incrémenté uniquement par _complete_ticket_payment_internal (SECURITY DEFINER) après paiement confirmé.';

-- ─────────────────────────────────────────────────────────────────────────
-- C) Race condition sur le stock (Partie 9 Phase 3) — create_ticket_checkout
--    lisait ticket_types sans verrou de ligne avant de comparer
--    sold_count + quantité à quantité (20260810000001:71-78). Deux checkouts
--    concurrents sur le même ticket_type pouvaient tous deux passer le test
--    de disponibilité avant qu'aucun sold_count ne soit incrémenté (celui-ci
--    n'est mis à jour qu'après paiement confirmé, dans un appel séparé).
--    Correction : ajout de FOR UPDATE sur la ligne ticket_types lue, pour
--    sérialiser les checkouts concurrents sur la même offre. Signature,
--    valeurs de retour et messages d'erreur strictement inchangés.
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

  SELECT * INTO v_type FROM public.ticket_types
  WHERE id = p_ticket_type_id AND event_id = p_event_id
  FOR UPDATE;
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
  'Prompt 4 — pour un lieu professionnel, exige visibility=public + status published/live + dossier approved. '
  'Phase 3 billets/pass — ajoute FOR UPDATE sur ticket_types pour fermer la race condition de survente '
  'entre checkouts concurrents (sold_count n''est incrémenté qu''après paiement confirmé). '
  'Comportement, signature et erreurs inchangés pour le reste.';
