-- QR live abrégé : la page invité affiche un QR circulaire avec logo au centre.
-- La signature HMAC complète (64 hex) rendait le QR trop dense pour ce format.
-- Le scan accepte désormais, pour le QR live uniquement, un préfixe de la
-- signature d'au moins 20 hex (80 bits), toujours sur la fenêtre de 15 min.
-- Les QR live complets (portefeuille web et mobile) restent acceptés à l'identique.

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
    -- Signature complète (64) ou abrégée (>= 20 hex = 80 bits) : le QR reste court
    -- donc lisible vite, et impossible à deviner sur une fenêtre de 15 min.
    IF length(v_parsed.signature) < 20
       OR left(lower(v_expected), length(v_parsed.signature)) IS DISTINCT FROM lower(v_parsed.signature) THEN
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
  'Scan : QR live (s complète ou >= 20 hex + t, 15 min), QR signé (s), token invitation, ou référence exacte. Preuve fausse => refus.';
