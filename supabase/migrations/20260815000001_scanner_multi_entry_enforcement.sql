-- PHASE 4 — Scanner multi-entrées + chemin anon aligné sur validate_pass
--
-- Constat (audit) :
-- 1) sync_universal_pass_from_ticket forçait max_entries = 1, ignorant ticket_types.entries_allowed.
-- 2) validate_access_scan_anon (20260809000001) validait tickets via scanned_at binaire
--    et refusait tout second passage — multi-entrées impossible sur le chemin staff.
-- 3) validate_pass (universal_passes) sait déjà consomérer entry_count/max_entries, mais
--    marquait tickets.scanned_at dès le 1er scan et n'excluait pas status ISSUED (impayé).
--
-- Solution cohérente avec le moteur existant (pas de 3e système de pass) :
-- - sync lit entries_allowed → max_entries
-- - validate_pass refuse ISSUED ; ne marque le ticket "used"/scanned_at qu'à épuisement
-- - validate_access_scan_anon garde les gardes session/approval/gates puis délègue à validate_pass

-- ─────────────────────────────────────────────────────────────────────────
-- 1) sync_universal_pass_from_ticket — max_entries depuis entries_allowed
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.sync_universal_pass_from_ticket(p_ticket_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_t public.tickets%ROWTYPE;
  v_tt public.ticket_types%ROWTYPE;
  v_type public.universal_pass_type;
  v_zones public.pass_zone_code[];
  v_status public.universal_pass_status;
  v_ref TEXT;
  v_id UUID;
  v_sig TEXT;
  v_max INTEGER;
BEGIN
  SELECT * INTO v_t FROM public.tickets WHERE id = p_ticket_id;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT * INTO v_tt FROM public.ticket_types WHERE id = v_t.ticket_type_id;

  v_type := public.infer_universal_pass_type('ticket', v_tt.name);
  SELECT default_zones INTO v_zones FROM public.pass_types WHERE code = v_type;
  v_ref := coalesce(nullif(trim(v_t.unique_code), ''), v_t.access_token);
  v_max := GREATEST(COALESCE(v_tt.entries_allowed, 1), 1);

  v_status := CASE
    WHEN v_t.payment_status = 'refunded' THEN 'REFUNDED'::public.universal_pass_status
    WHEN v_t.payment_status IN ('failed') THEN 'CANCELLED'::public.universal_pass_status
    WHEN v_t.scanned_at IS NOT NULL AND v_max <= 1 THEN 'CHECKED_IN'::public.universal_pass_status
    WHEN v_t.payment_status NOT IN ('paid', 'free') THEN 'ISSUED'::public.universal_pass_status
    ELSE 'ACTIVE'::public.universal_pass_status
  END;

  INSERT INTO public.universal_passes (
    event_id, holder_name, holder_phone, holder_email, pass_type, zone_access,
    status, reference, qr_payload, signature, source_kind, source_id,
    max_entries, entry_count, access_type_label
  ) VALUES (
    v_t.event_id,
    trim(coalesce(v_t.buyer_first_name, '') || ' ' || coalesce(v_t.buyer_last_name, '')),
    v_t.buyer_phone, v_t.buyer_email, v_type, coalesce(v_zones, ARRAY['main_entrance']::public.pass_zone_code[]),
    v_status, v_ref, public.build_universal_qr_payload(v_ref, v_t.event_id, 'pending'), 'pending',
    'ticket', v_t.id,
    v_max,
    CASE WHEN v_t.scanned_at IS NOT NULL AND v_max <= 1 THEN 1 ELSE 0 END,
    v_tt.name
  )
  ON CONFLICT (source_kind, source_id) DO UPDATE SET
    holder_name = EXCLUDED.holder_name,
    holder_phone = EXCLUDED.holder_phone,
    holder_email = EXCLUDED.holder_email,
    pass_type = EXCLUDED.pass_type,
    zone_access = EXCLUDED.zone_access,
    -- Ne pas écraser un statut consommé / bloqué par un re-sync naïf
    status = CASE
      WHEN public.universal_passes.status IN ('CANCELLED', 'BLOCKED', 'REFUNDED', 'EXPIRED')
        THEN public.universal_passes.status
      WHEN EXCLUDED.status IN ('REFUNDED', 'CANCELLED') THEN EXCLUDED.status
      WHEN public.universal_passes.entry_count > 0 AND public.universal_passes.entry_count >= EXCLUDED.max_entries
        THEN 'CHECKED_IN'::public.universal_pass_status
      WHEN public.universal_passes.entry_count > 0 THEN 'ACTIVE'::public.universal_pass_status
      ELSE EXCLUDED.status
    END,
    reference = EXCLUDED.reference,
    max_entries = EXCLUDED.max_entries,
    -- Préserver entry_count déjà consommé
    entry_count = GREATEST(public.universal_passes.entry_count, EXCLUDED.entry_count),
    access_type_label = EXCLUDED.access_type_label,
    updated_at = NOW()
  RETURNING id INTO v_id;

  v_sig := public.compute_universal_pass_signature(v_id, v_ref, v_t.event_id);
  UPDATE public.universal_passes
  SET signature = v_sig, qr_payload = public.build_universal_qr_payload(v_ref, v_t.event_id, v_sig)
  WHERE id = v_id;
  RETURN v_id;
END;
$$;

-- Backfill max_entries pour passes ticket déjà synchronisés
UPDATE public.universal_passes up
SET max_entries = GREATEST(COALESCE(tt.entries_allowed, 1), 1),
    updated_at = NOW()
FROM public.tickets t
JOIN public.ticket_types tt ON tt.id = t.ticket_type_id
WHERE up.source_kind = 'ticket'
  AND up.source_id = t.id
  AND up.max_entries IS DISTINCT FROM GREATEST(COALESCE(tt.entries_allowed, 1), 1);

-- ─────────────────────────────────────────────────────────────────────────
-- 2) validate_pass — refuse ISSUED ; ticket used seulement à épuisement
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.validate_pass(
  p_event_id UUID,
  p_pass_reference TEXT,
  p_gate_code public.scanner_gate_code DEFAULT 'main',
  p_device_id TEXT DEFAULT NULL,
  p_scanner_id UUID DEFAULT auth.uid(),
  p_session_token TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pass public.universal_passes%ROWTYPE;
  v_has_pass BOOLEAN := FALSE;
  v_event public.events%ROWTYPE;
  v_zone public.pass_zone_code;
  v_gate_label TEXT;
  v_result public.scan_result;
  v_denial public.scanner_denial_reason;
  v_display public.scanner_display_status;
  v_status TEXT;
  v_denial_msg TEXT;
  v_scan_id UUID;
  v_audit_id UUID;
  v_type_label TEXT;
  v_zones_json JSONB := '[]'::JSONB;
  v_allowed BOOLEAN;
  v_scanner_profile UUID;
  v_next_count INTEGER;
BEGIN
  v_scanner_profile := p_scanner_id;

  IF v_scanner_profile IS NULL AND p_session_token IS NOT NULL AND p_device_id IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.scanner_temporary_sessions
      WHERE session_token = p_session_token AND device_id = p_device_id
        AND event_id = p_event_id AND is_active = TRUE AND expires_at > NOW()
        AND approval_status = 'approved'::public.scanner_session_approval_status
    ) THEN
      RAISE EXCEPTION 'scanner_session_invalid';
    END IF;
    SELECT organizer_id INTO v_scanner_profile FROM public.events WHERE id = p_event_id;
  END IF;

  IF v_scanner_profile IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;

  IF p_session_token IS NULL AND NOT public.has_event_role(p_event_id, ARRAY['scanner', 'staff', 'organizer', 'owner']) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Event not found'; END IF;

  PERFORM public.ensure_event_pass_zones(p_event_id);

  SELECT * INTO v_pass FROM public.resolve_universal_pass(p_event_id, p_pass_reference);
  v_has_pass := FOUND AND v_pass.id IS NOT NULL;

  IF NOT v_has_pass THEN
    v_result := 'invalid'; v_denial := 'invalid_qr'; v_display := 'UNKNOWN'; v_status := 'denied';
    v_denial_msg := 'Accès introuvable';
  ELSE
    v_zone := public.gate_to_pass_zone(p_gate_code);
    v_allowed := v_zone = ANY(v_pass.zone_access);

    SELECT label INTO v_type_label FROM public.pass_types WHERE code = v_pass.pass_type;

    IF v_event.ends_at IS NOT NULL AND v_event.ends_at < NOW() THEN
      v_result := 'expired'; v_denial := 'event_ended'; v_display := 'EXPIRED'; v_status := 'denied';
      v_denial_msg := 'Événement terminé';
    ELSIF v_pass.status = 'ISSUED' THEN
      v_result := 'invalid'; v_denial := 'invalid_qr'; v_display := 'UNKNOWN'; v_status := 'denied';
      v_denial_msg := 'Accès non payé / non activé';
    ELSIF v_pass.status IN ('CANCELLED', 'BLOCKED') THEN
      v_result := 'invalid'; v_denial := 'cancelled'; v_display := 'CANCELLED'; v_status := 'denied';
      v_denial_msg := 'Accès annulé';
    ELSIF v_pass.status = 'REFUNDED' THEN
      v_result := 'invalid'; v_denial := 'cancelled'; v_display := 'REFUNDED'; v_status := 'denied';
      v_denial_msg := 'Accès remboursé';
    ELSIF v_pass.status = 'EXPIRED' OR (v_pass.expires_at IS NOT NULL AND v_pass.expires_at < NOW()) THEN
      v_result := 'expired'; v_denial := 'expired'; v_display := 'EXPIRED'; v_status := 'denied';
      v_denial_msg := 'Pass expiré';
    ELSIF NOT v_allowed THEN
      v_result := 'invalid'; v_denial := 'invalid_qr'; v_display := 'BLOCKED'; v_status := 'denied';
      v_denial_msg := 'Zone non autorisée pour ce pass';
    ELSIF v_pass.max_entries > 0 AND v_pass.entry_count >= v_pass.max_entries THEN
      v_result := 'duplicate'; v_denial := 'already_used'; v_display := 'USED'; v_status := 'denied';
      v_denial_msg := CASE
        WHEN v_pass.max_entries > 1 THEN 'Toutes les entrées ont déjà été utilisées'
        ELSE 'Accès déjà utilisé'
      END;
    ELSE
      v_result := 'valid'; v_denial := NULL; v_display := 'VALID'; v_status := 'validated';
      v_denial_msg := NULL;
      v_next_count := v_pass.entry_count + 1;

      UPDATE public.universal_passes
      SET
        status = CASE
          WHEN v_pass.max_entries > 0 AND v_next_count >= v_pass.max_entries
            THEN 'CHECKED_IN'::public.universal_pass_status
          ELSE 'ACTIVE'::public.universal_pass_status
        END,
        entry_count = v_next_count,
        updated_at = NOW()
      WHERE id = v_pass.id;

      IF v_pass.source_kind = 'invitation' THEN
        UPDATE public.invitations SET status = 'scanned', scanned_at = NOW() WHERE id = v_pass.source_id;
      ELSIF v_pass.source_kind = 'ticket' THEN
        -- Marquer le ticket "used" seulement quand toutes les entrées sont consommées
        IF v_pass.max_entries > 0 AND v_next_count >= v_pass.max_entries THEN
          UPDATE public.tickets SET scanned_at = NOW(), status = 'used' WHERE id = v_pass.source_id;
        END IF;
      END IF;
    END IF;
  END IF;

  SELECT label INTO v_gate_label FROM public.scanner_gates WHERE event_id = p_event_id AND code = p_gate_code;

  IF v_has_pass THEN
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'code', z.zone_code,
      'label', z.label,
      'gateCode', z.gate_code
    ) ORDER BY z.zone_code), '[]'::JSONB)
    INTO v_zones_json
    FROM public.pass_zones z
    WHERE z.event_id = p_event_id AND z.zone_code = ANY(v_pass.zone_access);
  END IF;

  INSERT INTO public.scans (
    event_id, scanner_id, pass_reference, result, access_id, pass_kind,
    gate_code, denial_reason, device_id, guest_first_name, guest_last_name,
    access_type_label, metadata
  ) VALUES (
    p_event_id, v_scanner_profile, trim(p_pass_reference), v_result,
    CASE WHEN v_has_pass THEN v_pass.id ELSE NULL END, 'universal', p_gate_code, v_denial, p_device_id,
    CASE WHEN v_has_pass THEN split_part(coalesce(v_pass.holder_name, ''), ' ', 1) ELSE NULL END,
    CASE WHEN v_has_pass THEN nullif(trim(substring(coalesce(v_pass.holder_name, '') from position(' ' in coalesce(v_pass.holder_name, ' ') || ' ') + 1)), '') ELSE NULL END,
    CASE WHEN v_has_pass THEN coalesce(v_type_label, v_pass.pass_type::TEXT) ELSE NULL END,
    jsonb_build_object(
      'universal_pass', true,
      'display_status', v_display,
      'denial_message', v_denial_msg,
      'pass_type', CASE WHEN v_has_pass THEN v_pass.pass_type ELSE NULL END,
      'entry_count', CASE WHEN v_has_pass THEN v_pass.entry_count + CASE WHEN v_result = 'valid' THEN 1 ELSE 0 END ELSE NULL END,
      'max_entries', CASE WHEN v_has_pass THEN v_pass.max_entries ELSE NULL END
    )
  )
  RETURNING id INTO v_scan_id;

  IF v_has_pass THEN
    INSERT INTO public.pass_history (
      pass_id, event_id, action, zone_code, gate_code, scanner_id, device_id, scan_id, denial_message
    ) VALUES (
      v_pass.id, p_event_id,
      CASE WHEN v_status = 'validated' THEN 'checked_in'::public.pass_history_action ELSE 'denied'::public.pass_history_action END,
      v_zone, p_gate_code, v_scanner_profile, p_device_id, v_scan_id, v_denial_msg
    );

    INSERT INTO public.pass_audit_logs (pass_id, event_id, action, actor_id, payload)
    VALUES (v_pass.id, p_event_id, 'validate', v_scanner_profile, jsonb_build_object('result', v_result, 'gate', p_gate_code));
  END IF;

  INSERT INTO public.scanner_audit_log (
    event_id, access_id, scanner_id, scan_id, pass_reference,
    validation_status, denial_reason, gate_code, device_id, metadata
  ) VALUES (
    p_event_id, CASE WHEN v_has_pass THEN v_pass.id ELSE NULL END, v_scanner_profile, v_scan_id, trim(p_pass_reference),
    v_status, v_denial, p_gate_code, p_device_id,
    jsonb_build_object('display_status', v_display, 'universal', true, 'denial_message', v_denial_msg)
  )
  RETURNING id INTO v_audit_id;

  RETURN jsonb_build_object(
    'scanId', v_scan_id,
    'auditId', v_audit_id,
    'result', v_result,
    'status', v_status,
    'displayStatus', v_display,
    'denialReason', v_denial,
    'denialMessage', v_denial_msg,
    'holderName', CASE WHEN v_has_pass THEN coalesce(v_pass.holder_name, '') ELSE '' END,
    'firstName', CASE WHEN v_has_pass THEN split_part(coalesce(v_pass.holder_name, ''), ' ', 1) ELSE '' END,
    'lastName', CASE WHEN v_has_pass THEN coalesce(nullif(trim(substring(coalesce(v_pass.holder_name, '') from position(' ' in coalesce(v_pass.holder_name, ' ') || ' ') + 1)), ''), '') ELSE '' END,
    'passType', CASE WHEN v_has_pass THEN v_pass.pass_type ELSE NULL END,
    'passTypeLabel', CASE WHEN v_has_pass THEN coalesce(v_type_label, v_pass.pass_type::TEXT) ELSE NULL END,
    'accessTypeLabel', CASE WHEN v_has_pass THEN coalesce(v_type_label, v_pass.access_type_label, v_pass.pass_type::TEXT) ELSE '—' END,
    'zoneAccess', v_zones_json,
    'eventTitle', v_event.title,
    'gateCode', p_gate_code,
    'gateLabel', coalesce(v_gate_label, p_gate_code::TEXT),
    'passKind', 'universal',
    'reference', CASE WHEN v_has_pass THEN v_pass.reference ELSE NULL END,
    'entryCount', CASE WHEN v_has_pass THEN v_pass.entry_count + CASE WHEN v_result = 'valid' THEN 1 ELSE 0 END ELSE NULL END,
    'maxEntries', CASE WHEN v_has_pass THEN v_pass.max_entries ELSE NULL END
  );
END;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 3) validate_access_scan_anon — gardes session + délégation validate_pass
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
  v_gate public.scanner_gate_code;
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

  UPDATE public.scanner_temporary_sessions SET last_scan_at = NOW() WHERE id = v_sess.id;
  UPDATE public.scan_devices SET last_seen_at = NOW() WHERE device_id = p_device_id;

  RETURN public.validate_pass(
    v_sess.event_id,
    p_pass_reference,
    v_gate,
    p_device_id,
    NULL,
    p_session_token
  );
END;
$$;

COMMENT ON FUNCTION public.sync_universal_pass_from_ticket(UUID) IS
  'Phase 4 — max_entries = ticket_types.entries_allowed (défaut 1). Préserve entry_count existant.';

COMMENT ON FUNCTION public.validate_pass(UUID, TEXT, public.scanner_gate_code, TEXT, UUID, TEXT) IS
  'Phase 4 — refuse ISSUED ; consomme entry_count jusqu''à max_entries ; ticket.used seulement à épuisement.';

COMMENT ON FUNCTION public.validate_access_scan_anon(TEXT, TEXT, TEXT, public.scanner_gate_code) IS
  'Phase 4 — session staff + approval/gates puis validate_pass (multi-entrées + paiement).';
