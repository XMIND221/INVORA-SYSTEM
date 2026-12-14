import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { MotherCardUniverse } from '@/lib/mother-card';
import { INVORA_KIT_METAS } from '@/lib/kits/meta';
import type { StyleKit, StyleMood } from '@/lib/style-kits/types';
import type { SupportKind } from '@/lib/support-formats';
import {
  buildInvoraCatalog,
  cloneInvoraCatalog,
  type InvoraKitSpec,
} from '@/lib/style-kits/catalog/build-invora-catalog';

type S = InvoraKitSpec;

function K(
  name: string,
  label: string,
  kind: SupportKind,
  slot: number,
  palette: [string, string, string],
  mood: StyleMood[],
  brief: string,
): S {
  return { name, label, primarySupportKind: kind, slot, palette, mood, brief };
}

const KIT_SLOTS = [1, 3, 5, 8, 2, 4, 6, 10, 12, 15];

function specsFromMetas(categorySlug: CreativeCategorySlug): S[] {
  return INVORA_KIT_METAS.filter((m) => m.categorySlug === categorySlug).map((m, i) =>
    K(
      m.name,
      m.label,
      m.primarySupportKind,
      KIT_SLOTS[i] ?? i + 1,
      [m.palette.primary, m.palette.ink, m.palette.surface],
      m.mood,
      m.brief,
    ),
  );
}

const MARIAGE = specsFromMetas('mariage');
const BAPTEME = specsFromMetas('bapteme');
const ANNIVERSAIRE = specsFromMetas('anniversaire');
const CEREMONIE_RELIGIEUSE = specsFromMetas('ceremonie_religieuse');
const CONFERENCE = specsFromMetas('conference');
const SEMINAIRE = specsFromMetas('seminaire');
const EVENEMENT_CULTUREL = specsFromMetas('evenement_culturel');
const SPORT = specsFromMetas('sport');
const FESTIVAL = specsFromMetas('festival');
const SPECTACLE = specsFromMetas('spectacle');

const PRESTIGE_PRIVE: S[] = [
  K('black_tie', 'Black Tie', 'invitation', 1, ['#000000', '#9D88E6', '#FFFFFF'], ['elegant', 'modern'], 'Invitation black tie · pourpre sur noir absolu'),
  K('crystal_gala', 'Crystal Gala', 'affiche', 4, ['#E0F2FE', '#0C4A6E', '#FFFFFF'], ['elegant', 'festive'], 'Affiche cristal · reflets et typographie display'),
  K('private_club', 'Private Club', 'digital', 12, ['#78350F', '#FEF3C7', '#1C1917'], ['intimate', 'elegant'], 'Pass club · seal embossé et accès VIP'),
  K('champagne_table', 'Table Champagne', 'invitation', 3, ['#FDE68A', '#92400E', '#FFFBEB'], ['festive', 'intimate'], 'Invitation dîner · flûtes et plan de table'),
  K('velvet_night', 'Velours Nocturne', 'story', 6, ['#581C87', '#F3E8FF', '#0F0F0F'], ['elegant', 'modern'], 'Story velours · pourpre profond et lumière spot'),
  K('rooftop_cocktail', 'Rooftop Cocktail', 'digital', 10, ['#F97316', '#1E293B', '#FFF7ED'], ['modern', 'festive'], 'Pass cocktail · skyline et lumière du soir'),
  K('heritage_manor', 'Manoir Héritage', 'affiche', 7, ['#44403C', '#D6D3D1', '#FAFAF9'], ['elegant', 'cultural'], 'Affiche manoir · pierre et heraldique discrète'),
  K('diamond_soiree', 'Soirée Diamant', 'invitation', 15, ['#0891B2', '#FFFFFF', '#ECFEFF'], ['elegant', 'festive'], 'Invitation diamant · facette géométrique'),
  K('exclusive_seal', 'Sceau Exclusif', 'digital', 8, ['#1A1A1A', '#8A79B2', '#F5F5F5'], ['modern', 'elegant'], 'Pass exclusif · wax seal digital'),
  K('grand_salon', 'Grand Salon', 'affiche', 2, ['#B45309', '#FFFBEB', '#292524'], ['cultural', 'elegant'], 'Affiche salon · ornements afro-européens'),
];

const FORMATION: S[] = [
  K('classroom_welcome', 'Bienvenue Classe', 'invitation', 1, ['#16A34A', '#14532D', '#F0FDF4'], ['modern', 'intimate'], 'Invitation formation · plan de cours'),
  K('skill_badge', 'Badge Compétence', 'digital', 12, ['#2563EB', '#1E3A8A', '#DBEAFE'], ['modern', 'cultural'], 'Pass apprenant · progression et QR'),
  K('master_teacher', 'Maître Formateur', 'affiche', 3, ['#92400E', '#FEF3C7', '#451A03'], ['elegant', 'cultural'], 'Affiche formation · portrait formateur'),
  K('lab_practice', 'Labo Pratique', 'story', 6, ['#0891B2', '#164E63', '#CFFAFE'], ['festive', 'modern'], 'Story labo · étapes hands-on'),
  K('diploma_path', 'Parcours Diplôme', 'billet', 10, ['#7C3AED', '#FFFFFF', '#EDE9FE'], ['elegant', 'modern'], 'Billet parcours · niveaux et accès'),
];

const NETWORKING: S[] = [
  K('connect_nodes', 'Connect Nodes', 'digital', 12, ['#8B5CF6', '#1E1B4B', '#EDE9FE'], ['modern', 'festive'], 'Pass networking · graphe connexions'),
  K('mixer_card', 'Carte Mixer', 'invitation', 1, ['#0EA5E9', '#0C4A6E', '#E0F2FE'], ['modern', 'intimate'], 'Invitation mixer · icebreakers'),
  K('founders_circle', 'Founders Circle', 'affiche', 3, ['#18181B', '#9D88E6', '#FAFAFA'], ['elegant', 'modern'], 'Affiche founders · exclusivité et pitch'),
  K('speed_meet', 'Speed Meet', 'story', 6, ['#F97316', '#431407', '#FFF7ED'], ['festive', 'modern'], 'Story speed · timer et slots'),
  K('pro_linkedin', 'Pro Link', 'digital', 8, ['#0077B5', '#FFFFFF', '#E8F4FC'], ['modern', 'cultural'], 'Pass pro · profil scan et match'),
];

/** 10 kits partagés formation + networking */
const PRO_LEARNING: S[] = [...FORMATION, ...NETWORKING];

const LANCEMENT: S[] = [
  K('reveal_countdown', 'Reveal Countdown', 'story', 6, ['#000000', '#FF006E', '#FFFFFF'], ['modern', 'festive'], 'Story reveal · countdown produit'),
  K('product_hero', 'Product Hero', 'affiche', 1, ['#6366F1', '#312E81', '#EEF2FF'], ['modern', 'elegant'], 'Affiche lancement · produit hero 3D flat'),
  K('press_pass', 'Pass Presse', 'digital', 12, ['#1E293B', '#F8FAFC', '#94A3B8'], ['modern', 'cultural'], 'Pass presse · accès backstage'),
  K('launch_invite', 'Invitation Launch', 'invitation', 3, ['#EC4899', '#831843', '#FDF2F8'], ['festive', 'modern'], 'Invitation launch · teaser et dress code'),
  K('stage_unveil', 'Scène Unveil', 'billet', 10, ['#E11D48', '#0A0A0A', '#FFF1F2'], ['festive', 'modern'], 'Billet unveil · place assise reveal'),
];

const ENTREPRISE = specsFromMetas('entreprise');

const EXPOSITION: S[] = [
  K('vernissage_night', 'Vernissage', 'invitation', 1, ['#1C1917', '#9D88E6', '#FAFAF9'], ['elegant', 'cultural'], 'Invitation vernissage · œuvre teaser'),
  K('gallery_pass', 'Pass Galerie', 'digital', 12, ['#FFFFFF', '#18181B', '#F5F5F5'], ['modern', 'elegant'], 'Pass galerie · parcours QR rooms'),
  K('artist_poster', 'Poster Artiste', 'affiche', 3, ['#DC2626', '#FEF2F2', '#450A0A'], ['cultural', 'festive'], 'Affiche artiste · œuvre plein cadre'),
  K('exhibit_story', 'Exhibit Story', 'story', 6, ['#6366F1', '#312E81', '#EEF2FF'], ['modern', 'cultural'], 'Story expo · swipe œuvres'),
  K('curator_note', 'Note Curateur', 'invitation', 8, ['#78716C', '#292524', '#FAFAF9'], ['intimate', 'elegant'], 'Invitation curator · texte éditorial'),
  K('public_ticket', 'Entrée Exposition', 'billet', 10, ['#0D9488', '#FFFFFF', '#F0FDFA'], ['modern', 'cultural'], 'Billet public · créneau horaire'),
  K('white_cube', 'White Cube', 'affiche', 4, ['#FAFAFA', '#A3A3A3', '#171717'], ['modern', 'elegant'], 'Affiche white cube · espace minimal'),
  K('street_art', 'Street Art', 'story', 2, ['#F97316', '#0A0A0A', '#FFF7ED'], ['festive', 'cultural'], 'Story street · mur et spray texture'),
  K('biennale', 'Biennale', 'affiche', 15, ['#0891B2', '#164E63', '#ECFEFF'], ['elegant', 'modern'], 'Affiche biennale · édition et pays'),
  K('sculpture_hall', 'Hall Sculpture', 'digital', 5, ['#44403C', '#D6D3D1', '#FAFAF9'], ['cultural', 'intimate'], 'Pass hall · plan 3D simplifié'),
];

const FOIRE = specsFromMetas('foire');

const SHOWCASE: S[] = [
  K('spotlight_artist', 'Spotlight', 'affiche', 1, ['#E11D48', '#0A0A0A', '#FFF1F2'], ['festive', 'modern'], 'Affiche showcase · artiste émergent'),
  K('discovery_pass', 'Pass Découverte', 'digital', 12, ['#8B5CF6', '#4C1D95', '#EDE9FE'], ['modern', 'festive'], 'Pass découverte · setlist'),
  K('industry_night', 'Industry Night', 'invitation', 3, ['#18181B', '#FAFAFA', '#737373'], ['modern', 'elegant'], 'Invitation industry · A&R'),
  K('open_mic', 'Open Mic', 'story', 6, ['#F97316', '#431407', '#FFF7ED'], ['festive', 'intimate'], 'Story open mic · micro vintage'),
  K('new_talent', 'New Talent', 'billet', 10, ['#06B6D4', '#164E63', '#CFFAFE'], ['modern', 'festive'], 'Billet talent · accès scène'),
];

const PROJECTION: S[] = [
  K('cinema_poster', 'Affiche Cinéma', 'affiche', 1, ['#0A0A0A', '#FFFFFF', '#737373'], ['modern', 'elegant'], 'Affiche cinéma · ratio film'),
  K('screening_pass', 'Pass Séance', 'billet', 10, ['#7C3AED', '#FFFFFF', '#EDE9FE'], ['modern', 'cultural'], 'Billet séance · salle et heure'),
  K('premiere_film', 'Avant-Première', 'invitation', 3, ['#9D88E6', '#1A1028', '#FDF6EC'], ['elegant', 'festive'], 'Invitation avant-première · red carpet'),
  K('director_cut', 'Director Cut', 'digital', 12, ['#1E293B', '#94A3B8', '#F8FAFC'], ['modern', 'intimate'], 'Pass director · notes exclusives'),
  K('film_story', 'Film Story', 'story', 6, ['#EF4444', '#450A0A', '#FEE2E2'], ['festive', 'modern'], 'Story film · frame 9:16'),
];

const SOIREE_PAYANTE: S[] = [
  K('club_night', 'Club Night', 'billet', 10, ['#FF006E', '#0A0A0A', '#FFF0F6'], ['festive', 'modern'], 'Billet club · dress code et DJ'),
  K('vip_table', 'Table VIP', 'digital', 12, ['#9D88E6', '#1A1028', '#FDF6EC'], ['elegant', 'festive'], 'Pass table · bouteille incluse'),
  K('neon_party_ticket', 'Néon Party', 'affiche', 6, ['#06B6D4', '#164E63', '#083344'], ['festive', 'modern'], 'Affiche néon · laser grid'),
  K('rooftop_soiree', 'Rooftop', 'story', 1, ['#F97316', '#431407', '#FFF7ED'], ['festive', 'intimate'], 'Story rooftop · skyline nuit'),
  K('latin_night', 'Latin Night', 'affiche', 2, ['#DC2626', '#FBBF24', '#1C1917'], ['cultural', 'festive'], 'Affiche latin · rythmes et danse'),
  K('white_party', 'White Party', 'invitation', 3, ['#FFFFFF', '#18181B', '#F5F5F5'], ['elegant', 'festive'], 'Invitation white · dress code blanc'),
  K('after_hours', 'After Hours', 'digital', 8, ['#6366F1', '#312E81', '#EEF2FF'], ['modern', 'festive'], 'Pass after · heure tardive'),
  K('theme_costume', 'Soirée Thème', 'affiche', 5, ['#A855F7', '#581C87', '#FAF5FF'], ['festive', 'modern'], 'Affiche thème · masque et décor'),
  K('guest_list_digital', 'Guest List', 'digital', 15, ['#18181B', '#22C55E', '#DCFCE7'], ['modern', 'intimate'], 'Pass guest list · QR door'),
  K('summer_terrace', 'Terrasse Été', 'story', 4, ['#FDE68A', '#92400E', '#FFFBEB'], ['festive', 'intimate'], 'Story terrasse · sunset drinks'),
];

const CATALOG_SPECS: Partial<Record<CreativeCategorySlug, S[]>> = {
  mariage: MARIAGE,
  bapteme: BAPTEME,
  anniversaire: ANNIVERSAIRE,
  ceremonie_religieuse: CEREMONIE_RELIGIEUSE,
  conference: CONFERENCE,
  seminaire: SEMINAIRE,
  formation: FORMATION,
  networking: NETWORKING,
  lancement: LANCEMENT,
  entreprise: ENTREPRISE,
  exposition: EXPOSITION,
  /** Concert et spectacle partagent le même pool (même mood scène live). */
  concert: SPECTACLE,
  festival: FESTIVAL,
  spectacle: SPECTACLE,
  sport: SPORT,
  foire: FOIRE,
  showcase: SHOWCASE,
  projection: PROJECTION,
  soiree_payante: SOIREE_PAYANTE,
  evenement_culturel: EVENEMENT_CULTUREL,
};

export const PRESTIGE_PRIVE_SLUGS = [
  'gala_prive',
  'diner_prive',
  'cocktail_prive',
  'gala',
] as const satisfies readonly CreativeCategorySlug[];

export const PRO_LEARNING_SLUGS = ['formation', 'networking'] as const satisfies readonly CreativeCategorySlug[];

export const EXPO_FOIRE_SLUGS = ['exposition', 'foire'] as const satisfies readonly CreativeCategorySlug[];

export const SCENE_LIVE_SLUGS = ['concert', 'festival', 'spectacle'] as const satisfies readonly CreativeCategorySlug[];

export const SHARED_UNIVERSE_SLUGS: CreativeCategorySlug[] = [
  'conference',
  'formation',
  'networking',
  'gala',
  'lancement',
  'entreprise',
  'exposition',
  'foire',
];

let prestigeTemplate: StyleKit[] | null = null;
let proLearningTemplate: StyleKit[] | null = null;
let expositionTemplate: StyleKit[] | null = null;
let foireTemplate: StyleKit[] | null = null;
let sceneLiveConcertSpectacleTemplate: StyleKit[] | null = null;
let sceneLiveFestivalTemplate: StyleKit[] | null = null;

function prestigeKits(): StyleKit[] {
  if (!prestigeTemplate) {
    prestigeTemplate = buildInvoraCatalog('gala_prive', PRESTIGE_PRIVE);
  }
  return prestigeTemplate;
}

function proLearningKits(): StyleKit[] {
  if (!proLearningTemplate) {
    proLearningTemplate = buildInvoraCatalog('formation', PRO_LEARNING);
  }
  return proLearningTemplate;
}

function expositionKits(): StyleKit[] {
  if (!expositionTemplate) {
    expositionTemplate = buildInvoraCatalog('exposition', EXPOSITION);
  }
  return expositionTemplate;
}

function foireKits(): StyleKit[] {
  if (!foireTemplate) {
    foireTemplate = buildInvoraCatalog('foire', FOIRE);
  }
  return foireTemplate;
}

function sceneLiveConcertSpectacleKits(): StyleKit[] {
  if (!sceneLiveConcertSpectacleTemplate) {
    sceneLiveConcertSpectacleTemplate = buildInvoraCatalog('spectacle', SPECTACLE);
  }
  return sceneLiveConcertSpectacleTemplate;
}

function sceneLiveFestivalKits(): StyleKit[] {
  if (!sceneLiveFestivalTemplate) {
    sceneLiveFestivalTemplate = buildInvoraCatalog('festival', FESTIVAL);
  }
  return sceneLiveFestivalTemplate;
}

function tweakUniverseLabel(kit: StyleKit, universe?: MotherCardUniverse): StyleKit {
  if (!universe || !SHARED_UNIVERSE_SLUGS.includes(kit.categorySlug)) return kit;
  const suffix = universe === 'vendre' ? ' · Billetterie' : ' · Invitation';
  if (kit.label.includes(suffix.trim())) return kit;
  return { ...kit, label: `${kit.label}${suffix}` };
}

export function invoraKitsForCategory(
  slug: CreativeCategorySlug,
  universe?: MotherCardUniverse,
): StyleKit[] {
  if ((PRESTIGE_PRIVE_SLUGS as readonly string[]).includes(slug)) {
    return cloneInvoraCatalog(slug, prestigeKits()).map((k) => tweakUniverseLabel(k, universe));
  }

  if ((PRO_LEARNING_SLUGS as readonly string[]).includes(slug)) {
    return cloneInvoraCatalog(slug, proLearningKits()).map((k) => tweakUniverseLabel(k, universe));
  }

  if (slug === 'foire') {
    return cloneInvoraCatalog(slug, foireKits()).map((k) => tweakUniverseLabel(k, universe));
  }

  if (slug === 'exposition') {
    return cloneInvoraCatalog(slug, expositionKits()).map((k) => tweakUniverseLabel(k, universe));
  }

  if ((SCENE_LIVE_SLUGS as readonly string[]).includes(slug)) {
    const template =
      slug === 'festival' ? sceneLiveFestivalKits() : sceneLiveConcertSpectacleKits();
    return cloneInvoraCatalog(slug, template).map((k) => tweakUniverseLabel(k, universe));
  }

  const specs = CATALOG_SPECS[slug];
  if (!specs?.length) return [];

  return buildInvoraCatalog(slug, specs).map((k) => tweakUniverseLabel(k, universe));
}

export function invoraCatalogSlugs(): CreativeCategorySlug[] {
  const base = Object.keys(CATALOG_SPECS) as CreativeCategorySlug[];
  return [...new Set([...base, ...PRESTIGE_PRIVE_SLUGS])];
}
