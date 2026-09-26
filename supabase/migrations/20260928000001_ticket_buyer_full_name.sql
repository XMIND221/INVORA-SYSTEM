-- Titulaire du billet = nom complet de l’acheteur (prénom + reste),
-- aligné sur transactions.buyer_name. Ne touche pas PayTech ni les montants.

CREATE OR REPLACE FUNCTION public.split_buyer_display_name(p_name TEXT)
RETURNS TABLE(first_name TEXT, last_name TEXT)
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT
    nullif(trim(split_part(v_norm, ' ', 1)), '') AS first_name,
    nullif(trim(substr(v_norm, length(split_part(v_norm, ' ', 1)) + 1)), '') AS last_name
  FROM (
    SELECT trim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g')) AS v_norm
  ) s;
$$;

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
  v_first TEXT;
  v_last TEXT;
BEGIN
  SELECT * INTO v_tx FROM public.transactions WHERE id = p_transaction_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'transaction_not_found'; END IF;

  IF EXISTS (SELECT 1 FROM public.tickets WHERE transaction_id = p_transaction_id LIMIT 1) THEN
    IF v_tx.user_id IS NOT NULL THEN
      UPDATE public.tickets
      SET user_id = COALESCE(user_id, v_tx.user_id),
          owner_id = COALESCE(owner_id, v_tx.user_id),
          claimed_by = COALESCE(claimed_by, v_tx.user_id),
          claimed = TRUE,
          claimed_at = COALESCE(claimed_at, NOW())
      WHERE transaction_id = p_transaction_id;
    END IF;
    RETURN QUERY SELECT * FROM public.tickets WHERE transaction_id = p_transaction_id;
    RETURN;
  END IF;

  SELECT * INTO v_type FROM public.ticket_types WHERE id = v_tx.ticket_type_id;

  UPDATE public.ticket_types
  SET sold_count = sold_count + v_tx.quantity
  WHERE id = v_tx.ticket_type_id
    AND (quantity IS NULL OR sold_count + v_tx.quantity <= quantity);

  IF NOT FOUND THEN
    RAISE EXCEPTION 'sold_out_after_payment';
  END IF;

  UPDATE public.transactions SET frozen_at = NOW() WHERE id = p_transaction_id AND frozen_at IS NULL;

  SELECT s.first_name, s.last_name
  INTO v_first, v_last
  FROM public.split_buyer_display_name(v_tx.buyer_name) s;

  FOR v_i IN 1..v_tx.quantity LOOP
    v_ticket_id := gen_random_uuid();
    v_token := replace(gen_random_uuid()::text, '-', '');
    v_code := 'TKT-' || upper(substr(replace(v_ticket_id::text, '-', ''), 1, 8));

    RETURN QUERY
    INSERT INTO public.tickets (
      id, event_id, ticket_type_id, qr_payload, status,
      unique_code, access_token, buyer_phone, buyer_email,
      buyer_first_name, buyer_last_name, transaction_id, payment_status, purchased_at,
      user_id, owner_id, claimed, claimed_by, claimed_at
    )
    VALUES (
      v_ticket_id, v_tx.event_id, v_tx.ticket_type_id, v_token, 'valid',
      v_code, v_token, v_tx.buyer_phone, v_tx.buyer_email,
      v_first, v_last, p_transaction_id, 'paid', NOW(),
      v_tx.user_id, v_tx.user_id,
      v_tx.user_id IS NOT NULL, v_tx.user_id,
      CASE WHEN v_tx.user_id IS NOT NULL THEN NOW() ELSE NULL END
    )
    RETURNING *;
  END LOOP;
END;
$$;

-- Billets déjà émis : reprendre le nom complet de la transaction.
UPDATE public.tickets t
SET
  buyer_first_name = s.first_name,
  buyer_last_name = s.last_name
FROM public.transactions tx
JOIN LATERAL public.split_buyer_display_name(tx.buyer_name) s ON TRUE
WHERE t.transaction_id = tx.id
  AND tx.buyer_name IS NOT NULL
  AND length(trim(tx.buyer_name)) > 0
  AND (
    coalesce(t.buyer_last_name, '') = ''
    OR t.buyer_first_name IS DISTINCT FROM s.first_name
  );

COMMENT ON FUNCTION public.split_buyer_display_name IS
  'Découpe transactions.buyer_name : premier mot = prénom, reste = nom.';
