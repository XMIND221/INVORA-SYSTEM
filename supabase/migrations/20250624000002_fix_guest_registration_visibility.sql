-- Sync métriques invités + normalisation téléphone + visibilité collaborateurs

CREATE OR REPLACE FUNCTION public.normalize_phone_e164(p_phone TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT NULLIF(regexp_replace(coalesce(trim(p_phone), ''), '[^0-9]', '', 'g'), '');
$$;

CREATE OR REPLACE FUNCTION public.sync_event_invitation_metrics(p_event_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_created INTEGER := 0;
  v_sent INTEGER := 0;
  v_claimed INTEGER := 0;
  v_downloaded INTEGER := 0;
BEGIN
  SELECT
    COUNT(*)::INTEGER,
    COUNT(*) FILTER (WHERE status IN ('distributed', 'opened', 'claimed', 'scanned') OR distributed_at IS NOT NULL),
    COUNT(*) FILTER (WHERE claimed = TRUE OR status IN ('claimed', 'scanned')),
    COUNT(*) FILTER (WHERE card_downloaded_at IS NOT NULL)
  INTO v_created, v_sent, v_claimed, v_downloaded
  FROM public.invitations
  WHERE event_id = p_event_id
    AND status NOT IN ('cancelled', 'expired');

  INSERT INTO public.event_metrics (event_id, invitations_created, invitations_sent, invitations_claimed, invitations_cards_downloaded)
  VALUES (p_event_id, v_created, v_sent, v_claimed, v_downloaded)
  ON CONFLICT (event_id) DO UPDATE SET
    invitations_created = EXCLUDED.invitations_created,
    invitations_sent = GREATEST(public.event_metrics.invitations_sent, EXCLUDED.invitations_sent),
    invitations_claimed = EXCLUDED.invitations_claimed,
    invitations_cards_downloaded = EXCLUDED.invitations_cards_downloaded,
    updated_at = NOW();
END;
$$;

CREATE OR REPLACE FUNCTION public.trg_invitations_metrics()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM public.sync_event_invitation_metrics(OLD.event_id);
    RETURN OLD;
  END IF;

  PERFORM public.sync_event_invitation_metrics(NEW.event_id);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_invitations_metrics ON public.invitations;
CREATE TRIGGER trg_invitations_metrics
  AFTER INSERT OR UPDATE OR DELETE ON public.invitations
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_invitations_metrics();

-- Backfill métriques existantes
DO $$
DECLARE
  v_event_id UUID;
BEGIN
  FOR v_event_id IN SELECT DISTINCT event_id FROM public.invitations LOOP
    PERFORM public.sync_event_invitation_metrics(v_event_id);
  END LOOP;
END;
$$;

CREATE POLICY "invitations_event_staff" ON public.invitations
  FOR ALL USING (
    public.has_event_role(event_id, ARRAY['owner', 'organizer', 'staff'])
    OR EXISTS (
      SELECT 1 FROM public.event_collaborators ec
      WHERE ec.event_id = invitations.event_id
        AND ec.user_id = auth.uid()
        AND ec.status = 'accepted'
        AND ec.role_id IN ('invitations', 'jour_j')
    )
  );
