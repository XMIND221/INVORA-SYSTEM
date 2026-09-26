-- Inbox organisateur : claim invité + scan validé / refusé (templates Phase 3).

CREATE OR REPLACE FUNCTION public.notification_kind_is_transactional(p_kind TEXT)
RETURNS BOOLEAN
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT p_kind IN (
    'payment_confirmed',
    'ticket_purchased',
    'ticket_available',
    'ticket_generated',
    'purchase_confirmed',
    'event_updated',
    'event_cancelled',
    'ticket_distributed',
    'invitation_claimed',
    'invitation_claimed_org',
    'access_used',
    'ticket_used',
    'security_incident'
  );
$$;

CREATE OR REPLACE FUNCTION public._notifications_enrich_payload()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_dedupe TEXT;
  v_event UUID;
  v_route TEXT;
BEGIN
  v_dedupe := NEW.payload ->> 'dedupeKey';

  v_event := NULLIF(NEW.payload ->> 'eventId', '')::UUID;
  IF v_event IS NULL AND NEW.payload ? 'eventId' AND jsonb_typeof(NEW.payload -> 'eventId') = 'string' THEN
    BEGIN
      v_event := (NEW.payload ->> 'eventId')::UUID;
    EXCEPTION WHEN OTHERS THEN
      v_event := NULL;
    END;
  END IF;

  v_route := CASE
    WHEN NEW.type IN ('payment_confirmed', 'ticket_purchased', 'ticket_available', 'ticket_generated', 'purchase_confirmed')
      THEN '/(tabs)/wallet'
    WHEN NEW.type IN ('event_reminder', 'event_updated', 'event_cancelled', 'favorite_event')
      THEN CASE WHEN v_event IS NOT NULL THEN '/(tabs)/wallet' ELSE '/(tabs)/compte/notifications' END
    WHEN NEW.type = 'favorite_venue' AND v_event IS NOT NULL
      THEN '/(tabs)/accueil'
    WHEN NEW.type IN ('invitation_claimed', 'invitation_claimed_org') AND v_event IS NOT NULL
      THEN '/(tabs)/evenements/' || v_event::TEXT
    WHEN NEW.type IN ('access_used', 'ticket_used', 'security_incident') AND v_event IS NOT NULL
      THEN '/(tabs)/evenements/' || v_event::TEXT || '/jour-j'
    ELSE '/(tabs)/compte/notifications'
  END;

  NEW.payload := COALESCE(NEW.payload, '{}'::JSONB)
    || jsonb_build_object('route', COALESCE(NEW.payload ->> 'route', v_route));

  IF v_dedupe IS NULL AND (NEW.payload ->> 'dedupeKey') IS NOT NULL THEN
    NULL;
  END IF;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.notify_organizer_on_invitation_claimed()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_org UUID;
  v_title TEXT;
  v_holder TEXT;
BEGIN
  IF NEW.claimed IS NOT TRUE THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'UPDATE' AND OLD.claimed IS TRUE THEN
    RETURN NEW;
  END IF;

  SELECT e.organizer_id, e.title INTO v_org, v_title
  FROM public.events e
  WHERE e.id = NEW.event_id;

  IF v_org IS NULL THEN
    RETURN NEW;
  END IF;

  v_holder := trim(COALESCE(NEW.guest_first_name, '') || ' ' || COALESCE(NEW.guest_last_name, ''));
  IF v_holder = '' THEN
    v_holder := 'Invité';
  END IF;

  BEGIN
    PERFORM public.emit_notification_once(
      'invitation_claimed_org',
      'organizer',
      v_org,
      'claim:' || NEW.id::TEXT,
      NEW.event_id,
      NULL,
      'invitation',
      NEW.id,
      jsonb_build_object(
        'event_name', COALESCE(v_title, 'Événement'),
        'holder_name', v_holder,
        'route', '/(tabs)/evenements/' || NEW.event_id::TEXT
      ),
      ARRAY['in_app', 'push']::public.notification_channel[]
    );
  EXCEPTION WHEN OTHERS THEN
    NULL;
  END;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_invitation_claimed_notify ON public.invitations;
CREATE TRIGGER trg_invitation_claimed_notify
  AFTER INSERT OR UPDATE OF claimed, status ON public.invitations
  FOR EACH ROW
  WHEN (NEW.claimed IS TRUE)
  EXECUTE FUNCTION public.notify_organizer_on_invitation_claimed();

CREATE OR REPLACE FUNCTION public.notify_organizer_on_scan()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_org UUID;
  v_title TEXT;
  v_holder TEXT;
  v_kind TEXT;
  v_cat public.notification_category;
  v_message TEXT;
BEGIN
  SELECT e.organizer_id, e.title INTO v_org, v_title
  FROM public.events e
  WHERE e.id = NEW.event_id;

  IF v_org IS NULL THEN
    RETURN NEW;
  END IF;

  v_holder := trim(COALESCE(NEW.guest_first_name, '') || ' ' || COALESCE(NEW.guest_last_name, ''));
  IF v_holder = '' THEN
    v_holder := 'Invité';
  END IF;

  IF NEW.result = 'valid' THEN
    v_kind := 'access_used';
    v_cat := 'inviter';
    v_message := 'Entrée validée';
  ELSE
    v_kind := 'security_incident';
    v_cat := 'scanner';
    v_message := COALESCE(NEW.denial_reason::TEXT, 'Scan refusé');
  END IF;

  BEGIN
    PERFORM public.emit_notification_once(
      v_kind,
      v_cat,
      v_org,
      'scan:' || NEW.id::TEXT,
      NEW.event_id,
      NEW.scanner_id,
      'scan',
      NEW.id,
      jsonb_build_object(
        'event_name', COALESCE(v_title, 'Événement'),
        'holder_name', v_holder,
        'scan_time', to_char(COALESCE(NEW.scanned_at, NOW()), 'HH24:MI'),
        'message', v_message,
        'route', '/(tabs)/evenements/' || NEW.event_id::TEXT || '/jour-j'
      ),
      ARRAY['in_app', 'push']::public.notification_channel[]
    );
  EXCEPTION WHEN OTHERS THEN
    NULL;
  END;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_scan_notify_organizer ON public.scans;
CREATE TRIGGER trg_scan_notify_organizer
  AFTER INSERT ON public.scans
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_organizer_on_scan();
