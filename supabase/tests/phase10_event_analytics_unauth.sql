-- Appel sans JWT : auth.uid() NULL → auth_required (aucun leak)
DO $$
DECLARE
  v_msg TEXT;
BEGIN
  BEGIN
    PERFORM public.get_event_analytics('00000000-0000-0000-0000-000000000001', '7d');
    RAISE EXCEPTION 'expected_auth_required';
  EXCEPTION
    WHEN OTHERS THEN
      v_msg := SQLERRM;
      IF v_msg NOT ILIKE '%auth_required%' THEN
        RAISE EXCEPTION 'expected auth_required, got: %', v_msg;
      END IF;
  END;
END $$;

SELECT 'I_unauth_blocked'::text AS test_id, true AS ok;
