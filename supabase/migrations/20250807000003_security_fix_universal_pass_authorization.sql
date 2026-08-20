-- SECURITY FIX (Phase 1B, critique #3) — Passes universels sans autorisation
--
-- Problème constaté par audit :
-- `cancel_pass`, `revoke_pass`, `upgrade_pass`, `transfer_pass` et
-- `get_pass_history` (définies dans
-- 20250601000027_universal_access_engine.sql) ne vérifiaient que
-- `auth.uid() IS NOT NULL`, jamais la propriété de l'événement lié au pass
-- — contrairement à `issue_pass`, qui vérifie correctement
-- `has_event_role(p_event_id, ARRAY['owner','organizer'])`. N'importe quel
-- utilisateur authentifié pouvait annuler/bloquer/changer de zone/voler
-- (transfer_pass réassigne holder_name/email/phone) le pass de n'importe
-- quel événement.
--
-- Correctif : chaque fonction résout désormais l'event_id réel du pass et
-- exige has_event_role(event_id, ['owner','organizer']) OU
-- user_has_permission('admin.global'), à l'image de issue_pass. Message
-- d'erreur explicite distinct de 'Unauthorized' (non authentifié) vs
-- 'Forbidden' (authentifié mais pas autorisé sur cet événement).

CREATE OR REPLACE FUNCTION public.cancel_pass(p_pass_id UUID, p_reason TEXT DEFAULT NULL)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_event_id UUID;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  SELECT event_id INTO v_event_id FROM public.universal_passes WHERE id = p_pass_id;
  IF v_event_id IS NULL THEN RAISE EXCEPTION 'pass_not_found'; END IF;
  IF NOT public.has_event_role(v_event_id, ARRAY['owner', 'organizer'])
     AND NOT public.user_has_permission('admin.global') THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  UPDATE public.universal_passes SET status = 'CANCELLED', updated_at = NOW() WHERE id = p_pass_id;
  INSERT INTO public.pass_audit_logs (pass_id, event_id, action, actor_id, payload)
  SELECT p_pass_id, event_id, 'cancel', auth.uid(), jsonb_build_object('reason', p_reason) FROM public.universal_passes WHERE id = p_pass_id;
  RETURN FOUND;
END;
$$;

CREATE OR REPLACE FUNCTION public.revoke_pass(p_pass_id UUID)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_event_id UUID;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  SELECT event_id INTO v_event_id FROM public.universal_passes WHERE id = p_pass_id;
  IF v_event_id IS NULL THEN RAISE EXCEPTION 'pass_not_found'; END IF;
  IF NOT public.has_event_role(v_event_id, ARRAY['owner', 'organizer'])
     AND NOT public.user_has_permission('admin.global') THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  UPDATE public.universal_passes SET status = 'BLOCKED', updated_at = NOW() WHERE id = p_pass_id;
  INSERT INTO public.pass_audit_logs (pass_id, event_id, action, actor_id)
  SELECT p_pass_id, event_id, 'revoke', auth.uid() FROM public.universal_passes WHERE id = p_pass_id;
  RETURN FOUND;
END;
$$;

CREATE OR REPLACE FUNCTION public.upgrade_pass(p_pass_id UUID, p_new_type public.universal_pass_type)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_zones public.pass_zone_code[];
DECLARE v_event_id UUID;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  SELECT event_id INTO v_event_id FROM public.universal_passes WHERE id = p_pass_id;
  IF v_event_id IS NULL THEN RAISE EXCEPTION 'pass_not_found'; END IF;
  IF NOT public.has_event_role(v_event_id, ARRAY['owner', 'organizer'])
     AND NOT public.user_has_permission('admin.global') THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  SELECT default_zones INTO v_zones FROM public.pass_types WHERE code = p_new_type;
  UPDATE public.universal_passes SET pass_type = p_new_type, zone_access = coalesce(v_zones, zone_access), updated_at = NOW() WHERE id = p_pass_id;
  INSERT INTO public.pass_audit_logs (pass_id, event_id, action, actor_id, payload)
  SELECT p_pass_id, event_id, 'upgrade', auth.uid(), jsonb_build_object('newType', p_new_type) FROM public.universal_passes WHERE id = p_pass_id;
  RETURN (SELECT row_to_json(u)::JSONB FROM public.universal_passes u WHERE u.id = p_pass_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.transfer_pass(
  p_pass_id UUID,
  p_holder_name TEXT,
  p_holder_email TEXT DEFAULT NULL,
  p_holder_phone TEXT DEFAULT NULL
)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_event_id UUID;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  SELECT event_id INTO v_event_id FROM public.universal_passes WHERE id = p_pass_id;
  IF v_event_id IS NULL THEN RAISE EXCEPTION 'pass_not_found'; END IF;
  IF NOT public.has_event_role(v_event_id, ARRAY['owner', 'organizer'])
     AND NOT public.user_has_permission('admin.global') THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  UPDATE public.universal_passes SET
    holder_name = p_holder_name, holder_email = p_holder_email, holder_phone = p_holder_phone, updated_at = NOW()
  WHERE id = p_pass_id;
  INSERT INTO public.pass_audit_logs (pass_id, event_id, action, actor_id)
  SELECT p_pass_id, event_id, 'transfer', auth.uid() FROM public.universal_passes WHERE id = p_pass_id;
  RETURN (SELECT row_to_json(u)::JSONB FROM public.universal_passes u WHERE u.id = p_pass_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.get_pass_history(p_pass_id UUID, p_limit INTEGER DEFAULT 50)
RETURNS JSONB LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v_event_id UUID;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  SELECT event_id INTO v_event_id FROM public.universal_passes WHERE id = p_pass_id;
  IF v_event_id IS NULL THEN RAISE EXCEPTION 'pass_not_found'; END IF;
  IF NOT public.has_event_role(v_event_id, ARRAY['owner', 'organizer', 'scanner', 'staff'])
     AND NOT public.user_has_permission('admin.global') THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  RETURN (
    SELECT coalesce(jsonb_agg(row_to_json(h) ORDER BY h.at DESC), '[]'::JSONB)
    FROM (
      SELECT ph.id, ph.action, ph.zone_code AS "zoneCode", ph.gate_code AS "gateCode",
        ph.denial_message AS "denialMessage", ph.device_id AS "deviceId", ph.created_at AS at
      FROM public.pass_history ph
      WHERE ph.pass_id = p_pass_id
      ORDER BY ph.created_at DESC
      LIMIT greatest(p_limit, 1)
    ) h
  );
END;
$$;
