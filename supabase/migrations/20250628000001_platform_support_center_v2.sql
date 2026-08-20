DO $$ BEGIN
  CREATE TYPE public.support_ticket_priority AS ENUM ('low', 'normal', 'high', 'urgent');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;


ALTER TABLE public.platform_support_tickets
  ADD COLUMN IF NOT EXISTS reference TEXT,
  ADD COLUMN IF NOT EXISTS priority public.support_ticket_priority NOT NULL DEFAULT 'normal',
  ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'user_app',
  ADD COLUMN IF NOT EXISTS last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE UNIQUE INDEX IF NOT EXISTS idx_platform_support_tickets_reference
  ON public.platform_support_tickets (reference)
  WHERE reference IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_platform_support_tickets_inbox
  ON public.platform_support_tickets (status, priority DESC, last_message_at DESC);

CREATE TABLE IF NOT EXISTS public.platform_support_ticket_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES public.platform_support_tickets (id) ON DELETE CASCADE,
  author_user_id UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  author_role TEXT NOT NULL CHECK (author_role IN ('user', 'admin', 'system')),
  author_name TEXT,
  body TEXT NOT NULL,
  is_internal BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_support_ticket_messages_ticket
  ON public.platform_support_ticket_messages (ticket_id, created_at ASC);

-- Références lisibles pour tickets existants
UPDATE public.platform_support_tickets
SET reference = 'INV-' || upper(substr(replace(id::text, '-', ''), 1, 8))
WHERE reference IS NULL;

CREATE OR REPLACE FUNCTION public._support_ticket_reference()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  v_seq BIGINT;
BEGIN
  SELECT COUNT(*) + 1 INTO v_seq FROM public.platform_support_tickets;
  RETURN 'INV-' || to_char(NOW() AT TIME ZONE 'UTC', 'YYMMDD') || '-' || lpad(v_seq::TEXT, 4, '0');
END;
$$;

CREATE OR REPLACE FUNCTION public.get_platform_admin_support_dashboard()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_super_admin();

  RETURN (
    SELECT jsonb_build_object(
      'open', COUNT(*) FILTER (WHERE status = 'open'),
      'inProgress', COUNT(*) FILTER (WHERE status = 'in_progress'),
      'resolved', COUNT(*) FILTER (WHERE status = 'resolved'),
      'closed', COUNT(*) FILTER (WHERE status = 'closed'),
      'urgent', COUNT(*) FILTER (WHERE priority = 'urgent' AND status IN ('open', 'in_progress')),
      'today', COUNT(*) FILTER (WHERE created_at >= date_trunc('day', NOW())),
      'byCategory', COALESCE((
        SELECT jsonb_object_agg(category, cnt)
        FROM (
          SELECT category, COUNT(*)::INTEGER AS cnt
          FROM public.platform_support_tickets
          WHERE status IN ('open', 'in_progress')
          GROUP BY category
        ) c
      ), '{}'::JSONB)
    )
    FROM public.platform_support_tickets
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.list_platform_admin_support_tickets(
  p_status TEXT DEFAULT NULL,
  p_category TEXT DEFAULT NULL,
  p_priority TEXT DEFAULT NULL,
  p_search TEXT DEFAULT NULL,
  p_limit INTEGER DEFAULT 50,
  p_offset INTEGER DEFAULT 0
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_search TEXT := NULLIF(trim(COALESCE(p_search, '')), '');
  v_limit INTEGER := GREATEST(1, LEAST(COALESCE(p_limit, 50), 100));
  v_offset INTEGER := GREATEST(0, COALESCE(p_offset, 0));
  v_rows JSONB;
  v_total BIGINT;
BEGIN
  PERFORM public.assert_super_admin();

  SELECT COUNT(*) INTO v_total
  FROM public.platform_support_tickets t
  WHERE (p_status IS NULL OR t.status::TEXT = p_status)
    AND (p_category IS NULL OR t.category = p_category)
    AND (p_priority IS NULL OR t.priority::TEXT = p_priority)
    AND (v_search IS NULL OR (
      t.subject ILIKE '%' || v_search || '%'
      OR t.message ILIKE '%' || v_search || '%'
      OR COALESCE(t.user_email, '') ILIKE '%' || v_search || '%'
      OR COALESCE(t.user_name, '') ILIKE '%' || v_search || '%'
      OR COALESCE(t.reference, '') ILIKE '%' || v_search || '%'
    ));

  SELECT COALESCE(jsonb_agg(row_to_json(ticket)::JSONB), '[]'::JSONB)
  INTO v_rows
  FROM (
    SELECT
      t.id,
      t.reference,
      t.subject,
      left(t.message, 160) AS preview,
      t.category,
      t.priority::TEXT AS priority,
      t.status::TEXT AS status,
      t.source,
      t.user_id AS "userId",
      t.user_email AS "userEmail",
      t.user_name AS "userName",
      t.resolution_note AS "resolutionNote",
      t.created_at AS "createdAt",
      t.updated_at AS "updatedAt",
      t.last_message_at AS "lastMessageAt",
      (
        SELECT COUNT(*)::INTEGER
        FROM public.platform_support_ticket_messages m
        WHERE m.ticket_id = t.id
      ) AS "messageCount"
    FROM public.platform_support_tickets t
    WHERE (p_status IS NULL OR t.status::TEXT = p_status)
      AND (p_category IS NULL OR t.category = p_category)
      AND (p_priority IS NULL OR t.priority::TEXT = p_priority)
      AND (v_search IS NULL OR (
        t.subject ILIKE '%' || v_search || '%'
        OR t.message ILIKE '%' || v_search || '%'
        OR COALESCE(t.user_email, '') ILIKE '%' || v_search || '%'
        OR COALESCE(t.user_name, '') ILIKE '%' || v_search || '%'
        OR COALESCE(t.reference, '') ILIKE '%' || v_search || '%'
      ))
    ORDER BY
      CASE t.priority
        WHEN 'urgent' THEN 0
        WHEN 'high' THEN 1
        WHEN 'normal' THEN 2
        ELSE 3
      END,
      t.last_message_at DESC
    LIMIT v_limit OFFSET v_offset
  ) ticket;

  RETURN jsonb_build_object('total', v_total, 'rows', v_rows);
END;
$$;

CREATE OR REPLACE FUNCTION public.get_platform_admin_support_ticket_detail(p_ticket_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_ticket public.platform_support_tickets%ROWTYPE;
  v_messages JSONB;
  v_user JSONB;
BEGIN
  PERFORM public.assert_super_admin();

  SELECT * INTO v_ticket FROM public.platform_support_tickets WHERE id = p_ticket_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'ticket_not_found'; END IF;

  SELECT COALESCE(jsonb_agg(row_to_json(m)::JSONB ORDER BY m."createdAt"), '[]'::JSONB)
  INTO v_messages
  FROM (
    SELECT
      msg.id,
      msg.author_role AS "authorRole",
      msg.author_name AS "authorName",
      msg.body,
      msg.is_internal AS "isInternal",
      msg.created_at AS "createdAt"
    FROM public.platform_support_ticket_messages msg
    WHERE msg.ticket_id = p_ticket_id
    ORDER BY msg.created_at ASC
  ) m;

  IF v_messages = '[]'::JSONB THEN
    v_messages := jsonb_build_array(jsonb_build_object(
      'id', v_ticket.id,
      'authorRole', 'user',
      'authorName', COALESCE(v_ticket.user_name, v_ticket.user_email, 'Utilisateur'),
      'body', v_ticket.message,
      'isInternal', FALSE,
      'createdAt', v_ticket.created_at
    ));
  END IF;

  IF v_ticket.user_id IS NOT NULL THEN
    SELECT jsonb_build_object(
      'id', p.id,
      'fullName', p.full_name,
      'email', p.email,
      'phone', p.phone,
      'accountStatus', p.account_status
    )
    INTO v_user
    FROM public.profiles p
    WHERE p.id = v_ticket.user_id;
  END IF;

  RETURN jsonb_build_object(
    'id', v_ticket.id,
    'reference', v_ticket.reference,
    'subject', v_ticket.subject,
    'message', v_ticket.message,
    'category', v_ticket.category,
    'priority', v_ticket.priority,
    'status', v_ticket.status,
    'source', v_ticket.source,
    'userEmail', v_ticket.user_email,
    'userName', v_ticket.user_name,
    'userId', v_ticket.user_id,
    'resolutionNote', v_ticket.resolution_note,
    'createdAt', v_ticket.created_at,
    'updatedAt', v_ticket.updated_at,
    'lastMessageAt', v_ticket.last_message_at,
    'user', v_user,
    'messages', v_messages
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.platform_admin_reply_support_ticket(
  p_ticket_id UUID,
  p_body TEXT,
  p_status TEXT DEFAULT NULL,
  p_priority TEXT DEFAULT NULL,
  p_is_internal BOOLEAN DEFAULT FALSE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_body TEXT := NULLIF(trim(COALESCE(p_body, '')), '');
  v_admin_name TEXT;
  v_msg_id UUID;
BEGIN
  PERFORM public.assert_super_admin();

  IF v_body IS NULL THEN RAISE EXCEPTION 'body_required'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.platform_support_tickets WHERE id = p_ticket_id) THEN
    RAISE EXCEPTION 'ticket_not_found';
  END IF;

  SELECT full_name INTO v_admin_name FROM public.profiles WHERE id = auth.uid();

  INSERT INTO public.platform_support_ticket_messages (
    ticket_id, author_user_id, author_role, author_name, body, is_internal
  )
  VALUES (
    p_ticket_id, auth.uid(), 'admin', COALESCE(v_admin_name, 'Équipe INVORA'), v_body, COALESCE(p_is_internal, FALSE)
  )
  RETURNING id INTO v_msg_id;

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
    assigned_admin_id = auth.uid(),
    last_message_at = NOW(),
    updated_at = NOW(),
    resolution_note = CASE
      WHEN p_status IN ('resolved', 'closed') AND NOT COALESCE(p_is_internal, FALSE) THEN v_body
      ELSE resolution_note
    END
  WHERE id = p_ticket_id;

  PERFORM public.log_platform_admin_action(
    'admin.support_reply',
    'support_ticket',
    p_ticket_id,
    jsonb_build_object('messageId', v_msg_id, 'status', p_status, 'internal', p_is_internal)
  );

  RETURN jsonb_build_object('ok', TRUE, 'messageId', v_msg_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.platform_admin_create_support_ticket(
  p_subject TEXT,
  p_message TEXT,
  p_category TEXT DEFAULT 'reclamation',
  p_priority TEXT DEFAULT 'normal',
  p_user_email TEXT DEFAULT NULL,
  p_user_name TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_subject TEXT := NULLIF(trim(COALESCE(p_subject, '')), '');
  v_message TEXT := NULLIF(trim(COALESCE(p_message, '')), '');
  v_user_id UUID;
  v_ticket_id UUID;
  v_ref TEXT;
BEGIN
  PERFORM public.assert_super_admin();

  IF v_subject IS NULL OR v_message IS NULL THEN RAISE EXCEPTION 'subject_and_message_required'; END IF;

  IF p_user_email IS NOT NULL THEN
    SELECT id INTO v_user_id FROM public.profiles WHERE lower(email) = lower(trim(p_user_email)) LIMIT 1;
  END IF;

  v_ref := public._support_ticket_reference();

  INSERT INTO public.platform_support_tickets (
    reference, user_id, user_email, user_name, subject, message, category,
    priority, status, source, assigned_admin_id, last_message_at
  )
  VALUES (
    v_ref,
    v_user_id,
    NULLIF(trim(COALESCE(p_user_email, '')), ''),
    NULLIF(trim(COALESCE(p_user_name, '')), ''),
    v_subject,
    v_message,
    COALESCE(NULLIF(trim(p_category), ''), 'reclamation'),
    COALESCE(p_priority, 'normal')::public.support_ticket_priority,
    'open',
    'admin',
    auth.uid(),
    NOW()
  )
  RETURNING id INTO v_ticket_id;

  INSERT INTO public.platform_support_ticket_messages (
    ticket_id, author_user_id, author_role, author_name, body
  )
  VALUES (
    v_ticket_id, auth.uid(), 'admin', 'INVORA Support', v_message
  );

  PERFORM public.log_platform_admin_action(
    'admin.support_create',
    'support_ticket',
    v_ticket_id,
    jsonb_build_object('reference', v_ref)
  );

  RETURN jsonb_build_object('ok', TRUE, 'ticketId', v_ticket_id, 'reference', v_ref);
END;
$$;

-- Backfill message initial pour tickets existants
INSERT INTO public.platform_support_ticket_messages (ticket_id, author_role, author_name, body, created_at)
SELECT
  t.id,
  'user',
  COALESCE(t.user_name, t.user_email, 'Utilisateur'),
  t.message,
  t.created_at
FROM public.platform_support_tickets t
WHERE NOT EXISTS (
  SELECT 1 FROM public.platform_support_ticket_messages m WHERE m.ticket_id = t.id
);

ALTER TABLE public.platform_support_ticket_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS platform_support_messages_super_admin ON public.platform_support_ticket_messages;
CREATE POLICY platform_support_messages_super_admin ON public.platform_support_ticket_messages
  FOR ALL
  USING (public.user_has_permission('admin.global'))
  WITH CHECK (public.user_has_permission('admin.global'));


GRANT EXECUTE ON FUNCTION public.get_platform_admin_support_dashboard() TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_platform_admin_support_tickets(TEXT, TEXT, TEXT, TEXT, INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_platform_admin_support_ticket_detail(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.platform_admin_reply_support_ticket(UUID, TEXT, TEXT, TEXT, BOOLEAN) TO authenticated;
GRANT EXECUTE ON FUNCTION public.platform_admin_create_support_ticket(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT) TO authenticated;

-- Drop old 3-arg overload if exists (signature changed)
DROP FUNCTION IF EXISTS public.list_platform_admin_support_tickets(TEXT, INTEGER, INTEGER);
