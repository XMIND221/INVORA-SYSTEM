-- Un compte créé avec un numéro WhatsApp n'a pas d'email.
-- profiles.email était NOT NULL, donc Auth renvoyait « Database error saving new user ».

ALTER TABLE public.profiles ALTER COLUMN email DROP NOT NULL;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_requested_role public.user_role;
BEGIN
  BEGIN
    v_requested_role := COALESCE((NEW.raw_user_meta_data ->> 'primary_role')::public.user_role, 'participant');
  EXCEPTION WHEN invalid_text_representation THEN
    v_requested_role := 'participant';
  END;
  IF v_requested_role = 'admin' THEN
    v_requested_role := 'participant';
  END IF;

  INSERT INTO public.profiles (id, email, full_name, phone, primary_role)
  VALUES (
    NEW.id,
    NULLIF(btrim(COALESCE(NEW.email, '')), ''),
    NULLIF(btrim(COALESCE(NEW.raw_user_meta_data ->> 'full_name', '')), ''),
    NULLIF(btrim(COALESCE(NEW.phone, '')), ''),
    v_requested_role
  );
  RETURN NEW;
END;
$$;
