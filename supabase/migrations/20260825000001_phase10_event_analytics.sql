-- PHASE 10 — Analytics événement
-- Lecture / agrégation uniquement. Ne touche pas PayTech, checkout, IPN, Wallet, scanner.
-- Propriété : auth.uid() + is_event_organizer(p_event_id). Jamais d'organizerId client.

CREATE INDEX IF NOT EXISTS idx_tickets_event_analytics_paid
  ON public.tickets (event_id, purchased_at)
  WHERE payment_status = 'paid';

CREATE OR REPLACE FUNCTION public.get_event_analytics(
  p_event_id UUID,
  p_period TEXT DEFAULT 'all'
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_period TEXT;
  v_today_utc DATE;
  v_from_utc DATE;
  v_title TEXT;
  v_status TEXT;
  v_starts_at TIMESTAMPTZ;
  v_ends_at TIMESTAMPTZ;
  v_sold INTEGER;
  v_used INTEGER;
  v_refunded INTEGER;
  v_offers_total INTEGER;
  v_offers_active INTEGER;
  v_capacity INTEGER;
  v_capacity_known BOOLEAN;
  v_remaining INTEGER;
  v_net INTEGER;
  v_has_revenue BOOLEAN;
  v_is_free BOOLEAN;
  v_sale_starts TIMESTAMPTZ;
  v_sale_ends TIMESTAMPTZ;
  v_offers JSONB;
  v_days JSONB;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;

  IF p_event_id IS NULL OR NOT public.is_event_organizer(p_event_id) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  v_period := lower(btrim(COALESCE(p_period, 'all')));
  IF v_period NOT IN ('7d', '30d', 'all') THEN
    RAISE EXCEPTION 'invalid_period';
  END IF;

  SELECT e.title, e.status::TEXT, e.starts_at, e.ends_at
  INTO v_title, v_status, v_starts_at, v_ends_at
  FROM public.events e
  WHERE e.id = p_event_id;

  IF v_title IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT
    COUNT(*) FILTER (WHERE t.payment_status = 'paid')::INTEGER,
    COUNT(*) FILTER (WHERE t.payment_status = 'paid' AND t.scanned_at IS NOT NULL)::INTEGER,
    COUNT(*) FILTER (WHERE t.payment_status = 'refunded')::INTEGER
  INTO v_sold, v_used, v_refunded
  FROM public.tickets t
  WHERE t.event_id = p_event_id;

  SELECT
    COUNT(*)::INTEGER,
    COUNT(*) FILTER (WHERE tt.is_active)::INTEGER,
    (COUNT(*) > 0 AND bool_and(tt.quantity IS NOT NULL)),
    CASE
      WHEN COUNT(*) > 0 AND bool_and(tt.quantity IS NOT NULL)
      THEN SUM(tt.quantity)::INTEGER
      ELSE NULL
    END,
    (COUNT(*) > 0 AND bool_and(COALESCE(tt.price_cents, 0) = 0)),
    MIN(tt.sale_starts_at),
    MAX(tt.sale_ends_at)
  INTO
    v_offers_total,
    v_offers_active,
    v_capacity_known,
    v_capacity,
    v_is_free,
    v_sale_starts,
    v_sale_ends
  FROM public.ticket_types tt
  WHERE tt.event_id = p_event_id;

  v_remaining := CASE
    WHEN v_capacity_known AND v_capacity IS NOT NULL
    THEN GREATEST(v_capacity - COALESCE(v_sold, 0), 0)
    ELSE NULL
  END;

  SELECT em.organizer_revenue_fcfa, TRUE
  INTO v_net, v_has_revenue
  FROM public.event_metrics em
  WHERE em.event_id = p_event_id;

  IF NOT FOUND THEN
    v_net := NULL;
    v_has_revenue := FALSE;
  END IF;

  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'id', tt.id,
        'name', tt.name,
        'priceFcfa', tt.price_cents,
        'quantity', tt.quantity,
        'soldCount', tt.sold_count,
        'remaining', CASE
          WHEN tt.quantity IS NULL THEN NULL
          ELSE GREATEST(tt.quantity - tt.sold_count, 0)
        END,
        'isActive', tt.is_active,
        'saleStartsAt', tt.sale_starts_at,
        'saleEndsAt', tt.sale_ends_at,
        'ticketingStatus', tt.ticketing_status
      )
      ORDER BY tt.sort_order, tt.created_at
    ),
    '[]'::JSONB
  )
  INTO v_offers
  FROM public.ticket_types tt
  WHERE tt.event_id = p_event_id;

  v_today_utc := (timezone('utc', now()))::date;
  IF v_period = '7d' THEN
    v_from_utc := v_today_utc - 6;
  ELSIF v_period = '30d' THEN
    v_from_utc := v_today_utc - 29;
  ELSE
    v_from_utc := NULL;
  END IF;

  IF v_from_utc IS NOT NULL THEN
    SELECT COALESCE(
      jsonb_agg(
        jsonb_build_object('day', x.d, 'sold', x.sold)
        ORDER BY x.d
      ),
      '[]'::JSONB
    )
    INTO v_days
    FROM (
      SELECT
        to_char(gs.d, 'YYYY-MM-DD') AS d,
        COALESCE(s.cnt, 0)::INTEGER AS sold
      FROM generate_series(v_from_utc, v_today_utc, interval '1 day') AS gs(d)
      LEFT JOIN (
        SELECT
          (timezone('utc', COALESCE(t.purchased_at, t.created_at)))::date AS d,
          COUNT(*)::INTEGER AS cnt
        FROM public.tickets t
        WHERE t.event_id = p_event_id
          AND t.payment_status = 'paid'
        GROUP BY 1
      ) s ON s.d = gs.d::date
    ) x;
  ELSE
    SELECT COALESCE(
      jsonb_agg(
        jsonb_build_object('day', x.d, 'sold', x.sold)
        ORDER BY x.d
      ),
      '[]'::JSONB
    )
    INTO v_days
    FROM (
      SELECT
        to_char((timezone('utc', COALESCE(t.purchased_at, t.created_at)))::date, 'YYYY-MM-DD') AS d,
        COUNT(*)::INTEGER AS sold
      FROM public.tickets t
      WHERE t.event_id = p_event_id
        AND t.payment_status = 'paid'
      GROUP BY 1
    ) x;
  END IF;

  RETURN jsonb_build_object(
    'eventId', p_event_id,
    'title', v_title,
    'status', v_status,
    'startsAt', v_starts_at,
    'endsAt', v_ends_at,
    'ticketsSold', COALESCE(v_sold, 0),
    'ticketsRemaining', v_remaining,
    'capacityTotal', v_capacity,
    'capacityKnown', COALESCE(v_capacity_known, FALSE),
    'offersActive', COALESCE(v_offers_active, 0),
    'offersTotal', COALESCE(v_offers_total, 0),
    'ticketsUsed', COALESCE(v_used, 0),
    'ticketsRefunded', COALESCE(v_refunded, 0),
    'organizerNetFcfa', v_net,
    'hasRevenue', COALESCE(v_has_revenue, FALSE),
    'isFree', COALESCE(v_is_free, FALSE),
    'period', v_period,
    'saleStartsAt', v_sale_starts,
    'saleEndsAt', v_sale_ends,
    'salesByDay', COALESCE(v_days, '[]'::JSONB),
    'offers', COALESCE(v_offers, '[]'::JSONB)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_event_analytics(UUID, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_event_analytics(UUID, TEXT) FROM anon;
GRANT EXECUTE ON FUNCTION public.get_event_analytics(UUID, TEXT) TO authenticated;

COMMENT ON FUNCTION public.get_event_analytics(UUID, TEXT) IS
  'Phase 10 — agrégats analytics d’un événement. Organisateur propriétaire uniquement. '
  'Pas de token, QR, PII acheteur, secret PayTech. Revenu = event_metrics.organizer_revenue_fcfa.';
