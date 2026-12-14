-- Plan de salle : deux corrections.
--
-- 1) La colonne events.seating_config a été ajoutée après la liste blanche des colonnes
--    lisibles (20261005000001) : l'app ne peut pas la relire et retombe sur son cache local.
--    On ne l'ouvre PAS à tous les comptes connectés (elle contient les codes d'accès des
--    invités) : lecture réservée à l'organisateur, via une fonction.
--
-- 2) L'app réécrit tout le JSON seating_config à chaque sauvegarde. Elle pouvait donc
--    effacer un paiement confirmé (cache local périmé) ou, à l'inverse, se déclarer payée.
--    Un trigger conserve les champs de paiement : seules les fonctions serveur
--    (SECURITY DEFINER, exécutées en tant que propriétaire) peuvent les changer.

CREATE OR REPLACE FUNCTION public.get_my_event_seating_config(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_owner UUID;
  v_cfg JSONB;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  SELECT organizer_id, seating_config INTO v_owner, v_cfg
  FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN RETURN NULL; END IF;
  IF v_owner <> v_user THEN RAISE EXCEPTION 'not_event_owner'; END IF;
  RETURN v_cfg;
END;
$$;

REVOKE ALL ON FUNCTION public.get_my_event_seating_config(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_event_seating_config(UUID) TO authenticated;

CREATE OR REPLACE FUNCTION public.events_seating_keep_payment()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_old JSONB := COALESCE(OLD.seating_config->'option', '{}'::jsonb);
  v_new JSONB;
  k TEXT;
BEGIN
  -- Fonctions serveur (propriétaire) et service_role : libres.
  IF current_user NOT IN ('authenticated', 'anon') THEN
    RETURN NEW;
  END IF;
  IF NEW.seating_config IS NULL THEN
    RETURN NEW;
  END IF;

  v_new := COALESCE(NEW.seating_config->'option', '{}'::jsonb);
  -- L'app peut écrire « awaiting » / « failed » ; seul « confirmed » est réservé au serveur
  -- (ni posé, ni retiré par l'app).
  IF COALESCE(v_old->>'paymentStatus', '') <> 'confirmed'
     AND COALESCE(v_new->>'paymentStatus', '') <> 'confirmed' THEN
    RETURN NEW;
  END IF;
  IF COALESCE(v_old->>'paymentStatus', '') <> 'confirmed' THEN
    v_old := v_old || jsonb_build_object('paymentStatus', 'awaiting');
  END IF;
  FOREACH k IN ARRAY ARRAY['paymentStatus', 'paymentTransactionId', 'paidAt', 'testActivation'] LOOP
    IF v_old ? k THEN
      v_new := jsonb_set(v_new, ARRAY[k], v_old->k, TRUE);
    ELSE
      v_new := v_new - k;
    END IF;
  END LOOP;

  NEW.seating_config := jsonb_set(NEW.seating_config, '{option}', v_new, TRUE);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS events_seating_keep_payment ON public.events;
CREATE TRIGGER events_seating_keep_payment
  BEFORE UPDATE OF seating_config ON public.events
  FOR EACH ROW
  EXECUTE FUNCTION public.events_seating_keep_payment();

NOTIFY pgrst, 'reload schema';
