-- Phase 1B — RPC rationalization
-- DROP validate_access_scan_temp : Tier D, preuve totale d'inutilisation
-- Remplacée par validate_access_scan_anon (mobile scanner-temp-session.service.ts)
-- Audit : 0 client · 0 SQL interne · 0 trigger · 0 Edge Function

REVOKE ALL ON FUNCTION public.validate_access_scan_temp(TEXT, TEXT, TEXT, public.scanner_gate_code) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.validate_access_scan_temp(TEXT, TEXT, TEXT, public.scanner_gate_code) FROM anon;
REVOKE ALL ON FUNCTION public.validate_access_scan_temp(TEXT, TEXT, TEXT, public.scanner_gate_code) FROM authenticated;
REVOKE ALL ON FUNCTION public.validate_access_scan_temp(TEXT, TEXT, TEXT, public.scanner_gate_code) FROM service_role;

DROP FUNCTION IF EXISTS public.validate_access_scan_temp(TEXT, TEXT, TEXT, public.scanner_gate_code);
