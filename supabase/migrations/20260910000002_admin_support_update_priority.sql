-- Support admin : changer statut et/ou priorité sans message de réponse.

DROP FUNCTION IF EXISTS public.platform_admin_update_support_ticket(UUID, TEXT, TEXT);

CREATE OR REPLACE FUNCTION public.platform_admin_update_support_ticket(
  p_ticket_id UUID,
  p_status TEXT DEFAULT NULL,
  p_resolution_note TEXT DEFAULT NULL,
  p_priority TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_super_admin();

  IF p_status IS NULL AND p_priority IS NULL THEN
    RAISE EXCEPTION 'status_or_priority_required';
  END IF;

  IF p_status IS NOT NULL AND p_status NOT IN ('open', 'in_progress', 'resolved', 'closed') THEN
    RAISE EXCEPTION 'invalid_status';
  END IF;

  IF p_priority IS NOT NULL AND p_priority NOT IN ('low', 'normal', 'high', 'urgent') THEN
    RAISE EXCEPTION 'invalid_priority';
  END IF;

  UPDATE public.platform_support_tickets
  SET
    status = CASE
      WHEN p_status IS NOT NULL THEN p_status::public.support_ticket_status
      ELSE status
    END,
    priority = CASE
      WHEN p_priority IS NOT NULL THEN p_priority::public.support_ticket_priority
      ELSE priority
    END,
    resolution_note = COALESCE(p_resolution_note, resolution_note),
    assigned_admin_id = auth.uid(),
    updated_at = NOW()
  WHERE id = p_ticket_id;

  IF NOT FOUND THEN RAISE EXCEPTION 'ticket_not_found'; END IF;

  PERFORM public.log_platform_admin_action(
    'admin.support_update',
    'support_ticket',
    p_ticket_id,
    jsonb_build_object('status', p_status, 'priority', p_priority)
  );

  RETURN jsonb_build_object(
    'ok', TRUE,
    'ticketId', p_ticket_id,
    'status', p_status,
    'priority', p_priority
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.platform_admin_update_support_ticket(UUID, TEXT, TEXT, TEXT) TO authenticated;
