-- Fix : gen_random_bytes / digest introuvables sous SET search_path = public
-- (pgcrypto est dans le schéma extensions sur Supabase — même cause que
-- 20260814000005_fix_gen_random_bytes_checkout.sql).

ALTER FUNCTION public.register_security_member(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER)
  SET search_path = public, extensions;

ALTER FUNCTION public.activate_security_jour_j_code(TEXT, TEXT, TEXT, TEXT, TEXT)
  SET search_path = public, extensions;
