-- PHASE 5 — Validation terrain scanner (transaction isolée, ROLLBACK final)
BEGIN;

CREATE TEMP TABLE p5_results (
  step TEXT PRIMARY KEY,
  ok BOOLEAN NOT NULL,
  detail TEXT
) ON COMMIT DROP;

DO $$
DECLARE
  v_owner UUID := '21ae98f9-62b0-45ff-8d41-6b32c2422af4';
  v_event UUID := '04ff6ba8-12fb-40b8-bcdd-7d0dd65de0ee';
  v_event_b UUID := '85d36eea-d75d-4bb6-8e63-a0a1d8cd0d23';
  v_tt1 UUID; v_tt3 UUID; v_tt_issued UUID; v_tt_exp UUID;
  v_t1 UUID; v_t3 UUID; v_t_issued UUID; v_t_exp UUID;
  v_ref1 TEXT := 'P5T1-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
  v_ref3 TEXT := 'P5T3-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
  v_ref_issued TEXT := 'P5IS-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
  v_ref_exp TEXT := 'P5EX-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
  v_pass1 UUID; v_pass3 UUID; v_pass_issued UUID; v_pass_exp UUID;
  v_res JSONB; v_hist JSONB; v_stats JSONB;
  v_ticket_status TEXT; v_scanned_at TIMESTAMPTZ;
  v_entry_count INTEGER; v_max_entries INTEGER; v_pass_status TEXT;
  v_fail INTEGER := 0; v_okn INTEGER := 0; v_ends_at_prev TIMESTAMPTZ;
BEGIN
  PERFORM set_config('request.jwt.claim.sub', v_owner::text, true);
  PERFORM set_config('request.jwt.claim.role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_owner::text, 'role', 'authenticated')::text, true);

  IF auth.uid() IS DISTINCT FROM v_owner THEN
    RAISE EXCEPTION 'auth.uid() not set (got %)', auth.uid();
  END IF;

  IF position('entries_allowed' in pg_get_functiondef('public.sync_universal_pass_from_ticket(uuid)'::regprocedure)) = 0
     OR position('Accès non payé' in pg_get_functiondef('public.validate_pass(uuid,text,scanner_gate_code,text,uuid,text)'::regprocedure)) = 0
     OR position('validate_pass' in pg_get_functiondef('public.validate_access_scan_anon(text,text,text,scanner_gate_code)'::regprocedure)) = 0 THEN
    INSERT INTO p5_results VALUES ('deploy_markers', false, 'Phase 4 markers missing');
    RETURN;
  END IF;
  INSERT INTO p5_results VALUES ('deploy_markers', true, 'Phase 4 function bodies confirmed');
  v_okn := v_okn + 1;

  SELECT ends_at INTO v_ends_at_prev FROM public.events WHERE id = v_event;
  UPDATE public.events SET ends_at = NOW() + interval '2 days' WHERE id = v_event;
  PERFORM public.ensure_event_pass_zones(v_event);
  PERFORM public.ensure_event_pass_zones(v_event_b);

  INSERT INTO public.scanner_gates (event_id, code, label)
  SELECT v_event, 'main', 'Entrée principale'
  WHERE NOT EXISTS (SELECT 1 FROM public.scanner_gates g WHERE g.event_id = v_event AND g.code = 'main');
  INSERT INTO public.scanner_gates (event_id, code, label)
  SELECT v_event_b, 'main', 'Entrée principale'
  WHERE NOT EXISTS (SELECT 1 FROM public.scanner_gates g WHERE g.event_id = v_event_b AND g.code = 'main');

  INSERT INTO public.ticket_types (event_id, name, price_cents, currency, quantity, is_active, product_kind, entries_allowed)
  VALUES (v_event, 'P5 Billet 1', 0, 'XOF', 100, true, 'billet', 1) RETURNING id INTO v_tt1;
  INSERT INTO public.ticket_types (event_id, name, price_cents, currency, quantity, is_active, product_kind, entries_allowed)
  VALUES (v_event, 'P5 Pass 3', 0, 'XOF', 100, true, 'pass', 3) RETURNING id INTO v_tt3;
  INSERT INTO public.ticket_types (event_id, name, price_cents, currency, quantity, is_active, product_kind, entries_allowed)
  VALUES (v_event, 'P5 Impaye', 5000, 'XOF', 100, true, 'billet', 1) RETURNING id INTO v_tt_issued;
  INSERT INTO public.ticket_types (event_id, name, price_cents, currency, quantity, is_active, product_kind, entries_allowed)
  VALUES (v_event, 'P5 Expire', 0, 'XOF', 100, true, 'billet', 1) RETURNING id INTO v_tt_exp;

  INSERT INTO public.tickets (event_id, ticket_type_id, unique_code, access_token, status, payment_status, buyer_first_name, buyer_last_name, qr_payload)
  VALUES (v_event, v_tt1, v_ref1, v_ref1, 'valid', 'paid', 'Ada', 'One', v_ref1) RETURNING id INTO v_t1;
  INSERT INTO public.tickets (event_id, ticket_type_id, unique_code, access_token, status, payment_status, buyer_first_name, buyer_last_name, qr_payload)
  VALUES (v_event, v_tt3, v_ref3, v_ref3, 'valid', 'paid', 'Multi', 'Three', v_ref3) RETURNING id INTO v_t3;
  INSERT INTO public.tickets (event_id, ticket_type_id, unique_code, access_token, status, payment_status, buyer_first_name, buyer_last_name, qr_payload)
  VALUES (v_event, v_tt_issued, v_ref_issued, v_ref_issued, 'pending', 'pending', 'Unpaid', 'User', v_ref_issued) RETURNING id INTO v_t_issued;
  INSERT INTO public.tickets (event_id, ticket_type_id, unique_code, access_token, status, payment_status, buyer_first_name, buyer_last_name, qr_payload)
  VALUES (v_event, v_tt_exp, v_ref_exp, v_ref_exp, 'valid', 'paid', 'Expired', 'Guest', v_ref_exp) RETURNING id INTO v_t_exp;

  v_pass1 := public.sync_universal_pass_from_ticket(v_t1);
  v_pass3 := public.sync_universal_pass_from_ticket(v_t3);
  v_pass_issued := public.sync_universal_pass_from_ticket(v_t_issued);
  v_pass_exp := public.sync_universal_pass_from_ticket(v_t_exp);
  UPDATE public.universal_passes SET expires_at = NOW() - interval '1 hour' WHERE id = v_pass_exp;

  SELECT max_entries, entry_count, status::text INTO v_max_entries, v_entry_count, v_pass_status FROM public.universal_passes WHERE id = v_pass1;
  IF v_max_entries = 1 AND v_entry_count = 0 AND v_pass_status = 'ACTIVE' THEN
    INSERT INTO p5_results VALUES ('sync_1_entry', true, format('max=%s entry=%s', v_max_entries, v_entry_count)); v_okn := v_okn + 1;
  ELSE
    INSERT INTO p5_results VALUES ('sync_1_entry', false, format('max=%s entry=%s status=%s', v_max_entries, v_entry_count, v_pass_status)); v_fail := v_fail + 1;
  END IF;

  SELECT max_entries, entry_count, status::text INTO v_max_entries, v_entry_count, v_pass_status FROM public.universal_passes WHERE id = v_pass3;
  IF v_max_entries = 3 AND v_entry_count = 0 AND v_pass_status = 'ACTIVE' THEN
    INSERT INTO p5_results VALUES ('sync_3_entries', true, format('max=%s entry=%s', v_max_entries, v_entry_count)); v_okn := v_okn + 1;
  ELSE
    INSERT INTO p5_results VALUES ('sync_3_entries', false, format('max=%s entry=%s status=%s', v_max_entries, v_entry_count, v_pass_status)); v_fail := v_fail + 1;
  END IF;

  SELECT status::text INTO v_pass_status FROM public.universal_passes WHERE id = v_pass_issued;
  IF v_pass_status = 'ISSUED' THEN
    INSERT INTO p5_results VALUES ('sync_issued', true, v_pass_status); v_okn := v_okn + 1;
  ELSE
    INSERT INTO p5_results VALUES ('sync_issued', false, coalesce(v_pass_status,'null')); v_fail := v_fail + 1;
  END IF;

  v_res := public.validate_pass(v_event, v_ref1, 'main', 'p5-device', v_owner, NULL);
  SELECT status, scanned_at INTO v_ticket_status, v_scanned_at FROM public.tickets WHERE id = v_t1;
  SELECT status::text INTO v_pass_status FROM public.universal_passes WHERE id = v_pass1;
  IF v_res->>'displayStatus' = 'VALID' AND (v_res->>'entryCount')::int = 1 AND v_ticket_status = 'used' AND v_scanned_at IS NOT NULL AND v_pass_status = 'CHECKED_IN' THEN
    INSERT INTO p5_results VALUES ('billet_1_first', true, 'VALID + ticket used'); v_okn := v_okn + 1;
  ELSE
    INSERT INTO p5_results VALUES ('billet_1_first', false, left(v_res::text, 240)); v_fail := v_fail + 1;
  END IF;

  v_res := public.validate_pass(v_event, v_ref1, 'main', 'p5-device', v_owner, NULL);
  IF v_res->>'displayStatus' = 'USED' AND v_res->>'result' = 'duplicate' THEN
    INSERT INTO p5_results VALUES ('billet_1_second', true, coalesce(v_res->>'denialMessage','')); v_okn := v_okn + 1;
  ELSE
    INSERT INTO p5_results VALUES ('billet_1_second', false, left(v_res::text, 240)); v_fail := v_fail + 1;
  END IF;

  v_res := public.validate_pass(v_event, v_ref3, 'main', 'p5-device', v_owner, NULL);
  SELECT status, scanned_at INTO v_ticket_status, v_scanned_at FROM public.tickets WHERE id = v_t3;
  IF v_res->>'displayStatus' = 'VALID' AND (v_res->>'entryCount')::int = 1 AND (v_res->>'maxEntries')::int = 3 AND v_ticket_status IS DISTINCT FROM 'used' AND v_scanned_at IS NULL THEN
    INSERT INTO p5_results VALUES ('multi_1_of_3', true, 'entry=1/3 ticket open'); v_okn := v_okn + 1;
  ELSE
    INSERT INTO p5_results VALUES ('multi_1_of_3', false, format('res=%s ticket=%s scanned=%s', left(v_res::text,160), v_ticket_status, v_scanned_at)); v_fail := v_fail + 1;
  END IF;

  v_res := public.validate_pass(v_event, v_ref3, 'main', 'p5-device', v_owner, NULL);
  SELECT status, scanned_at INTO v_ticket_status, v_scanned_at FROM public.tickets WHERE id = v_t3;
  IF v_res->>'displayStatus' = 'VALID' AND (v_res->>'entryCount')::int = 2 AND v_ticket_status IS DISTINCT FROM 'used' AND v_scanned_at IS NULL THEN
    INSERT INTO p5_results VALUES ('multi_2_of_3', true, 'entry=2/3 ticket open'); v_okn := v_okn + 1;
  ELSE
    INSERT INTO p5_results VALUES ('multi_2_of_3', false, left(v_res::text, 240)); v_fail := v_fail + 1;
  END IF;

  v_res := public.validate_pass(v_event, v_ref3, 'main', 'p5-device', v_owner, NULL);
  SELECT status, scanned_at INTO v_ticket_status, v_scanned_at FROM public.tickets WHERE id = v_t3;
  SELECT status::text INTO v_pass_status FROM public.universal_passes WHERE id = v_pass3;
  IF v_res->>'displayStatus' = 'VALID' AND (v_res->>'entryCount')::int = 3 AND v_ticket_status = 'used' AND v_scanned_at IS NOT NULL AND v_pass_status = 'CHECKED_IN' THEN
    INSERT INTO p5_results VALUES ('multi_3_of_3_last', true, 'ticket used at exhaustion'); v_okn := v_okn + 1;
  ELSE
    INSERT INTO p5_results VALUES ('multi_3_of_3_last', false, format('res=%s ticket=%s pass=%s', left(v_res::text,120), v_ticket_status, v_pass_status)); v_fail := v_fail + 1;
  END IF;

  v_res := public.validate_pass(v_event, v_ref3, 'main', 'p5-device', v_owner, NULL);
  IF v_res->>'displayStatus' = 'USED' AND (v_res->>'denialMessage') ILIKE '%entrées%' THEN
    INSERT INTO p5_results VALUES ('multi_extra_denied', true, v_res->>'denialMessage'); v_okn := v_okn + 1;
  ELSE
    INSERT INTO p5_results VALUES ('multi_extra_denied', false, left(v_res::text, 240)); v_fail := v_fail + 1;
  END IF;

  v_res := public.validate_pass(v_event, v_ref_issued, 'main', 'p5-device', v_owner, NULL);
  IF v_res->>'displayStatus' = 'UNKNOWN' AND (v_res->>'denialMessage') ILIKE '%payé%' THEN
    INSERT INTO p5_results VALUES ('issued_denied', true, v_res->>'denialMessage'); v_okn := v_okn + 1;
  ELSE
    INSERT INTO p5_results VALUES ('issued_denied', false, left(v_res::text, 240)); v_fail := v_fail + 1;
  END IF;

  v_res := public.validate_pass(v_event, v_ref_exp, 'main', 'p5-device', v_owner, NULL);
  IF v_res->>'displayStatus' = 'EXPIRED' THEN
    INSERT INTO p5_results VALUES ('expired_denied', true, coalesce(v_res->>'denialMessage','')); v_okn := v_okn + 1;
  ELSE
    INSERT INTO p5_results VALUES ('expired_denied', false, left(v_res::text, 240)); v_fail := v_fail + 1;
  END IF;

  UPDATE public.events SET ends_at = NOW() - interval '5 minutes' WHERE id = v_event;
  UPDATE public.universal_passes SET status = 'ACTIVE', entry_count = 0, expires_at = NULL WHERE id = v_pass_exp;
  v_res := public.validate_pass(v_event, v_ref_exp, 'main', 'p5-device', v_owner, NULL);
  IF v_res->>'displayStatus' = 'EXPIRED' AND (v_res->>'denialMessage') ILIKE '%terminé%' THEN
    INSERT INTO p5_results VALUES ('event_ended', true, v_res->>'denialMessage'); v_okn := v_okn + 1;
  ELSE
    INSERT INTO p5_results VALUES ('event_ended', false, left(v_res::text, 240)); v_fail := v_fail + 1;
  END IF;
  UPDATE public.events SET ends_at = v_ends_at_prev WHERE id = v_event;

  v_res := public.validate_pass(v_event_b, v_ref1, 'main', 'p5-device', v_owner, NULL);
  IF v_res->>'displayStatus' = 'UNKNOWN' OR v_res->>'result' = 'invalid' THEN
    INSERT INTO p5_results VALUES ('wrong_venue', true, coalesce(v_res->>'denialMessage', v_res->>'displayStatus')); v_okn := v_okn + 1;
  ELSE
    INSERT INTO p5_results VALUES ('wrong_venue', false, left(v_res::text, 240)); v_fail := v_fail + 1;
  END IF;

  BEGIN
    v_hist := public.get_scanner_history(v_event, 50);
    IF jsonb_typeof(v_hist) = 'array' AND jsonb_array_length(v_hist) >= 5 THEN
      INSERT INTO p5_results VALUES ('history', true, format('count=%s', jsonb_array_length(v_hist))); v_okn := v_okn + 1;
    ELSE
      INSERT INTO p5_results VALUES ('history', false, left(coalesce(v_hist::text,'null'), 240)); v_fail := v_fail + 1;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    INSERT INTO p5_results VALUES ('history', false, SQLERRM); v_fail := v_fail + 1;
  END;

  BEGIN
    v_stats := public.get_scanner_live_stats(v_event);
    IF coalesce((v_stats->>'todayValidated')::int, 0) >= 1 OR coalesce((v_stats->>'entered')::int, 0) >= 1 THEN
      INSERT INTO p5_results VALUES ('stats', true, format('entered=%s denied=%s todayValidated=%s', v_stats->>'entered', v_stats->>'denied', v_stats->>'todayValidated')); v_okn := v_okn + 1;
    ELSE
      INSERT INTO p5_results VALUES ('stats', false, left(v_stats::text, 240)); v_fail := v_fail + 1;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    INSERT INTO p5_results VALUES ('stats', false, SQLERRM); v_fail := v_fail + 1;
  END;

  INSERT INTO p5_results VALUES ('summary', v_fail = 0, format('passed=%s failed=%s', v_okn, v_fail));
END $$;

SELECT step, ok, detail FROM p5_results ORDER BY step;

ROLLBACK;
