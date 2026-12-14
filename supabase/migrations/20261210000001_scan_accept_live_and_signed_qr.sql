-- Scan QR : la migration 20261202030001 exigeait un QR live (?s=&t=) pour tout scan.
-- Effet : QR d'invitation (token), pass invité, PDF / imprimés refusés au flash.
-- Ici chaque format est accepté, mais vérifié strictement :
--   1. QR live  (?s=…&t=…) : fenêtre 15 min + signature HMAC (clé secrète serveur).
--   2. QR signé (?s=… sans t) : signature stockée du pass, exacte.
--   3. QR invitation (base64 + token) : token secret, invitation non annulée.
--   4. Référence seule (saisie manuelle par le staff) : lookup exact, pas de LIKE.
-- Un ?t= ou ?s= présent mais faux => refus (pas de repli sur un autre format).
-- L'usage unique (CHECKED_IN / scanned) reste garanti par le moteur de scan.

-- Clé secrète serveur pour les QR live (HMAC). Schéma privé : non exposé par l'API.
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS private.qr_secret (
  id BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (id),
  secret TEXT NOT NULL
);
REVOKE ALL ON TABLE private.qr_secret FROM PUBLIC, anon, authenticated;

INSERT INTO private.qr_secret (id, secret)
VALUES (TRUE, encode(extensions.gen_random_bytes(32), 'hex'))
ON CONFLICT (id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.live_qr_signature(
  p_pass_id UUID,
  p_reference TEXT,
  p_event_id UUID,
  p_bucket BIGINT
)
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, extensions
AS $$
  SELECT encode(
    extensions.hmac(
      p_pass_id::TEXT || ':' || p_reference || ':' || p_event_id::TEXT || ':' || p_bucket::TEXT,
      (SELECT secret FROM private.qr_secret WHERE id),
      'sha256'
    ),
    'hex'
  );
$$;
REVOKE ALL ON FUNCTION public.live_qr_signature(UUID, TEXT, UUID, BIGINT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.live_qr_signature(UUID, TEXT, UUID, BIGINT) TO service_role;

-- Générateurs du QR live : signature HMAC (logique d'accès inchangée).
CREATE OR REPLACE FUNCTION public.live_entry_qr(p_access_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_ticket public.tickets%ROWTYPE;
  v_inv public.invitations%ROWTYPE;
  v_pass public.universal_passes%ROWTYPE;
  v_bucket BIGINT;
  v_sig TEXT;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;

  SELECT * INTO v_ticket FROM public.tickets WHERE id = p_access_id;
  IF FOUND THEN
    IF v_ticket.user_id IS DISTINCT FROM auth.uid()
       AND v_ticket.owner_id IS DISTINCT FROM auth.uid()
       AND v_ticket.claimed_by IS DISTINCT FROM auth.uid() THEN
      RAISE EXCEPTION 'forbidden';
    END IF;
    IF v_ticket.status = 'cancelled' OR v_ticket.scanned_at IS NOT NULL THEN
      RAISE EXCEPTION 'access_closed';
    END IF;
    PERFORM public.sync_universal_pass_from_ticket(v_ticket.id);
  ELSE
    SELECT * INTO v_inv FROM public.invitations WHERE id = p_access_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'access_not_found';
    END IF;
    IF v_inv.user_id IS DISTINCT FROM auth.uid()
       AND v_inv.claimed_by IS DISTINCT FROM auth.uid() THEN
      RAISE EXCEPTION 'forbidden';
    END IF;
    IF v_inv.status IN ('cancelled', 'expired', 'scanned') THEN
      RAISE EXCEPTION 'access_closed';
    END IF;
    PERFORM public.sync_universal_pass_from_invitation(v_inv.id);
  END IF;

  SELECT * INTO v_pass
  FROM public.universal_passes
  WHERE source_id = p_access_id
  LIMIT 1;

  IF NOT FOUND OR v_pass.status IN ('CANCELLED', 'BLOCKED', 'REFUNDED', 'EXPIRED', 'CHECKED_IN') THEN
    RAISE EXCEPTION 'access_closed';
  END IF;

  v_bucket := floor(extract(epoch FROM NOW()) / 60)::BIGINT;
  v_sig := public.live_qr_signature(v_pass.id, v_pass.reference, v_pass.event_id, v_bucket);

  RETURN 'invora://pass/' || v_pass.reference || '?s=' || v_sig || '&t=' || v_bucket::TEXT;
END;
$$;

CREATE OR REPLACE FUNCTION public.live_entry_qr_public(p_token TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_ticket public.tickets%ROWTYPE;
  v_inv public.invitations%ROWTYPE;
  v_pass public.universal_passes%ROWTYPE;
  v_bucket BIGINT;
  v_sig TEXT;
  v_token TEXT := NULLIF(btrim(coalesce(p_token, '')), '');
BEGIN
  IF v_token IS NULL OR length(v_token) < 8 THEN
    RAISE EXCEPTION 'access_not_found';
  END IF;

  SELECT * INTO v_ticket FROM public.tickets WHERE access_token = v_token LIMIT 1;
  IF FOUND THEN
    IF v_ticket.status = 'cancelled' OR v_ticket.scanned_at IS NOT NULL THEN
      RAISE EXCEPTION 'access_closed';
    END IF;
    PERFORM public.sync_universal_pass_from_ticket(v_ticket.id);
    SELECT * INTO v_pass
    FROM public.universal_passes
    WHERE source_kind = 'ticket' AND source_id = v_ticket.id
    LIMIT 1;
  ELSE
    SELECT * INTO v_inv FROM public.invitations WHERE token = v_token LIMIT 1;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'access_not_found';
    END IF;
    IF v_inv.status IN ('cancelled', 'expired', 'scanned') THEN
      RAISE EXCEPTION 'access_closed';
    END IF;
    PERFORM public.sync_universal_pass_from_invitation(v_inv.id);
    SELECT * INTO v_pass
    FROM public.universal_passes
    WHERE source_kind = 'invitation' AND source_id = v_inv.id
    LIMIT 1;
  END IF;

  IF NOT FOUND OR v_pass.status IN ('CANCELLED', 'BLOCKED', 'REFUNDED', 'EXPIRED', 'CHECKED_IN') THEN
    RAISE EXCEPTION 'access_closed';
  END IF;

  v_bucket := floor(extract(epoch FROM NOW()) / 60)::BIGINT;
  v_sig := public.live_qr_signature(v_pass.id, v_pass.reference, v_pass.event_id, v_bucket);

  RETURN 'invora://pass/' || v_pass.reference || '?s=' || v_sig || '&t=' || v_bucket::TEXT;
END;
$$;

-- Vérification au scan.
CREATE OR REPLACE FUNCTION public.resolve_universal_pass(
  p_event_id UUID,
  p_reference TEXT
)
RETURNS public.universal_passes
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_parsed RECORD;
  v_ref TEXT;
  v_pass public.universal_passes%ROWTYPE;
  v_legacy RECORD;
  v_inv public.invitations%ROWTYPE;
  v_expected TEXT;
  v_bucket_txt TEXT;
  v_bucket BIGINT;
  v_now_bucket BIGINT;
BEGIN
  SELECT * INTO v_parsed FROM public.parse_scan_reference(p_reference) LIMIT 1;
  v_ref := NULLIF(btrim(coalesce(v_parsed.reference, '')), '');

  IF v_parsed.payload_event_id IS NOT NULL AND v_parsed.payload_event_id IS DISTINCT FROM p_event_id THEN
    RETURN NULL;
  END IF;

  -- 3. QR invitation : le token secret fait office de preuve.
  IF v_parsed.invite_token IS NOT NULL THEN
    SELECT i.* INTO v_inv
    FROM public.invitations i
    WHERE i.event_id = p_event_id
      AND i.token = v_parsed.invite_token
      AND i.status NOT IN ('cancelled', 'expired')
    LIMIT 1;
    IF NOT FOUND THEN
      RETURN NULL;
    END IF;
    PERFORM public.sync_universal_pass_from_invitation(v_inv.id);
    SELECT * INTO v_pass
    FROM public.universal_passes
    WHERE event_id = p_event_id AND source_kind = 'invitation' AND source_id = v_inv.id
    LIMIT 1;
    IF v_pass.id IS NULL THEN
      RETURN NULL;
    END IF;
    RETURN v_pass;
  END IF;

  IF v_ref IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT * INTO v_pass
  FROM public.universal_passes
  WHERE event_id = p_event_id
    AND (
      reference = v_ref
      OR qr_payload = v_parsed.raw_text
      OR qr_payload = 'invora://pass/' || v_ref
    )
  LIMIT 1;

  IF NOT FOUND THEN
    SELECT * INTO v_legacy FROM public.resolve_scan_pass(p_event_id, v_ref) LIMIT 1;
    IF NOT FOUND THEN
      RETURN NULL;
    END IF;
    IF v_legacy.pass_kind = 'invitation' THEN
      PERFORM public.sync_universal_pass_from_invitation(v_legacy.access_id);
    ELSE
      PERFORM public.sync_universal_pass_from_ticket(v_legacy.access_id);
    END IF;
    SELECT * INTO v_pass
    FROM public.universal_passes
    WHERE event_id = p_event_id AND source_id = v_legacy.access_id
    LIMIT 1;
  END IF;

  IF v_pass.id IS NULL THEN
    RETURN NULL;
  END IF;

  -- 1. QR live : t= présent => il DOIT être valide (pas de repli).
  IF coalesce(v_parsed.raw_text, '') ~* '[?&]t=' THEN
    v_bucket_txt := (regexp_match(v_parsed.raw_text, '[?&]t=([0-9]{1,12})(&|$)'))[1];
    IF v_bucket_txt IS NULL OR v_parsed.signature IS NULL THEN
      RETURN NULL;
    END IF;
    v_bucket := v_bucket_txt::BIGINT;
    v_now_bucket := floor(extract(epoch FROM NOW()) / 60)::BIGINT;
    IF v_bucket < v_now_bucket - 15 OR v_bucket > v_now_bucket + 1 THEN
      RETURN NULL;
    END IF;
    v_expected := public.live_qr_signature(v_pass.id, v_pass.reference, v_pass.event_id, v_bucket);
    IF lower(v_parsed.signature) IS DISTINCT FROM lower(v_expected) THEN
      RETURN NULL;
    END IF;
    RETURN v_pass;
  END IF;

  -- 2. QR signé statique : s= présent => doit égaler la signature du pass.
  IF coalesce(v_parsed.raw_text, '') ~* '[?&]s=' THEN
    IF v_parsed.signature IS NULL THEN
      RETURN NULL;
    END IF;
    v_expected := v_pass.signature;
    IF v_expected IS NULL OR v_expected = '' OR lower(v_expected) = 'pending' THEN
      v_expected := public.compute_universal_pass_signature(v_pass.id, v_pass.reference, v_pass.event_id);
    END IF;
    IF lower(v_parsed.signature) IS DISTINCT FROM lower(v_expected) THEN
      RETURN NULL;
    END IF;
    RETURN v_pass;
  END IF;

  -- 4. Référence seule (saisie manuelle staff) : lookup exact déjà fait.
  RETURN v_pass;
END;
$$;

-- Sécurité : appelée en direct, la RPC renvoyait la ligne complète (id + signature)
-- à partir d'une simple référence => QR falsifiable. Elle n'est utilisée que par
-- validate_pass / validate_access_scan_anon (SECURITY DEFINER) : accès direct fermé.
REVOKE ALL ON FUNCTION public.resolve_universal_pass(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.resolve_universal_pass(UUID, TEXT) TO service_role;

COMMENT ON FUNCTION public.resolve_universal_pass(UUID, TEXT) IS
  'Scan : QR live (s+t, 15 min), QR signé (s), token invitation, ou référence exacte. Preuve fausse => refus.';
