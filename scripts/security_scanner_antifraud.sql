-- Antifraude Équipe terrain Sécurité — scénarios attendus en échec / succès
-- Exécuter après 20260914000001_security_scanner_seats.sql (psql / SQL editor).
-- Remplacer les UUID placeholders avant run.

-- Prérequis documentés (ne pas exécuter tel quel sans fixtures) :
--   :org_id, :event_id, :agent_user_id, :device_a, :device_b

DO $$
BEGIN
  RAISE NOTICE '=== Antifraude Sécurité — checks structurels ===';

  IF NOT EXISTS (
    SELECT 1 FROM pg_proc WHERE proname = 'register_security_member'
  ) THEN
    RAISE EXCEPTION 'missing register_security_member';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_proc WHERE proname = 'activate_security_jour_j_code'
  ) THEN
    RAISE EXCEPTION 'missing activate_security_jour_j_code';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_proc WHERE proname = 'assert_can_scan_event'
  ) THEN
    RAISE EXCEPTION 'missing assert_can_scan_event';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'security_scanner_seats'
  ) THEN
    RAISE EXCEPTION 'missing security_scanner_seats';
  END IF;

  RAISE NOTICE 'OK — RPCs + table sièges présentes';
END $$;

-- Scénarios manuels (commentaire = résultat attendu) :
-- 1) Utilisateur non-orga sans session → assert_can_scan_event / validate_access_scan
--    → EXCEPTION scanner_access_denied
-- 2) register_security_member avec solde 0 → security_seat_insufficient_credits
-- 3) activate_security_jour_j_code sans auth → not_authenticated
-- 4) Session pending → validate_access_scan_anon → scanner_session_pending
-- 5) 2e device alors qu’une session approved existe → security_device_already_bound
-- 6) revoke_security_member_scanner puis scan → security_seat_required / scanner_session_invalid
-- 7) Gate hors allowed_gates → scanner_gate_forbidden
-- 8) Orga authentifié → assert_can_scan_event OK (bypass siège)

COMMENT ON TABLE public.security_scanner_seats IS
  'Siège scanner Sécurité : 1000 FCFA (1 crédit wallet) — sans siège payé = pas de droit scan. Antifraude : voir scripts/security_scanner_antifraud.sql';
