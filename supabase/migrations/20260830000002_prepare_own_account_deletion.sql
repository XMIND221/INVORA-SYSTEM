-- Suppression de compte par l'utilisateur (pas l'admin).
-- Anonymise le profil. La suppression Auth est faite par l'Edge Function account-delete.

CREATE OR REPLACE FUNCTION public.prepare_own_account_deletion()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  UPDATE public.profiles
  SET
    account_status = 'deleted',
    email = 'deleted+' || v_user_id::TEXT || '@invora.internal',
    full_name = 'Compte supprimé',
    public_name = NULL,
    phone = NULL,
    avatar_url = NULL,
    slug = 'deleted-' || v_user_id::TEXT,
    invora_id = NULL,
    is_public = FALSE,
    updated_at = NOW()
  WHERE id = v_user_id
    AND account_status <> 'deleted';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'account_already_deleted';
  END IF;

  DELETE FROM public.user_push_tokens WHERE user_id = v_user_id;

  RETURN jsonb_build_object('ok', TRUE, 'userId', v_user_id);
END;
$$;

REVOKE ALL ON FUNCTION public.prepare_own_account_deletion() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.prepare_own_account_deletion() TO authenticated;
