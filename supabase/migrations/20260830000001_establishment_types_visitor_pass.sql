-- Types d’établissement du catalogue Digital Pass visiteur (ZIP Logo et structure).
-- Additif : 5 valeurs, aucun rename. Le type se choisit au dossier professionnel.

DO $$ BEGIN
  ALTER TYPE public.establishment_type ADD VALUE 'salle_theatre';
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TYPE public.establishment_type ADD VALUE 'complexe_sportif';
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TYPE public.establishment_type ADD VALUE 'hotel';
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TYPE public.establishment_type ADD VALUE 'conference';
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TYPE public.establishment_type ADD VALUE 'foire';
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
