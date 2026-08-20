-- PHASE 7 — Billets multiples (notifications pluriel + quantité dans le payload)
-- Le moteur d’émission N tickets / anti-survente / PayTech total existe déjà
-- (initiate_vendre_checkout, _complete_ticket_payment_internal).
-- Cette migration ne touche que le libellé d’achat pour quantity > 1.

UPDATE public.notification_templates
SET
  subject_template = 'Achat confirmé',
  body_template = 'Votre achat de {{quantity}} {{ticket_word}} pour {{event_name}} est confirmé.'
WHERE slug = 'ticket_purchased'
  AND channel IN ('in_app', 'push');

CREATE OR REPLACE FUNCTION public.ensure_purchase_notifications(p_transaction_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tx public.transactions%ROWTYPE;
  v_event public.events%ROWTYPE;
  v_ticket public.tickets%ROWTYPE;
  v_type_name TEXT;
  v_emitted INTEGER := 0;
  v_qty INTEGER;
  v_ticket_word TEXT;
BEGIN
  SELECT * INTO v_tx FROM public.transactions WHERE id = p_transaction_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', FALSE, 'error', 'transaction_not_found');
  END IF;

  IF v_tx.payment_status IS DISTINCT FROM 'paid'::public.payment_status THEN
    RETURN jsonb_build_object('ok', TRUE, 'skipped', 'not_paid');
  END IF;

  IF v_tx.user_id IS NULL THEN
    RETURN jsonb_build_object('ok', TRUE, 'skipped', 'no_user');
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = v_tx.event_id;

  v_qty := GREATEST(COALESCE(v_tx.quantity, 1), 1);
  v_ticket_word := CASE WHEN v_qty > 1 THEN 'billets' ELSE 'billet' END;

  IF public.emit_notification_once(
    'payment_confirmed',
    'vendre',
    v_tx.user_id,
    'payment_confirmed:' || v_tx.id::TEXT,
    v_tx.event_id,
    NULL,
    'transaction',
    v_tx.id,
    jsonb_build_object(
      'event_name', COALESCE(v_event.title, 'Événement'),
      'amount', COALESCE(v_tx.gross_fcfa, v_tx.amount_cents, 0),
      'quantity', v_qty
    ),
    ARRAY['in_app', 'push']::public.notification_channel[]
  ) IS NOT NULL THEN
    v_emitted := v_emitted + 1;
  END IF;

  IF public.emit_notification_once(
    'ticket_purchased',
    'vendre',
    v_tx.user_id,
    'ticket_purchased:' || v_tx.id::TEXT,
    v_tx.event_id,
    NULL,
    'transaction',
    v_tx.id,
    jsonb_build_object(
      'event_name', COALESCE(v_event.title, 'Événement'),
      'quantity', v_qty,
      'ticket_word', v_ticket_word
    ),
    ARRAY['in_app', 'push']::public.notification_channel[]
  ) IS NOT NULL THEN
    v_emitted := v_emitted + 1;
  END IF;

  FOR v_ticket IN
    SELECT * FROM public.tickets WHERE transaction_id = p_transaction_id
  LOOP
    SELECT name INTO v_type_name FROM public.ticket_types WHERE id = v_ticket.ticket_type_id;
    IF public.emit_notification_once(
      'ticket_available',
      'vendre',
      COALESCE(v_ticket.user_id, v_tx.user_id),
      'ticket_available:' || v_ticket.id::TEXT,
      v_ticket.event_id,
      NULL,
      'ticket',
      v_ticket.id,
      jsonb_build_object(
        'event_name', COALESCE(v_event.title, 'Événement'),
        'ticket_type', COALESCE(v_type_name, 'Billet'),
        'quantity', v_qty
      ),
      ARRAY['in_app', 'push']::public.notification_channel[]
    ) IS NOT NULL THEN
      v_emitted := v_emitted + 1;
    END IF;
  END LOOP;

  RETURN jsonb_build_object('ok', TRUE, 'emitted', v_emitted);
END;
$$;

REVOKE ALL ON FUNCTION public.ensure_purchase_notifications(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ensure_purchase_notifications(UUID) TO service_role;

COMMENT ON FUNCTION public.ensure_purchase_notifications(UUID) IS
  'Phase 7 — notifications d achat avec quantity/ticket_word (1 notif commande + N ticket_available).';

CREATE OR REPLACE FUNCTION public.trg_notify_payment_confirmed()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID;
  v_event public.events%ROWTYPE;
  v_is_new_paid BOOLEAN;
  v_qty INTEGER;
  v_ticket_word TEXT;
BEGIN
  v_is_new_paid := (
    NEW.payment_status = 'paid'::public.payment_status
    AND (
      TG_OP = 'INSERT'
      OR OLD.payment_status IS DISTINCT FROM 'paid'::public.payment_status
    )
  );

  IF NOT v_is_new_paid THEN
    RETURN NEW;
  END IF;

  v_user := COALESCE(
    NEW.user_id,
    (SELECT pa.user_id FROM public.payment_attempts pa
     WHERE pa.transaction_id = NEW.id AND pa.user_id IS NOT NULL
     ORDER BY pa.created_at DESC LIMIT 1)
  );

  IF v_user IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT e.* INTO v_event FROM public.events e WHERE e.id = NEW.event_id;
  IF NOT FOUND THEN
    RETURN NEW;
  END IF;

  v_qty := GREATEST(COALESCE(NEW.quantity, 1), 1);
  v_ticket_word := CASE WHEN v_qty > 1 THEN 'billets' ELSE 'billet' END;

  PERFORM public.emit_notification_once(
    'payment_confirmed',
    'vendre',
    v_user,
    'payment_confirmed:' || NEW.id::TEXT,
    v_event.id,
    NULL,
    'transaction',
    NEW.id,
    jsonb_build_object(
      'event_name', v_event.title,
      'amount', COALESCE(NEW.gross_fcfa, NEW.amount_cents),
      'quantity', v_qty
    ),
    ARRAY['in_app', 'email', 'push']::public.notification_channel[]
  );

  PERFORM public.emit_notification_once(
    'ticket_purchased',
    'vendre',
    v_user,
    'ticket_purchased:' || NEW.id::TEXT,
    v_event.id,
    NULL,
    'transaction',
    NEW.id,
    jsonb_build_object(
      'event_name', v_event.title,
      'quantity', v_qty,
      'ticket_word', v_ticket_word
    ),
    ARRAY['in_app', 'push']::public.notification_channel[]
  );

  IF v_event.organizer_id IS NOT NULL THEN
    PERFORM public.emit_notification_once(
      'payment_received',
      'organizer',
      v_event.organizer_id,
      'payment_received:' || NEW.id::TEXT,
      v_event.id,
      NULL,
      'transaction',
      NEW.id,
      jsonb_build_object(
        'event_name', v_event.title,
        'amount', COALESCE(NEW.gross_fcfa, NEW.amount_cents),
        'quantity', v_qty
      ),
      ARRAY['in_app']::public.notification_channel[]
    );
  END IF;

  RETURN NEW;
END;
$$;
