-- Achat crédits INVORA par quantité libre (hors packs).
-- Prix serveur : inviter_total(p_quantity). credit_pack_id reste NULL.

CREATE OR REPLACE FUNCTION public.create_credit_purchase_by_quantity(p_quantity INTEGER)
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
  v_amount INTEGER;
  v_unit INTEGER;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  IF v_qty < 1 OR v_qty > 5000 THEN
    RAISE EXCEPTION 'invalid_quantity';
  END IF;

  v_amount := public.inviter_total(v_qty);
  IF v_amount <= 0 THEN
    RAISE EXCEPTION 'invalid_quantity';
  END IF;

  v_unit := public.inviter_unit_price_for_quantity(v_qty);
  v_ref := 'INVORA-CR-' || replace(gen_random_uuid()::TEXT, '-', '');

  INSERT INTO public.payment_transactions (
    user_id,
    provider_id,
    credit_pack_id,
    credits,
    amount_fcfa,
    currency,
    ref_command,
    status,
    metadata
  ) VALUES (
    v_user_id,
    'paytech',
    NULL,
    v_qty,
    v_amount,
    'XOF',
    v_ref,
    'pending',
    jsonb_build_object(
      'pack_label', v_qty::TEXT || ' crédits INVORA',
      'pricingVersion', 'inviter-v2',
      'unitPriceFcfa', v_unit,
      'purchaseMode', 'custom_quantity'
    )
  )
  RETURNING id INTO v_tx_id;

  RETURN jsonb_build_object(
    'paymentTransactionId', v_tx_id,
    'refCommand', v_ref,
    'credits', v_qty,
    'amountFcfa', v_amount,
    'currency', 'XOF',
    'packLabel', v_qty::TEXT || ' crédits INVORA'
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_credit_purchase_by_quantity(INTEGER) TO authenticated;
