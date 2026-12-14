import type { OfficialMotherCardMeta } from '@/lib/mother-cards/types';
import { resolveMotherCardAssetUri } from '@/lib/mother-cards/resolve-asset-uri';

/**
 * Pack officiel Mother Cards — Éducation & Jeunesse.
 * Assets + compositions bruts du ZIP INVORA visual-pack (aucun redesign).
 */
export const EDUCATION_JEUNESSE_FAMILY_ID = 'education_jeunesse' as const;
export const EDUCATION_JEUNESSE_FAMILY_LABEL = 'Éducation & Jeunesse' as const;

export type EducationJeunesseCardId =
  | 'journee-culturelle'
  | 'concours'
  | 'remise-prix'
  | 'forum-etudiant'
  | 'soutenance'
  | 'conference'
  | 'portes-ouvertes';

const CARD_MODULES: Record<EducationJeunesseCardId, number> = {
  'journee-culturelle': require('@/assets/mother-cards/education-jeunesse/journee-culturelle/bg.jpg'),
  concours: require('@/assets/mother-cards/education-jeunesse/concours/bg.jpg'),
  'remise-prix': require('@/assets/mother-cards/education-jeunesse/remise-prix/bg.jpg'),
  'forum-etudiant': require('@/assets/mother-cards/education-jeunesse/forum-etudiant/bg.jpg'),
  soutenance: require('@/assets/mother-cards/education-jeunesse/soutenance/bg.jpg'),
  conference: require('@/assets/mother-cards/education-jeunesse/conference/bg.jpg'),
  'portes-ouvertes': require('@/assets/mother-cards/education-jeunesse/portes-ouvertes/bg.jpg'),
};

export const EDUCATION_JEUNESSE_CARDS: OfficialMotherCardMeta[] = [
  {
    id: 'journee-culturelle',
    index: '01',
    serial: 'INV-EJ-001',
    category: 'Journée culturelle scolaire',
    tagline: "L'âme du continent rencontre la jeunesse créative.",
    ambiance: 'Culture · Créativité · Jeunesse',
    universe: 'Éducation. Jeunesse. Prestige digital.',
    layout: 'center-stage',
    glow: '330 70% 55%',
    palette: [
      { name: 'Orange vif', value: '#FFB347' },
      { name: 'Rose jeunesse', value: '#FF5FA2' },
      { name: 'Crème', value: '#FFE8C8' },
      { name: 'Violet nuit', value: '#1A0623' },
    ],
    assetPath: 'journee-culturelle/bg.jpg',
    assetModule: CARD_MODULES['journee-culturelle'],
    education: {
      layoutId: 'journee-culturelle',
      titleLines: ['Journée', 'Culturelle', 'Scolaire'],
      dateSample: '22 · 11 · 2026',
      placeSample: 'Lycée Méridien — Cotonou',
      tone: 'dark',
    },
  },
  {
    id: 'concours',
    index: '02',
    serial: 'INV-EJ-002',
    category: 'Concours',
    tagline: 'Compétition · Mérite · Performance',
    ambiance: 'Compétition · Mérite · Performance',
    universe: 'Éducation. Jeunesse. Prestige digital.',
    layout: 'top-banner',
    glow: '190 100% 50%',
    palette: [
      { name: 'Cyan', value: '#00D4FF' },
      { name: 'Bleu arena', value: '#2952FF' },
      { name: 'Glace', value: '#B8F4FF' },
      { name: 'Nuit code', value: '#001219' },
    ],
    assetPath: 'concours/bg.jpg',
    assetModule: CARD_MODULES.concours,
    education: {
      layoutId: 'concours',
      titleLines: ['CON', 'COURS'],
      dateSample: '2026.04.12 — 09:00',
      placeSample: 'Arena Numérique · Dakar',
      tone: 'dark',
    },
  },
  {
    id: 'remise-prix',
    index: '03',
    serial: 'INV-EJ-003',
    category: 'Remise de prix',
    tagline: "Promotion d'Excellence 2026",
    ambiance: 'Victoire · Trophée · Prestige',
    universe: 'Éducation. Jeunesse. Prestige digital.',
    layout: 'center-stage',
    glow: '258 38% 50%',
    palette: [
      { name: 'Pourpre trophée', value: '#6E4EBA' },
      { name: 'Ivoire prix', value: '#F0E6C0' },
      { name: 'Lumière', value: '#FFF8E0' },
      { name: 'Ébène', value: '#0A0500' },
    ],
    assetPath: 'remise-prix/bg.jpg',
    assetModule: CARD_MODULES['remise-prix'],
    education: {
      layoutId: 'remise-prix',
      titleLines: ['Remise', 'des Prix'],
      dateSample: '07 · 06 · 2026',
      placeSample: 'Palais des Congrès',
      tone: 'dark',
    },
  },
  {
    id: 'forum-etudiant',
    index: '04',
    serial: 'INV-EJ-004',
    category: 'Forum étudiant',
    tagline: 'Le carrefour des générations qui construisent demain.',
    ambiance: 'Échanges · Avenir · Communauté',
    universe: 'Éducation. Jeunesse. Prestige digital.',
    layout: 'side-rail',
    glow: '200 90% 60%',
    palette: [
      { name: 'Cyan réseau', value: '#5BC4FF' },
      { name: 'Violet campus', value: '#8B6CFF' },
      { name: 'Menthe', value: '#D4FFE8' },
      { name: 'Nuit forum', value: '#06121F' },
    ],
    assetPath: 'forum-etudiant/bg.jpg',
    assetModule: CARD_MODULES['forum-etudiant'],
    education: {
      layoutId: 'forum-etudiant',
      titleLines: ['FORUM', 'ÉTUDIANT'],
      dateSample: '18·09·2026',
      placeSample: 'Campus UCAO — Abidjan',
      tone: 'dark',
    },
  },
  {
    id: 'soutenance',
    index: '05',
    serial: 'INV-EJ-005',
    category: 'Soutenance',
    tagline: 'Sous la présidence du Jury Académique',
    ambiance: 'Académique · Sérieux · Réussite',
    universe: 'Éducation. Jeunesse. Prestige digital.',
    layout: 'lower-third',
    glow: '35 45% 35%',
    palette: [
      { name: 'Pourpre parchemin', value: '#66558E' },
      { name: 'Sceau', value: '#8B1A1A' },
      { name: 'Ivoire', value: '#F3ECD9' },
      { name: 'Encre', value: '#1A1208' },
    ],
    assetPath: 'soutenance/bg.jpg',
    assetModule: CARD_MODULES.soutenance,
    education: {
      layoutId: 'soutenance',
      titleLines: ['Soutenance', 'de Mémoire'],
      quote: 'Sous la présidence du Jury Académique',
      dateSample: '28 Mai 2026 · 14h00',
      placeSample: 'Faculté des Sciences — Yaoundé',
      tone: 'light',
    },
  },
  {
    id: 'conference',
    index: '06',
    serial: 'INV-EJ-006',
    category: 'Conférence universitaire',
    tagline: "Repenser l'éducation à l'ère de l'IA générative",
    ambiance: 'Savoir · Expertise · Inspiration',
    universe: 'Éducation. Jeunesse. Prestige digital.',
    layout: 'bottom-left',
    glow: '280 70% 50%',
    palette: [
      { name: 'Pourpre aurora', value: '#AE98E1' },
      { name: 'Magenta', value: '#E040A0' },
      { name: 'Violet', value: '#C8A0FF' },
      { name: 'Nuit conf', value: '#070014' },
    ],
    assetPath: 'conference/bg.jpg',
    assetModule: CARD_MODULES.conference,
    education: {
      layoutId: 'conference',
      titleLines: ['Conférence', 'Universitaire'],
      quote: "Repenser l'éducation à l'ère de l'IA générative",
      dateSample: '14 · Octobre · 2026',
      placeSample: 'Amphithéâtre Houphouët',
      tone: 'dark',
    },
  },
  {
    id: 'portes-ouvertes',
    index: '07',
    serial: 'INV-EJ-007',
    category: 'Journée portes ouvertes',
    tagline: 'Franchissez le seuil de votre avenir.',
    ambiance: 'Découverte · Accueil · Orientation',
    universe: 'Éducation. Jeunesse. Prestige digital.',
    layout: 'center-stage',
    glow: '155 40% 35%',
    palette: [
      { name: 'Émeraude', value: '#3DDC97' },
      { name: 'Pourpre seuil', value: '#AE98E1' },
      { name: 'Ivoire', value: '#FFF3C4' },
      { name: 'Forêt', value: '#0A1A14' },
    ],
    assetPath: 'portes-ouvertes/bg.jpg',
    assetModule: CARD_MODULES['portes-ouvertes'],
    education: {
      layoutId: 'portes-ouvertes',
      titleLines: ['JOURNÉE', 'Portes Ouvertes'],
      quote: 'Franchissez le seuil de votre avenir.',
      dateSample: '15 · 03 · 2026',
      placeSample: '10h00 — 18h00',
      tone: 'dark',
    },
  },
];

export function educationJeunesseModule(id: EducationJeunesseCardId): number {
  return CARD_MODULES[id];
}

export function educationJeunesseImageUri(id: EducationJeunesseCardId): string {
  return resolveMotherCardAssetUri(CARD_MODULES[id]);
}

export function educationJeunesseCardByLabel(label: string): OfficialMotherCardMeta | undefined {
  const key = label.trim().toLowerCase();
  return EDUCATION_JEUNESSE_CARDS.find((c) => c.category.toLowerCase() === key);
}

export function educationJeunesseUriByCategoryLabel(label: string): string | undefined {
  const card = educationJeunesseCardByLabel(label);
  return card ? educationJeunesseImageUri(card.id as EducationJeunesseCardId) : undefined;
}

export function educationJeunesseFamilyImageUri(): string {
  return educationJeunesseImageUri('journee-culturelle');
}
