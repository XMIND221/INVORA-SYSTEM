-- S6 : fonctions internes (paiement, webhooks, file de notifications) appelables sans connexion.
-- Par défaut PostgreSQL donne EXECUTE à PUBLIC (donc à anon). On referme :
-- l'accès anonyme. Les utilisateurs connectés gardent l'accès (déclencheurs et edge functions
-- qui s'exécutent avec la session de l'utilisateur), chaque fonction vérifiant déjà les droits.
DO $$
DECLARE
  r record;
  internal_only text[] := ARRAY[
    '_complete_ticket_payment_internal','mark_seating_config_paid','confirm_payment_attempt',
    'record_paytech_fee','append_financial_ledger','process_notification_queue_batch',
    'record_notification_delivery_event','expire_scanner_temp_sessions',
    'admin_reconcile_paytech_test_payment','emit_notification_event','emit_notification_once',
    'sync_universal_pass_from_ticket','sync_universal_pass_from_invitation'
  ];
  no_anon text[] := ARRAY[
    'process_payment_webhook','process_paytech_credit_webhook','claim_notification_queue_batch',
    'claim_notification_queue_for_event','process_notification_in_app_batch',
    'run_event_reminder_notifications','finalize_notification_dispatch','list_active_push_tokens',
    'mark_organizer_payout_paid','mark_partner_withdrawal_paid','ensure_purchase_notifications',
    'log_payment_audit','update_credit_payment_checkout','update_payment_attempt_checkout'
  ];
BEGIN
  FOR r IN
    SELECT p.oid::regprocedure AS sig, p.proname
    FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = ANY (internal_only || no_anon)
  LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon', r.sig);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', r.sig);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated', r.sig);
  END LOOP;
END $$;
