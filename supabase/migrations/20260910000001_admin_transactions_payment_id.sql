-- Admin transactions : exposer payment_id pour create_payment_refund depuis la liste.

DROP FUNCTION IF EXISTS public.list_transactions_admin(
  TIMESTAMPTZ, TIMESTAMPTZ, UUID, UUID, TEXT, INTEGER, INTEGER, INTEGER, INTEGER
);

CREATE OR REPLACE FUNCTION public.list_transactions_admin(
  p_from TIMESTAMPTZ DEFAULT (NOW() - INTERVAL '30 days'),
  p_to TIMESTAMPTZ DEFAULT NOW(),
  p_organizer_id UUID DEFAULT NULL,
  p_event_id UUID DEFAULT NULL,
  p_status TEXT DEFAULT NULL,
  p_min_amount_fcfa INTEGER DEFAULT NULL,
  p_max_amount_fcfa INTEGER DEFAULT NULL,
  p_limit INTEGER DEFAULT 50,
  p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
  settlement_id UUID,
  transaction_id UUID,
  payment_id UUID,
  reference_code TEXT,
  buyer_name TEXT,
  organizer_id UUID,
  establishment_name TEXT,
  event_id UUID,
  event_title TEXT,
  ticket_type_name TEXT,
  product_kind TEXT,
  quantity INTEGER,
  ticket_price_fcfa INTEGER,
  visitor_fee_fcfa INTEGER,
  gross_fcfa INTEGER,
  invora_commission_fcfa INTEGER,
  paytech_fee_fcfa INTEGER,
  venue_amount_fcfa INTEGER,
  payment_status public.payment_status,
  frozen_at TIMESTAMPTZ
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_permission('admin.global');

  IF p_status IS NOT NULL AND p_status NOT IN ('paid', 'refunded') THEN
    RAISE EXCEPTION 'invalid_status_filter';
  END IF;

  RETURN QUERY
    SELECT
      fs.id,
      fs.transaction_id,
      (
        SELECT p.id
        FROM public.payments p
        WHERE p.transaction_id = tx.id
        ORDER BY p.created_at DESC
        LIMIT 1
      ) AS payment_id,
      COALESCE(fs.reference_code, tx.ticket_token),
      tx.buyer_name,
      e.organizer_id,
      COALESCE(a.establishment_public_name, a.establishment_name),
      e.id,
      e.title,
      tt.name,
      tt.product_kind,
      tx.quantity,
      fs.ticket_price_fcfa,
      fs.visitor_fee_fcfa,
      fs.gross_fcfa,
      fs.invora_commission_fcfa,
      fs.paytech_fee_fcfa,
      fs.venue_amount_fcfa,
      fs.payment_status,
      fs.frozen_at
    FROM public.finance_settlements fs
    JOIN public.events e ON e.id = fs.event_id
    JOIN public.transactions tx ON tx.id = fs.transaction_id
    LEFT JOIN public.ticket_types tt ON tt.id = tx.ticket_type_id
    LEFT JOIN public.professional_applications a
      ON a.organizer_id = e.organizer_id AND a.status = 'approved'
    WHERE fs.universe = 'vendre'
      AND fs.frozen_at BETWEEN p_from AND p_to
      AND (p_organizer_id IS NULL OR e.organizer_id = p_organizer_id)
      AND (p_event_id IS NULL OR e.id = p_event_id)
      AND (p_status IS NULL OR fs.payment_status::TEXT = p_status)
      AND (p_min_amount_fcfa IS NULL OR fs.gross_fcfa >= p_min_amount_fcfa)
      AND (p_max_amount_fcfa IS NULL OR fs.gross_fcfa <= p_max_amount_fcfa)
    ORDER BY fs.frozen_at DESC
    LIMIT LEAST(GREATEST(p_limit, 1), 200)
    OFFSET GREATEST(p_offset, 0);
END;
$$;

GRANT EXECUTE ON FUNCTION public.list_transactions_admin(
  TIMESTAMPTZ, TIMESTAMPTZ, UUID, UUID, TEXT, INTEGER, INTEGER, INTEGER, INTEGER
) TO authenticated;
