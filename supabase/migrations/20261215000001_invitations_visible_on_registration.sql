-- Plus besoin du lien ni du code : dès que l'organisateur enregistre un invité, l'invitation
-- apparaît dans l'onglet Accès du compte dont le numéro WhatsApp VÉRIFIÉ est le même,
-- avec une notification. Avant, il fallait attendre l'envoi WhatsApp (statut « distributed »).
-- Un événement encore en brouillon ne s'affiche pas.

-- 2) Invitations envoyées au numéro vérifié du compte.
CREATE OR REPLACE FUNCTION public.my_phone_invitations()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_phone TEXT := public.my_verified_phone();
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_signed_in');
  END IF;
  IF v_phone IS NULL OR length(v_phone) < 8 THEN
    RETURN jsonb_build_object('ok', true, 'phoneVerified', false, 'items', '[]'::JSONB);
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'phoneVerified', true,
    'items', coalesce((
      SELECT jsonb_agg(row_to_json(x)::JSONB ORDER BY x."startsAt" NULLS LAST)
      FROM (
        SELECT
          i.id AS "invitationId",
          e.id AS "eventId",
          coalesce(nullif(e.slug, ''), e.id::TEXT) AS "eventRef",
          e.title AS "eventTitle",
          e.starts_at AS "startsAt",
          e.location AS "location",
          e.cover_url AS "coverUrl",
          e.creative_category AS "category",
          coalesce(nullif(trim(p.full_name), ''), 'L''organisateur') AS "organizerName",
          coalesce(nullif(trim(i.guest_first_name), ''), 'Invité') AS "firstName",
          coalesce(i.access_type_code, 'standard') AS "accessTypeCode",
          i.status::TEXT AS "status",
          (i.user_id = v_uid OR i.claimed_by = v_uid) AS "mine",
          (coalesce(i.claimed, FALSE) OR i.status IN ('claimed', 'scanned')) AS "claimed",
          (
            SELECT w.id FROM public.wallet_passes w
            WHERE w.user_id = v_uid AND w.pass_type = 'invitation' AND w.reference_id = i.id
            LIMIT 1
          ) AS "walletPassId"
        FROM public.invitations i
        JOIN public.events e ON e.id = i.event_id
        LEFT JOIN public.profiles p ON p.id = e.organizer_id
        WHERE public.normalize_phone_e164(i.guest_phone) = v_phone
          AND i.status IN ('created', 'distributed', 'opened', 'claimed', 'scanned')
          AND e.universe = 'inviter'
          AND e.status NOT IN ('draft'::public.event_status, 'archived'::public.event_status)
          AND coalesce(e.admin_suspended, FALSE) = FALSE
          AND (e.ends_at IS NULL OR e.ends_at > NOW() - INTERVAL '2 days')
      ) x
    ), '[]'::JSONB)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.my_phone_invitations() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_phone_invitations() TO authenticated;

-- 3) Ajouter une invitation à « Mes accès » sans code : le numéro vérifié tient lieu de preuve.
--    Réutilise claim_inviter_guest_access (crédit, portefeuille, appareil) sans le recopier.
CREATE OR REPLACE FUNCTION public.claim_my_phone_invitation(
  p_invitation_id UUID,
  p_device_id TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_phone TEXT := public.my_verified_phone();
  v_inv public.invitations%ROWTYPE;
  v_secret TEXT;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_signed_in');
  END IF;
  IF v_phone IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'phone_not_verified');
  END IF;

  SELECT * INTO v_inv FROM public.invitations WHERE id = p_invitation_id;
  IF NOT FOUND OR public.normalize_phone_e164(v_inv.guest_phone) IS DISTINCT FROM v_phone THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found');
  END IF;
  IF v_inv.status NOT IN ('created', 'distributed', 'opened', 'claimed', 'scanned') THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found');
  END IF;

  v_secret := nullif(trim(v_inv.unique_code), '');
  IF v_secret IS NULL THEN
    SELECT nullif(trim(e.claim_secret_code), '') INTO v_secret
    FROM public.events e WHERE e.id = v_inv.event_id;
  END IF;
  IF v_secret IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_secret');
  END IF;

  RETURN public.claim_inviter_guest_access(v_inv.event_id::TEXT, v_secret, v_phone, p_device_id);
END;
$$;

REVOKE ALL ON FUNCTION public.claim_my_phone_invitation(UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_my_phone_invitation(UUID, TEXT) TO authenticated;

-- 4) Notification dès l'enregistrement de l'invité (et toujours à l'envoi, sans doublon).
CREATE OR REPLACE FUNCTION public._notify_invitation_received_for(p_invitation_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_inv public.invitations%ROWTYPE;
  v_event public.events%ROWTYPE;
  v_phone TEXT;
  v_user UUID;
  v_org TEXT;
BEGIN
  BEGIN
    SELECT * INTO v_inv FROM public.invitations WHERE id = p_invitation_id;
    IF NOT FOUND THEN RETURN; END IF;
    v_phone := public.normalize_phone_e164(v_inv.guest_phone);
    IF v_phone IS NULL OR length(v_phone) < 8 THEN RETURN; END IF;

    SELECT u.id INTO v_user
    FROM auth.users u
    WHERE u.phone_confirmed_at IS NOT NULL
      AND public.normalize_phone_e164(u.phone) = v_phone
    LIMIT 1;
    IF v_user IS NULL THEN RETURN; END IF;

    SELECT * INTO v_event FROM public.events WHERE id = v_inv.event_id;
    IF v_event.organizer_id = v_user THEN RETURN; END IF;
    IF v_event.universe <> 'inviter' OR v_event.status IN ('draft', 'archived') THEN RETURN; END IF;
    IF v_inv.status IN ('cancelled', 'expired') THEN RETURN; END IF;

    SELECT coalesce(nullif(trim(full_name), ''), 'Un organisateur') INTO v_org
    FROM public.profiles WHERE id = v_event.organizer_id;

    PERFORM public.emit_notification_once(
      'invitation_received',
      'inviter'::public.notification_category,
      v_user,
      'invitation_received:' || v_inv.id::TEXT,
      v_inv.event_id,
      v_event.organizer_id,
      'invitation',
      v_inv.id,
      jsonb_build_object(
        'event_name', coalesce(v_event.title, 'un événement'),
        'organizer_name', coalesce(v_org, 'Un organisateur'),
        'eventId', v_inv.event_id,
        'invitationId', v_inv.id,
        'route', '/(tabs)/invitations'
      )
    );
  EXCEPTION WHEN OTHERS THEN
    -- Une notification ratée ne doit jamais bloquer l'envoi de l'invitation.
    RAISE WARNING 'invitation_received notify failed: %', SQLERRM;
  END;
END;
$$;

CREATE OR REPLACE FUNCTION public._notify_invitation_received()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public._notify_invitation_received_for(NEW.invitation_id);
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public._notify_invitation_registered()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public._notify_invitation_received_for(NEW.id);
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public._notify_invitation_received_for(UUID) FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_notify_invitation_registered ON public.invitations;
CREATE TRIGGER trg_notify_invitation_registered
  AFTER INSERT OR UPDATE OF guest_phone ON public.invitations
  FOR EACH ROW
  EXECUTE FUNCTION public._notify_invitation_registered();

-- Invités enregistrés pendant le brouillon : notifiés au moment de la publication.
CREATE OR REPLACE FUNCTION public._notify_invitations_on_publish()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  IF NEW.universe = 'inviter'
     AND OLD.status = 'draft'::public.event_status
     AND NEW.status NOT IN ('draft'::public.event_status, 'archived'::public.event_status) THEN
    FOR v_id IN
      SELECT i.id FROM public.invitations i
      WHERE i.event_id = NEW.id AND i.status NOT IN ('cancelled', 'expired')
    LOOP
      PERFORM public._notify_invitation_received_for(v_id);
    END LOOP;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_invitations_on_publish ON public.events;
CREATE TRIGGER trg_notify_invitations_on_publish
  AFTER UPDATE OF status ON public.events
  FOR EACH ROW
  EXECUTE FUNCTION public._notify_invitations_on_publish();
