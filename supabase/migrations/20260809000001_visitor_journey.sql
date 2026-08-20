-- PROMPT 3 — Parcours visiteur INVORA
-- Découverte publique des lieux professionnels, distinction remboursé/expiré
-- dans le Wallet, et fermeture d'une faille de scan trouvée en cours de route.
--
-- Principes :
--  * Additif uniquement. Réutilise wallet_access_unified, ticket_types,
--    professional_applications, events, le moteur de paiement et le scanner
--    existants — aucun nouveau système de tickets/pass/QR/Wallet.
--  * Aucune donnée professionnelle privée (ventes, revenus) n'est exposée ici.

-- ─────────────────────────────────────────────────────────────────────────
-- 1) Statut Wallet distinct pour un accès remboursé (avant : confondu avec
--    'cancelled'). La valeur d'enum 'refunded' est ajoutée séparément par
--    20260808000003_wallet_status_enum_value.sql, dans son propre fichier
--    donc sa propre transaction : Postgres interdit d'utiliser une nouvelle
--    valeur d'enum dans la transaction qui l'a créée dès que l'usage est
--    évalué immédiatement — ce que fait une CREATE VIEW (contrairement à un
--    corps de fonction PL/pgSQL, évalué plus tard, qui tolère ce cas — voir
--    20250601000010 pour ce précédent). Cette migration s'applique donc
--    après elle et peut l'utiliser sans restriction.
-- ─────────────────────────────────────────────────────────────────────────

-- ─────────────────────────────────────────────────────────────────────────
-- 2) wallet_access_unified — même colonnes, statut billet affiné :
--    remboursé distinct d'annulé/échoué, et un Pass expire réellement quand
--    ticket_types.valid_until est dépassé (Prompt 2).
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE VIEW public.wallet_access_unified AS
SELECT
  i.id AS access_id,
  i.event_id,
  e.title AS event_title,
  e.starts_at AS event_starts_at,
  e.location AS event_location,
  trim(COALESCE(i.guest_first_name, '') || ' ' || COALESCE(i.guest_last_name, '')) AS holder_name,
  i.guest_phone AS phone,
  i.guest_email AS email,
  i.access_type_code AS access_type,
  i.qr_payload AS qr_code,
  i.unique_code AS access_code,
  CASE
    WHEN i.status = 'scanned' THEN 'used'::public.invora_access_status
    ELSE i.status::text::public.invora_access_status
  END AS status,
  i.claimed,
  i.claimed_at,
  i.claimed_by,
  i.user_id,
  i.created_at,
  'inviter'::public.invora_access_universe AS universe,
  'invitation'::TEXT AS pass_kind,
  i.token AS public_token
FROM public.invitations i
JOIN public.events e ON e.id = i.event_id
UNION ALL
SELECT
  t.id,
  t.event_id,
  e.title,
  e.starts_at,
  e.location,
  trim(COALESCE(t.buyer_first_name, '') || ' ' || COALESCE(t.buyer_last_name, '')),
  t.buyer_phone,
  t.buyer_email,
  tt.name,
  t.qr_payload,
  t.unique_code,
  CASE
    WHEN t.scanned_at IS NOT NULL THEN 'used'::public.invora_access_status
    WHEN t.payment_status = 'refunded' THEN 'refunded'::public.invora_access_status
    WHEN t.payment_status = 'failed' THEN 'cancelled'::public.invora_access_status
    WHEN t.payment_status <> 'paid' THEN 'created'::public.invora_access_status
    WHEN tt.valid_until IS NOT NULL AND tt.valid_until < NOW() THEN 'expired'::public.invora_access_status
    WHEN t.claimed THEN 'claimed'::public.invora_access_status
    ELSE 'distributed'::public.invora_access_status
  END,
  t.claimed,
  t.claimed_at,
  t.claimed_by,
  t.user_id,
  COALESCE(t.purchased_at, t.created_at),
  'vendre'::public.invora_access_universe,
  'ticket'::TEXT,
  t.access_token
FROM public.tickets t
JOIN public.ticket_types tt ON tt.id = t.ticket_type_id
JOIN public.events e ON e.id = t.event_id;

-- ─────────────────────────────────────────────────────────────────────────
-- 3) get_wallet_access_analytics — même signature, sépare remboursé d'annulé.
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.get_wallet_access_analytics(p_user_id UUID DEFAULT auth.uid())
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'active', COUNT(*) FILTER (WHERE status IN ('distributed', 'opened', 'claimed')),
    'used', COUNT(*) FILTER (WHERE status IN ('scanned', 'used')),
    'expired', COUNT(*) FILTER (WHERE status = 'expired'),
    'cancelled', COUNT(*) FILTER (WHERE status = 'cancelled'),
    'refunded', COUNT(*) FILTER (WHERE status = 'refunded'),
    'utilizationRate', CASE
      WHEN COUNT(*) > 0 THEN ROUND(
        100.0 * COUNT(*) FILTER (WHERE status IN ('scanned', 'used')) / COUNT(*), 1
      )
      ELSE 0
    END
  )
  FROM public.wallet_access_unified w
  WHERE w.user_id = p_user_id OR w.claimed_by = p_user_id;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 4) Faille corrigée : le scanner par session temporaire (utilisé par
--    l'app mobile via activate_scanner_temp_session) validait un billet en
--    ne regardant que scanned_at/access_status='scanned', sans jamais
--    vérifier que le paiement était réellement 'paid'. Un billet remboursé,
--    échoué ou encore en attente pouvait donc être scanné comme VALIDE.
--    Le chemin authentifié (validate_access_scan → validate_pass, basé sur
--    universal_passes) fait déjà cette vérification correctement — on
--    aligne ici validate_access_scan_anon sur la même exigence, sans
--    toucher au reste du moteur scanner.
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.validate_access_scan_anon(
  p_session_token TEXT,
  p_device_id TEXT,
  p_pass_reference TEXT,
  p_gate_code public.scanner_gate_code DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sess public.scanner_temporary_sessions%ROWTYPE;
  v_pass RECORD;
  v_event public.events%ROWTYPE;
  v_result public.scan_result;
  v_denial public.scanner_denial_reason;
  v_status TEXT;
  v_display public.scanner_display_status;
  v_scan_id UUID;
  v_gate public.scanner_gate_code;
  v_gate_label TEXT;
BEGIN
  SELECT * INTO v_sess FROM public.scanner_temporary_sessions
  WHERE session_token = p_session_token AND device_id = p_device_id
    AND is_active = TRUE AND expires_at > NOW()
  LIMIT 1;
  IF NOT FOUND THEN RAISE EXCEPTION 'scanner_session_invalid'; END IF;

  IF v_sess.approval_status IS DISTINCT FROM 'approved'::public.scanner_session_approval_status THEN
    RAISE EXCEPTION 'scanner_session_pending';
  END IF;

  v_gate := COALESCE(p_gate_code, v_sess.gate_code);

  IF v_sess.allowed_gates IS NOT NULL AND NOT (v_gate = ANY(v_sess.allowed_gates)) THEN
    RAISE EXCEPTION 'scanner_gate_forbidden';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = v_sess.event_id;
  SELECT label INTO v_gate_label FROM public.scanner_gates WHERE event_id = v_sess.event_id AND code = v_gate;
  SELECT * INTO v_pass FROM public.resolve_scan_pass(v_sess.event_id, p_pass_reference);

  IF NOT FOUND THEN
    v_result := 'invalid'; v_denial := 'invalid_qr'; v_status := 'denied'; v_display := 'UNKNOWN';
  ELSIF v_event.ends_at IS NOT NULL AND v_event.ends_at < NOW() THEN
    v_result := 'expired'; v_denial := 'event_ended'; v_status := 'denied'; v_display := 'EXPIRED';
  ELSIF v_pass.scanned_at IS NOT NULL OR v_pass.access_status = 'scanned' THEN
    v_result := 'duplicate'; v_denial := 'already_used'; v_status := 'denied'; v_display := 'USED';
  ELSIF v_pass.pass_kind = 'ticket' AND v_pass.access_status = 'refunded' THEN
    v_result := 'invalid'; v_denial := 'cancelled'; v_status := 'denied'; v_display := 'REFUNDED';
  ELSIF v_pass.pass_kind = 'ticket' AND v_pass.access_status NOT IN ('paid', 'scanned') THEN
    v_result := 'invalid'; v_denial := 'invalid_qr'; v_status := 'denied'; v_display := 'UNKNOWN';
  ELSE
    v_result := 'valid'; v_denial := NULL; v_status := 'validated'; v_display := 'VALID';
    IF v_pass.pass_kind = 'invitation' THEN
      UPDATE public.invitations SET status = 'scanned', scanned_at = NOW() WHERE id = v_pass.access_id;
    ELSE
      UPDATE public.tickets SET scanned_at = NOW(), status = 'used' WHERE id = v_pass.access_id;
    END IF;
  END IF;

  INSERT INTO public.scans (
    event_id, scanner_id, pass_reference, result, access_id, pass_kind,
    gate_code, denial_reason, device_id, guest_first_name, guest_last_name, access_type_label, metadata
  ) VALUES (
    v_sess.event_id,
    COALESCE((SELECT created_by FROM public.event_scanner_codes WHERE id = v_sess.activation_code_id), v_event.organizer_id),
    trim(p_pass_reference), v_result, v_pass.access_id, v_pass.pass_kind,
    v_gate, v_denial, p_device_id, v_pass.first_name, v_pass.last_name, v_pass.access_type_label,
    jsonb_build_object('temp_session', v_sess.id, 'display_status', v_display, 'validation_status', v_status, 'scan_level', v_sess.scan_level)
  )
  RETURNING id INTO v_scan_id;

  UPDATE public.scanner_temporary_sessions SET last_scan_at = NOW() WHERE id = v_sess.id;
  UPDATE public.scan_devices SET last_seen_at = NOW() WHERE device_id = p_device_id;

  RETURN jsonb_build_object(
    'scanId', v_scan_id,
    'result', v_result,
    'status', v_status,
    'displayStatus', v_display,
    'denialReason', v_denial,
    'firstName', COALESCE(v_pass.first_name, ''),
    'lastName', COALESCE(v_pass.last_name, ''),
    'eventTitle', v_event.title,
    'gateCode', v_gate,
    'gateLabel', COALESCE(v_gate_label, v_gate::TEXT)
  );
END;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 5) list_published_venues — découverte visiteur. Ne retourne que des lieux
--    professionnels réellement publiés (visibility='public', status
--    published/live) ET dont le dossier est encore 'approved' (défense en
--    profondeur : une suspension force déjà visibility='private', mais on
--    ne fait jamais confiance à un seul signal pour une exposition publique).
--    Aucune donnée financière/privée du professionnel n'est renvoyée.
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.list_published_venues(
  p_search TEXT DEFAULT NULL,
  p_establishment_type TEXT DEFAULT NULL,
  p_city TEXT DEFAULT NULL,
  p_limit INTEGER DEFAULT 30,
  p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
  id UUID,
  slug TEXT,
  title TEXT,
  description TEXT,
  cover_url TEXT,
  location_address TEXT,
  city TEXT,
  establishment_type public.establishment_type,
  starts_at TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    e.id, e.slug, e.title, e.description, e.cover_url, e.location_address,
    a.city, a.establishment_type, e.starts_at
  FROM public.events e
  JOIN public.professional_applications a
    ON a.organizer_id = e.organizer_id AND a.status = 'approved'
  WHERE e.is_professional_venue
    AND e.visibility = 'public'
    AND e.status IN ('published', 'live')
    AND (p_search IS NULL OR trim(p_search) = '' OR (
      e.title ILIKE '%' || trim(p_search) || '%'
      OR a.city ILIKE '%' || trim(p_search) || '%'
      OR a.establishment_type::TEXT ILIKE '%' || trim(p_search) || '%'
    ))
    AND (p_establishment_type IS NULL OR a.establishment_type::TEXT = p_establishment_type)
    AND (p_city IS NULL OR trim(p_city) = '' OR a.city ILIKE '%' || trim(p_city) || '%')
  ORDER BY e.published_at DESC NULLS LAST
  LIMIT LEAST(GREATEST(p_limit, 1), 60)
  OFFSET GREATEST(p_offset, 0);
$$;

GRANT EXECUTE ON FUNCTION public.list_published_venues(TEXT, TEXT, TEXT, INTEGER, INTEGER) TO anon, authenticated;

COMMENT ON FUNCTION public.list_published_venues IS
  'Prompt 3 — découverte visiteur. Un lieu pending/rejected/suspended (donc non public+published) ne peut jamais apparaître ici.';
