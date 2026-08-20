import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { ExperienceCreateDraft } from '@/types/experience-create';

export type CategoryIdentityField = {
  key: 'celebrantName1' | 'celebrantName2' | 'organizer';
  label: string;
  placeholder: string;
  half?: boolean;
};

export type CategoryIdentityConfig = {
  sectionLabel: string;
  titleLabel: string;
  titlePlaceholder: string;
  fields: CategoryIdentityField[];
  requirePrimary?: boolean;
};

const DUO: CategoryIdentityConfig = {
  sectionLabel: 'Les mariés',
  titleLabel: 'Titre de l\'événement',
  titlePlaceholder: 'Mariage de …',
  requirePrimary: true,
  fields: [
    { key: 'celebrantName1', label: 'Marié·e 1', placeholder: 'Prénom Nom', half: true },
    { key: 'celebrantName2', label: 'Marié·e 2', placeholder: 'Prénom Nom', half: true },
  ],
};

const CHILD: CategoryIdentityConfig = {
  sectionLabel: 'L\'enfant',
  titleLabel: 'Titre de l\'événement',
  titlePlaceholder: 'Baptême de …',
  requirePrimary: true,
  fields: [{ key: 'celebrantName1', label: 'Nom complet', placeholder: 'Prénom Nom' }],
};

const BIRTHDAY: CategoryIdentityConfig = {
  sectionLabel: 'La fête',
  titleLabel: 'Titre de l\'événement',
  titlePlaceholder: 'Anniversaire de …',
  requirePrimary: true,
  fields: [{ key: 'celebrantName1', label: 'Nom du / de la fêté·e', placeholder: 'Prénom Nom' }],
};

const ARTIST: CategoryIdentityConfig = {
  sectionLabel: 'Tête d\'affiche',
  titleLabel: 'Titre de l\'événement',
  titlePlaceholder: 'Concert · Festival …',
  fields: [{ key: 'celebrantName1', label: 'Artiste ou line-up', placeholder: 'Ex. Aya Nakamura' }],
};

const ORGANIZATION: CategoryIdentityConfig = {
  sectionLabel: 'Organisation',
  titleLabel: 'Titre de l\'événement',
  titlePlaceholder: 'Nom de l\'événement',
  fields: [{ key: 'organizer', label: 'Organisateur / structure', placeholder: 'Entreprise, association…' }],
};

const HOST: CategoryIdentityConfig = {
  sectionLabel: 'Hôte',
  titleLabel: 'Titre de l\'événement',
  titlePlaceholder: 'Nom de la soirée',
  fields: [{ key: 'celebrantName1', label: 'Hôte ou organisateur', placeholder: 'Nom ou structure' }],
};

const SPORT: CategoryIdentityConfig = {
  sectionLabel: 'Rencontre',
  titleLabel: 'Titre de l\'événement',
  titlePlaceholder: 'Finale · Match · Tournoi',
  fields: [{ key: 'celebrantName1', label: 'Équipes ou compétition', placeholder: 'Ex. Finale Coupe du Sénégal' }],
};

const DEFAULT: CategoryIdentityConfig = {
  sectionLabel: 'Identité',
  titleLabel: 'Titre de l\'événement',
  titlePlaceholder: 'Nom de votre expérience',
  fields: [{ key: 'celebrantName1', label: 'À l\'honneur de (optionnel)', placeholder: 'Personne ou thème' }],
};

const BY_SLUG: Partial<Record<CreativeCategorySlug, CategoryIdentityConfig>> = {
  mariage: DUO,
  bapteme: CHILD,
  anniversaire: BIRTHDAY,
  ceremonie_religieuse: CHILD,
  concert: ARTIST,
  festival: ARTIST,
  spectacle: ARTIST,
  showcase: ARTIST,
  projection: ARTIST,
  conference: ORGANIZATION,
  seminaire: ORGANIZATION,
  formation: ORGANIZATION,
  networking: ORGANIZATION,
  entreprise: ORGANIZATION,
  lancement: ORGANIZATION,
  exposition: ORGANIZATION,
  foire: ORGANIZATION,
  evenement_culturel: ORGANIZATION,
  gala: HOST,
  gala_prive: HOST,
  diner_prive: HOST,
  cocktail_prive: HOST,
  soiree_payante: HOST,
  sport: SPORT,
};

export function categoryIdentityConfig(
  slug: CreativeCategorySlug | '',
): CategoryIdentityConfig {
  if (!slug) return DEFAULT;
  return BY_SLUG[slug] ?? DEFAULT;
}

function firstNamePart(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name.trim();
}

export function syncTitleFromCategoryIdentity(
  draft: ExperienceCreateDraft,
): Partial<ExperienceCreateDraft> {
  const slug = draft.categorySlug;
  if (!slug) return {};

  const n1 = draft.celebrantName1.trim();
  const n2 = draft.celebrantName2.trim();
  const patch: Partial<ExperienceCreateDraft> = {};

  switch (slug) {
    case 'mariage':
      if (n1 && n2) {
        patch.title = `Mariage de ${firstNamePart(n1)} & ${firstNamePart(n2)}`;
      } else if (n1) {
        patch.title = `Mariage de ${n1}`;
      }
      break;
    case 'bapteme':
    case 'ceremonie_religieuse':
      if (n1) {
        patch.title = `${slug === 'bapteme' ? 'Baptême' : 'Cérémonie'} de ${n1}`;
        patch.subtitle = n1;
      }
      break;
    case 'anniversaire':
      if (n1) {
        patch.title = `Anniversaire de ${firstNamePart(n1)}`;
        patch.subtitle = n1;
      }
      break;
    case 'concert':
    case 'festival':
    case 'spectacle':
    case 'showcase':
      if (n1 && !draft.title.trim()) patch.title = n1;
      if (n1) patch.subtitle = n1;
      break;
    case 'sport':
      if (n1 && !draft.title.trim()) patch.title = n1;
      break;
    default:
      if (n1 && !draft.title.trim()) patch.title = n1;
      break;
  }

  const orgSlugs = [
    'conference',
    'seminaire',
    'formation',
    'networking',
    'entreprise',
    'lancement',
    'exposition',
    'foire',
    'evenement_culturel',
  ] as const;

  if (draft.organizer.trim() && orgSlugs.includes(slug as (typeof orgSlugs)[number])) {
    if (!draft.title.trim()) patch.title = draft.categoryLabel || 'Événement';
    patch.subtitle = draft.organizer.trim();
  }

  return patch;
}

export function validateCategoryIdentity(draft: ExperienceCreateDraft): string[] {
  const config = categoryIdentityConfig(draft.categorySlug);
  if (!config.requirePrimary) return [];

  if (draft.categorySlug === 'mariage') {
    if (!draft.celebrantName1.trim()) return ['Indiquez le nom du premier marié·e'];
    if (!draft.celebrantName2.trim()) return ['Indiquez le nom du second marié·e'];
    return [];
  }

  const primary =
    config.fields[0]?.key === 'organizer'
      ? draft.organizer.trim()
      : draft.celebrantName1.trim();

  if (config.requirePrimary && !primary && draft.title.trim().length < 2) {
    return [`Renseignez ${config.fields[0]?.label.toLowerCase() ?? 'l\'identité'}`];
  }

  return [];
}
