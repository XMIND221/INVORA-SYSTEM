-- Correction de 20260813000001 : la révocation `REVOKE INSERT (sold_count), UPDATE
-- (sold_count) ... FROM authenticated, anon` n'a eu AUCUN effet. Vérifié en direct
-- après application : authenticated/anon avaient encore INSERT+UPDATE sur sold_count.
--
-- Cause réelle : authenticated/anon détiennent un GRANT INSERT/UPDATE au niveau TABLE
-- sur public.ticket_types (accordé globalement par Supabase à la création du schéma,
-- hors migrations utilisateur — confirmé via information_schema.table_privileges).
-- En PostgreSQL, un GRANT au niveau table autorise toutes les colonnes ; un REVOKE au
-- niveau colonne ne peut pas restreindre un privilège accordé au niveau table. Seule
-- une vraie liste blanche fonctionne : révoquer le privilège au niveau table, puis le
-- ré-accorder explicitement colonne par colonne, sold_count exclu.
--
-- anon n'a aucun chemin légitime d'écriture sur ticket_types (RLS "ticket_types_organizer"
-- exige is_event_organizer(event_id), toujours faux pour auth.uid() NULL) : révoqué
-- entièrement plutôt que ré-accordé colonne par colonne.

REVOKE INSERT, UPDATE ON public.ticket_types FROM authenticated, anon;

GRANT INSERT (
  event_id, name, price_cents, currency, quantity, is_active, code, description,
  commission_fcfa, organizer_net_fcfa, ticketing_status, sale_starts_at, sale_ends_at,
  benefits, sort_order, product_kind, valid_from, valid_until, entries_allowed, conditions
) ON public.ticket_types TO authenticated;

GRANT UPDATE (
  name, price_cents, currency, quantity, is_active, code, description,
  commission_fcfa, organizer_net_fcfa, ticketing_status, sale_starts_at, sale_ends_at,
  benefits, sort_order, updated_at, product_kind, valid_from, valid_until,
  entries_allowed, conditions
) ON public.ticket_types TO authenticated;
