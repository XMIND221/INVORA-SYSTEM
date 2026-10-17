-- Support utilisateur (profil) + lecture temps réel pour le super admin.
-- Aucune date d'échéance inventée : les abonnements n'ont qu'un statut.

CREATE INDEX IF NOT EXISTS idx_platform_support_tickets_user
  ON public.platform_support_tickets (user_id, last_message_at DESC);

DROP POLICY IF EXISTS platform_support_tickets_own ON public.platform_support_tickets;
CREATE POLICY platform_support_tickets_own ON public.platform_support_tickets
  FOR SELECT
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS platform_support_messages_own ON public.platform_support_ticket_messages;
CREATE POLICY platform_support_messages_own ON public.platform_support_ticket_messages
  FOR SELECT
  USING (
    is_internal = FALSE
    AND EXISTS (
      SELECT 1
      FROM public.platform_support_tickets t
      WHERE t.id = ticket_id
        AND t.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS credit_wallets_super_admin_read ON public.credit_wallets;
CREATE POLICY credit_wallets_super_admin_read ON public.credit_wallets
  FOR SELECT
  USING (public.user_has_permission('admin.global'));

DROP POLICY IF EXISTS credit_transactions_super_admin_read ON public.credit_transactions;
CREATE POLICY credit_transactions_super_admin_read ON public.credit_transactions
  FOR SELECT
  USING (public.user_has_permission('admin.global'));

DROP POLICY IF EXISTS payment_transactions_super_admin_read ON public.payment_transactions;
CREATE POLICY payment_transactions_super_admin_read ON public.payment_transactions
  FOR SELECT
  USING (public.user_has_permission('admin.global'));

CREATE OR REPLACE FUNCTION public.create_my_support_ticket(
  p_subject TEXT,
  p_message TEXT,
  p_category TEXT DEFAULT 'contact'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_subject TEXT := NULLIF(trim(COALESCE(p_subject, '')), '');
  v_message TEXT := NULLIF(trim(COALESCE(p_message, '')), '');
  v_category TEXT := COALESCE(NULLIF(trim(p_category), ''), 'contact');
  v_name TEXT;
  v_email TEXT;
  v_ticket_id UUID;
  v_ref TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;
  IF v_subject IS NULL OR v_message IS NULL THEN
    RAISE EXCEPTION 'subject_and_message_required';
  END IF;
  IF v_category NOT IN ('contact', 'demande', 'probleme') THEN
    v_category := 'contact';
  END IF;

  SELECT full_name, email INTO v_name, v_email
  FROM public.profiles
  WHERE id = v_uid;

  v_ref := public._support_ticket_reference();

  INSERT INTO public.platform_support_tickets (
    reference, user_id, user_email, user_name, subject, message, category,
    priority, status, source, last_message_at
  )
  VALUES (
    v_ref, v_uid, v_email, v_name, v_subject, v_message, v_category,
    CASE WHEN v_category = 'probleme' THEN 'high'::public.support_ticket_priority ELSE 'normal'::public.support_ticket_priority END,
    'open', 'user_app', NOW()
  )
  RETURNING id INTO v_ticket_id;

  INSERT INTO public.platform_support_ticket_messages (
    ticket_id, author_user_id, author_role, author_name, body
  )
  VALUES (v_ticket_id, v_uid, 'user', COALESCE(v_name, v_email, 'Utilisateur'), v_message);

  RETURN jsonb_build_object('ok', TRUE, 'ticketId', v_ticket_id, 'reference', v_ref);
END;
$$;

CREATE OR REPLACE FUNCTION public.list_my_support_tickets()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;

  RETURN COALESCE((
    SELECT jsonb_agg(row_to_json(t)::JSONB ORDER BY t."lastMessageAt" DESC)
    FROM (
      SELECT
        tk.id,
        tk.reference,
        tk.subject,
        tk.category,
        tk.status::TEXT AS status,
        tk.priority::TEXT AS priority,
        tk.created_at AS "createdAt",
        tk.last_message_at AS "lastMessageAt",
        (
          SELECT m.author_role
          FROM public.platform_support_ticket_messages m
          WHERE m.ticket_id = tk.id AND m.is_internal = FALSE
          ORDER BY m.created_at DESC
          LIMIT 1
        ) AS "lastAuthorRole"
      FROM public.platform_support_tickets tk
      WHERE tk.user_id = v_uid
    ) t
  ), '[]'::JSONB);
END;
$$;

CREATE OR REPLACE FUNCTION public.get_my_support_ticket(p_ticket_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_ticket public.platform_support_tickets%ROWTYPE;
  v_messages JSONB;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;

  SELECT * INTO v_ticket
  FROM public.platform_support_tickets
  WHERE id = p_ticket_id AND user_id = v_uid;

  IF v_ticket.id IS NULL THEN
    RAISE EXCEPTION 'ticket_not_found';
  END IF;

  SELECT COALESCE(jsonb_agg(row_to_json(m)::JSONB ORDER BY m."createdAt"), '[]'::JSONB)
  INTO v_messages
  FROM (
    SELECT
      msg.id,
      msg.author_role AS "authorRole",
      msg.author_name AS "authorName",
      msg.body,
      msg.created_at AS "createdAt"
    FROM public.platform_support_ticket_messages msg
    WHERE msg.ticket_id = v_ticket.id AND msg.is_internal = FALSE
    ORDER BY msg.created_at ASC
  ) m;

  RETURN jsonb_build_object(
    'id', v_ticket.id,
    'reference', v_ticket.reference,
    'subject', v_ticket.subject,
    'category', v_ticket.category,
    'status', v_ticket.status,
    'createdAt', v_ticket.created_at,
    'messages', v_messages
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.reply_my_support_ticket(
  p_ticket_id UUID,
  p_body TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_body TEXT := NULLIF(trim(COALESCE(p_body, '')), '');
  v_ticket public.platform_support_tickets%ROWTYPE;
  v_name TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;
  IF v_body IS NULL THEN
    RAISE EXCEPTION 'message_required';
  END IF;

  SELECT * INTO v_ticket
  FROM public.platform_support_tickets
  WHERE id = p_ticket_id AND user_id = v_uid;

  IF v_ticket.id IS NULL THEN
    RAISE EXCEPTION 'ticket_not_found';
  END IF;
  IF v_ticket.status = 'closed' THEN
    RAISE EXCEPTION 'ticket_closed';
  END IF;

  SELECT full_name INTO v_name FROM public.profiles WHERE id = v_uid;

  INSERT INTO public.platform_support_ticket_messages (
    ticket_id, author_user_id, author_role, author_name, body
  )
  VALUES (v_ticket.id, v_uid, 'user', COALESCE(v_name, 'Utilisateur'), v_body);

  UPDATE public.platform_support_tickets
  SET
    status = CASE WHEN status = 'resolved' THEN 'open'::public.support_ticket_status ELSE status END,
    last_message_at = NOW(),
    updated_at = NOW()
  WHERE id = v_ticket.id;

  RETURN jsonb_build_object('ok', TRUE);
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_my_support_ticket(TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_my_support_tickets() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_support_ticket(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reply_my_support_ticket(UUID, TEXT) TO authenticated;

DO $$
DECLARE
  v_table TEXT;
BEGIN
  FOREACH v_table IN ARRAY ARRAY[
    'platform_support_tickets',
    'platform_support_ticket_messages',
    'organizer_subscriptions',
    'credit_wallets',
    'credit_transactions',
    'payment_transactions',
    'events'
  ]
  LOOP
    IF NOT EXISTS (
      SELECT 1
      FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = v_table
    ) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', v_table);
    END IF;
  END LOOP;
END $$;
