-- Phase 4 — gap plus profond que la race condition déjà corrigée en Phase 3.
--
-- La Phase 3 a ajouté FOR UPDATE dans create_ticket_checkout, qui empêche
-- deux checkouts concurrents de lire le même sold_count périmé AU MOMENT DE
-- L'INITIATION. Mais rien n'empêchait ceci : quantity=1, sold_count=0, deux
-- visiteurs initient chacun un checkout (les deux passent légitimement le
-- test à l'initiation, puisqu'aucun des deux n'est encore payé et sold_count
-- vaut toujours 0) ; si les deux paiements sont ensuite confirmés,
-- _complete_ticket_payment_internal (20250601000010:558-605) incrémentait
-- sold_count sans jamais revérifier quantity — les deux billets étaient émis
-- pour une seule place réelle.
--
-- Correction : l'incrémentation de sold_count devient un UPDATE conditionnel
-- (WHERE quantity IS NULL OR sold_count + quantité <= quantity), atomique par
-- construction (le verrou de ligne implicite d'UPDATE empêche deux
-- incréments concurrents de se chevaucher). Si la place n'est plus
-- disponible au moment de la confirmation, la fonction échoue explicitement
-- (sold_out_after_payment) plutôt que d'émettre un billet en survente — le
-- remboursement de ce cas reste hors périmètre de cette phase (Étape 15),
-- mais aucune survente silencieuse n'est désormais possible.

CREATE OR REPLACE FUNCTION public._complete_ticket_payment_internal(p_transaction_id UUID)
RETURNS SETOF public.tickets
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tx public.transactions%ROWTYPE;
  v_type public.ticket_types%ROWTYPE;
  v_i INTEGER;
  v_ticket_id UUID;
  v_token TEXT;
  v_code TEXT;
BEGIN
  SELECT * INTO v_tx FROM public.transactions WHERE id = p_transaction_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'transaction_not_found'; END IF;

  IF EXISTS (SELECT 1 FROM public.tickets WHERE transaction_id = p_transaction_id LIMIT 1) THEN
    RETURN QUERY SELECT * FROM public.tickets WHERE transaction_id = p_transaction_id;
    RETURN;
  END IF;

  SELECT * INTO v_type FROM public.ticket_types WHERE id = v_tx.ticket_type_id;

  -- Réservation atomique du stock : n'incrémente que si la place est
  -- toujours disponible au moment réel de la confirmation, pas seulement au
  -- moment de l'initiation du checkout.
  UPDATE public.ticket_types
  SET sold_count = sold_count + v_tx.quantity
  WHERE id = v_tx.ticket_type_id
    AND (quantity IS NULL OR sold_count + v_tx.quantity <= quantity);

  IF NOT FOUND THEN
    RAISE EXCEPTION 'sold_out_after_payment';
  END IF;

  UPDATE public.transactions SET frozen_at = NOW() WHERE id = p_transaction_id AND frozen_at IS NULL;

  FOR v_i IN 1..v_tx.quantity LOOP
    v_ticket_id := gen_random_uuid();
    v_token := encode(gen_random_bytes(16), 'hex');
    v_code := 'TKT-' || upper(substr(replace(v_ticket_id::text, '-', ''), 1, 8));

    RETURN QUERY
    INSERT INTO public.tickets (
      id, event_id, ticket_type_id, qr_payload, status,
      unique_code, access_token, buyer_phone, buyer_email,
      buyer_first_name, transaction_id, payment_status, purchased_at
    )
    VALUES (
      v_ticket_id, v_tx.event_id, v_tx.ticket_type_id, v_token, 'valid',
      v_code, v_token, v_tx.buyer_phone, v_tx.buyer_email,
      split_part(v_tx.buyer_name, ' ', 1), p_transaction_id, 'paid', NOW()
    )
    RETURNING *;
  END LOOP;
END;
$$;

COMMENT ON FUNCTION public._complete_ticket_payment_internal IS
  'Phase 4 — incrémentation de sold_count rendue conditionnelle (WHERE quantity IS NULL OR sold_count+qty<=quantity), '
  'atomique, pour empêcher une survente si deux paiements concurrents sont confirmés pour le dernier stock disponible. '
  'RAISE sold_out_after_payment si la place n''est plus disponible. Comportement inchangé sinon (idempotence par '
  'transaction_id déjà présente, préservée).';
