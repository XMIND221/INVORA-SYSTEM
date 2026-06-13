-- PHASE 29 — Smart Wallet Premium (analytics + audit)

CREATE TYPE public.wallet_activity_kind AS ENUM (
  'received',
  'opened',
  'shared',
  'downloaded',
  'calendar_added',
  'used',
  'expired'
);

-- Événements wallet (agrégat par user + event)
CREATE TABLE IF NOT EXISTS public.wallet_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  pass_count INTEGER NOT NULL DEFAULT 0,
  next_pass_at TIMESTAMPTZ,
  last_activity_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, event_id)
);

CREATE INDEX IF NOT EXISTS idx_wallet_events_user ON public.wallet_events (user_id, next_pass_at);

-- Journal activité wallet
CREATE TABLE IF NOT EXISTS public.wallet_activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  access_id UUID,
  event_id UUID REFERENCES public.events (id) ON DELETE SET NULL,
  activity_kind public.wallet_activity_kind NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wallet_activity_user ON public.wallet_activity_logs (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_wallet_activity_access ON public.wallet_activity_logs (access_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.wallet_download_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  access_id UUID NOT NULL,
  download_kind TEXT NOT NULL CHECK (download_kind IN ('pdf', 'image', 'apple_wallet', 'google_wallet')),
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wallet_download_access ON public.wallet_download_logs (access_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.wallet_share_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  access_id UUID NOT NULL,
  share_channel TEXT NOT NULL DEFAULT 'app',
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wallet_share_access ON public.wallet_share_logs (access_id, created_at DESC);

ALTER TABLE public.wallet_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_download_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_share_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "wallet_events_deny" ON public.wallet_events FOR ALL USING (FALSE);
CREATE POLICY "wallet_activity_deny" ON public.wallet_activity_logs FOR ALL USING (FALSE);
CREATE POLICY "wallet_download_deny" ON public.wallet_download_logs FOR ALL USING (FALSE);
CREATE POLICY "wallet_share_deny" ON public.wallet_share_logs FOR ALL USING (FALSE);

CREATE OR REPLACE FUNCTION public.log_wallet_activity(
  p_access_id UUID,
  p_activity_kind public.wallet_activity_kind,
  p_event_id UUID DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
  v_uid UUID := auth.uid();
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;

  INSERT INTO public.wallet_activity_logs (user_id, access_id, event_id, activity_kind, metadata)
  VALUES (v_uid, p_access_id, p_event_id, p_activity_kind, p_metadata)
  RETURNING id INTO v_id;

  IF p_event_id IS NOT NULL THEN
    INSERT INTO public.wallet_events (user_id, event_id, pass_count, last_activity_at, updated_at)
    VALUES (v_uid, p_event_id, 1, NOW(), NOW())
    ON CONFLICT (user_id, event_id) DO UPDATE SET
      last_activity_at = NOW(),
      updated_at = NOW();
  END IF;

  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.log_wallet_download(
  p_access_id UUID,
  p_download_kind TEXT DEFAULT 'pdf',
  p_metadata JSONB DEFAULT '{}'::JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;

  INSERT INTO public.wallet_download_logs (user_id, access_id, download_kind, metadata)
  VALUES (auth.uid(), p_access_id, p_download_kind, p_metadata)
  RETURNING id INTO v_id;

  PERFORM public.log_wallet_activity(p_access_id, 'downloaded', NULL, jsonb_build_object('kind', p_download_kind));
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.log_wallet_share(
  p_access_id UUID,
  p_share_channel TEXT DEFAULT 'app',
  p_metadata JSONB DEFAULT '{}'::JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;

  INSERT INTO public.wallet_share_logs (user_id, access_id, share_channel, metadata)
  VALUES (auth.uid(), p_access_id, p_share_channel, p_metadata)
  RETURNING id INTO v_id;

  PERFORM public.log_wallet_activity(p_access_id, 'shared', NULL, jsonb_build_object('channel', p_share_channel));
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_wallet_activity_timeline(
  p_user_id UUID DEFAULT auth.uid(),
  p_limit INTEGER DEFAULT 30
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_user_id IS NULL OR p_user_id <> auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  RETURN (
    SELECT coalesce(jsonb_agg(row_to_json(t) ORDER BY t.at DESC), '[]'::JSONB)
    FROM (
      SELECT
        wal.id,
        wal.access_id AS "accessId",
        wal.event_id AS "eventId",
        wal.activity_kind::TEXT AS kind,
        wal.created_at AS at,
        wal.metadata
      FROM public.wallet_activity_logs wal
      WHERE wal.user_id = p_user_id
      ORDER BY wal.created_at DESC
      LIMIT greatest(p_limit, 1)
    ) t
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.get_wallet_smart_summary(p_user_id UUID DEFAULT auth.uid())
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_analytics JSONB;
BEGIN
  IF p_user_id IS NULL OR p_user_id <> auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT public.get_wallet_access_analytics(p_user_id) INTO v_analytics;

  RETURN jsonb_build_object(
    'analytics', v_analytics,
    'timeline', public.get_wallet_activity_timeline(p_user_id, 8)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.log_wallet_activity(UUID, public.wallet_activity_kind, UUID, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.log_wallet_download(UUID, TEXT, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.log_wallet_share(UUID, TEXT, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_wallet_activity_timeline(UUID, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_wallet_smart_summary(UUID) TO authenticated;
