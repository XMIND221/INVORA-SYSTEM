-- Isolé dans son propre fichier/transaction : Postgres interdit d'utiliser une
-- nouvelle valeur d'enum (ici 'refunded') dans la même transaction que celle
-- qui l'a ajoutée, dès que l'usage est évalué immédiatement (ex: une
-- CREATE VIEW, contrairement à un corps de fonction PL/pgSQL qui est différé).
-- Voir 20260809000001_visitor_journey.sql pour l'usage réel de cette valeur.

ALTER TYPE public.invora_access_status ADD VALUE IF NOT EXISTS 'refunded';
