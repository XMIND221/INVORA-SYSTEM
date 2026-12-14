import type { OfficialMotherCardMeta } from '@/lib/mother-cards/types';
import { resolveMotherCardAssetUri } from '@/lib/mother-cards/resolve-asset-uri';

/**
 * Pack officiel Mother Cards — Culture & Tradition.
 * Assets + compositions bruts du ZIP INVORA heritage (aucun redesign).
 */
export const CULTURE_TRADITION_FAMILY_ID = 'culture_tradition' as const;
export const CULTURE_TRADITION_FAMILY_LABEL = 'Culture & Tradition' as const;

export type CultureTraditionCardId =
  | 'ceremonie-traditionnelle'
  | 'festival-prive'
  | 'soiree-culturelle'
  | 'rencontre-ressortissants'
  | 'journee-patrimoine'
  | 'evenement-coutumier';

const CARD_MODULES: Record<CultureTraditionCardId, number> = {
  'ceremonie-traditionnelle': require('@/assets/mother-cards/culture-tradition/ceremonie-traditionnelle/bg.jpg'),
  'festival-prive': require('@/assets/mother-cards/culture-tradition/festival-prive/bg.jpg'),
  'soiree-culturelle': require('@/assets/mother-cards/culture-tradition/soiree-culturelle/bg.jpg'),
  'rencontre-ressortissants': require('@/assets/mother-cards/culture-tradition/rencontre-ressortissants/bg.jpg'),
  'journee-patrimoine': require('@/assets/mother-cards/culture-tradition/journee-patrimoine/bg.jpg'),
  'evenement-coutumier': require('@/assets/mother-cards/culture-tradition/evenement-coutumier/bg.jpg'),
};

export const CULTURE_TRADITION_CARDS: OfficialMotherCardMeta[] = [
  {
    id: 'ceremonie-traditionnelle',
    index: '01',
    serial: 'INV-CT-001',
    category: 'Cérémonie traditionnelle',
    tagline: 'Le serment des anciens',
    ambiance: 'Valeurs ancestrales',
    universe: 'Héritage. Tradition. Prestige culturel.',
    layout: 'bottom-left',
    glow: '35 55% 55%',
    palette: [
      { name: 'Pourpre ancestral', value: '#8069B5' },
      { name: 'Rouge sacré', value: '#8B1E1E' },
      { name: 'Ivoire', value: '#F5E6C8' },
      { name: 'Brun', value: '#1A0F08' },
    ],
    assetPath: 'ceremonie-traditionnelle/bg.jpg',
    assetModule: CARD_MODULES['ceremonie-traditionnelle'],
    heritage: {
      subtitle: 'Valeurs Ancestrales',
      titleLines: ['Cérémonie', 'Traditionnelle'],
      dateSample: 'XII · MMXXVI',
      placeSample: 'Grande Cour · Bouaké',
      motif: 'adinkra',
      border: 'double',
      colors: { bg: '#1A0F08', ink: '#F5E6C8', gold: '#8069B5', accent: '#8B1E1E' },
    },
  },
  {
    id: 'festival-prive',
    index: '02',
    serial: 'INV-CT-002',
    category: 'Festival privé',
    tagline: 'Culture Premium',
    ambiance: 'Sur invitation',
    universe: 'Héritage. Tradition. Prestige culturel.',
    layout: 'top-banner',
    glow: '270 40% 40%',
    palette: [
      { name: 'Pourpre kente', value: '#886EC4' },
      { name: 'Pourpre roi', value: '#5B2C8A' },
      { name: 'Ivoire', value: '#EDE4D3' },
      { name: 'Nuit', value: '#0A0A12' },
    ],
    assetPath: 'festival-prive/bg.jpg',
    assetModule: CARD_MODULES['festival-prive'],
    heritage: {
      subtitle: 'Sur Invitation',
      titleLines: ['Festival', 'Privé'],
      dateSample: 'III · MMXXVI',
      placeSample: 'Domaine Akwaba',
      motif: 'kente',
      border: 'single',
      colors: { bg: '#0A0A12', ink: '#EDE4D3', gold: '#886EC4', accent: '#5B2C8A' },
    },
  },
  {
    id: 'soiree-culturelle',
    index: '03',
    serial: 'INV-CT-003',
    category: 'Soirée culturelle',
    tagline: "L'âme en mouvement",
    ambiance: 'Art & expression',
    universe: 'Héritage. Tradition. Prestige culturel.',
    layout: 'center-stage',
    glow: '330 55% 45%',
    palette: [
      { name: 'Pourpre scène', value: '#9782C7' },
      { name: 'Magenta scène', value: '#C23A6B' },
      { name: 'Ivoire', value: '#F0E9DC' },
      { name: 'Nuit arts', value: '#120A18' },
    ],
    assetPath: 'soiree-culturelle/bg.jpg',
    assetModule: CARD_MODULES['soiree-culturelle'],
    heritage: {
      subtitle: 'Art & Expression',
      titleLines: ['Soirée', 'Culturelle'],
      dateSample: 'XXI · MMXXVI',
      placeSample: 'Palais des Arts',
      motif: 'mask',
      border: 'none',
      colors: { bg: '#120A18', ink: '#F0E9DC', gold: '#9782C7', accent: '#C23A6B' },
    },
  },
  {
    id: 'rencontre-ressortissants',
    index: '04',
    serial: 'INV-CT-004',
    category: 'Rencontre des ressortissants',
    tagline: 'Les fils du pays',
    ambiance: 'Communauté & origine',
    universe: 'Héritage. Tradition. Prestige culturel.',
    layout: 'side-rail',
    glow: '150 45% 30%',
    palette: [
      { name: 'Pourpre diaspora', value: '#75639F' },
      { name: 'Vert terre', value: '#1F7A4D' },
      { name: 'Ivoire', value: '#E8E4D0' },
      { name: 'Forêt', value: '#0A1410' },
    ],
    assetPath: 'rencontre-ressortissants/bg.jpg',
    assetModule: CARD_MODULES['rencontre-ressortissants'],
    heritage: {
      subtitle: 'Communauté & Origine',
      titleLines: ['Rencontre', 'des Ressortissants'],
      dateSample: 'VII · MMXXVI',
      placeSample: 'Cercle Diaspora',
      motif: 'calabash',
      border: 'dashed',
      colors: { bg: '#0A1410', ink: '#E8E4D0', gold: '#75639F', accent: '#1F7A4D' },
    },
  },
  {
    id: 'journee-patrimoine',
    index: '05',
    serial: 'INV-CT-005',
    category: 'Journée du patrimoine',
    tagline: 'Ce que nous portons',
    ambiance: 'Mémoire collective',
    universe: 'Héritage. Tradition. Prestige culturel.',
    layout: 'lower-third',
    glow: '30 40% 40%',
    palette: [
      { name: 'Pourpre bogolan', value: '#7059A5' },
      { name: 'Terre', value: '#6B3F1F' },
      { name: 'Ivoire', value: '#EFE2C8' },
      { name: 'Ombre', value: '#120A08' },
    ],
    assetPath: 'journee-patrimoine/bg.jpg',
    assetModule: CARD_MODULES['journee-patrimoine'],
    heritage: {
      subtitle: 'Mémoire Collective',
      titleLines: ['Journée du', 'Patrimoine'],
      dateSample: 'XV · MMXXVI',
      placeSample: 'Musée National',
      motif: 'bogolan',
      border: 'single',
      colors: { bg: '#120A08', ink: '#EFE2C8', gold: '#C4843A', accent: '#6B3F1F' },
    },
  },
  {
    id: 'evenement-coutumier',
    index: '06',
    serial: 'INV-CT-006',
    category: 'Événement coutumier',
    tagline: "L'ordre des choses",
    ambiance: 'Tradition & usages',
    universe: 'Héritage. Tradition. Prestige culturel.',
    layout: 'bottom-left',
    glow: '10 60% 40%',
    palette: [
      { name: 'Pourpre trône', value: '#745CAD' },
      { name: 'Rouge coutume', value: '#9A1C14' },
      { name: 'Ivoire', value: '#F4E3C4' },
      { name: 'Ébène', value: '#0F0807' },
    ],
    assetPath: 'evenement-coutumier/bg.jpg',
    assetModule: CARD_MODULES['evenement-coutumier'],
    heritage: {
      subtitle: 'Tradition & Usages',
      titleLines: ['Événement', 'Coutumier'],
      dateSample: 'IX · MMXXVI',
      placeSample: 'Cour Royale',
      motif: 'adinkra',
      border: 'double',
      colors: { bg: '#0F0807', ink: '#F4E3C4', gold: '#745CAD', accent: '#9A1C14' },
    },
  },
];

export function cultureTraditionModule(id: CultureTraditionCardId): number {
  return CARD_MODULES[id];
}

export function cultureTraditionImageUri(id: CultureTraditionCardId): string {
  return resolveMotherCardAssetUri(CARD_MODULES[id]);
}

export function cultureTraditionCardByLabel(label: string): OfficialMotherCardMeta | undefined {
  const key = label.trim().toLowerCase();
  return CULTURE_TRADITION_CARDS.find((c) => c.category.toLowerCase() === key);
}

export function cultureTraditionUriByCategoryLabel(label: string): string | undefined {
  const card = cultureTraditionCardByLabel(label);
  return card ? cultureTraditionImageUri(card.id as CultureTraditionCardId) : undefined;
}

export function cultureTraditionFamilyImageUri(): string {
  return cultureTraditionImageUri('ceremonie-traditionnelle');
}
