import type { OfficialMotherCardMeta } from '@/lib/mother-cards/types';
import { resolveMotherCardAssetUri } from '@/lib/mother-cards/resolve-asset-uri';

/**
 * Pack officiel Mother Cards — Religion & Spiritualité.
 * Assets + compositions bruts du ZIP INVORA divine-mother-cards (aucun redesign).
 */
export const RELIGION_SPIRITUALITE_FAMILY_ID = 'religion_spiritualite' as const;
export const RELIGION_SPIRITUALITE_FAMILY_LABEL = 'Religion & Spiritualité' as const;

export type ReligionSpiritualiteCardId =
  | 'ceremonie-religieuse'
  | 'conference-religieuse'
  | 'veillee-de-prieres'
  | 'retraite-spirituelle'
  | 'mawlid'
  | 'iftar'
  | 'journee-religieuse'
  | 'rencontre-communautaire';

const CARD_MODULES: Record<ReligionSpiritualiteCardId, number> = {
  'ceremonie-religieuse': require('@/assets/mother-cards/religion-spiritualite/ceremonie-religieuse/bg.jpg'),
  'conference-religieuse': require('@/assets/mother-cards/religion-spiritualite/conference-religieuse/bg.jpg'),
  'veillee-de-prieres': require('@/assets/mother-cards/religion-spiritualite/veillee-de-prieres/bg.jpg'),
  'retraite-spirituelle': require('@/assets/mother-cards/religion-spiritualite/retraite-spirituelle/bg.jpg'),
  mawlid: require('@/assets/mother-cards/religion-spiritualite/mawlid/bg.jpg'),
  iftar: require('@/assets/mother-cards/religion-spiritualite/iftar/bg.jpg'),
  'journee-religieuse': require('@/assets/mother-cards/religion-spiritualite/journee-religieuse/bg.jpg'),
  'rencontre-communautaire': require('@/assets/mother-cards/religion-spiritualite/rencontre-communautaire/bg.jpg'),
};

export const RELIGION_SPIRITUALITE_CARDS: OfficialMotherCardMeta[] = [
  {
    id: 'ceremonie-religieuse',
    index: '01',
    serial: 'INV-RS-001',
    category: 'Cérémonie religieuse',
    tagline: 'La lumière qui descend sur le sanctuaire.',
    ambiance: "Solennelle, sacrée, baignée de pourpre liturgique.",
    universe: 'Religion. Spiritualité. Signature.',
    layout: 'bottom-left',
    glow: '258 30% 55%',
    palette: [
      { name: 'Ivoire liturgique', value: '#F4E5C2' },
      { name: 'Pourpre sacré', value: '#7D68AD' },
      { name: 'Prune', value: '#3E315C' },
      { name: 'Ombre', value: '#1B120A' },
    ],
    assetPath: 'ceremonie-religieuse/bg.jpg',
    assetModule: CARD_MODULES['ceremonie-religieuse'],
    religion: {
      layoutId: 'shaft-bottom',
      accent: '#7D68AD',
      tagline: 'La lumière qui descend sur le sanctuaire.',
      identity: 'Cathédrale · Vitraux · Faisceaux divins · Cierges',
    },
  },
  {
    id: 'conference-religieuse',
    index: '02',
    serial: 'INV-RS-002',
    category: 'Conférence religieuse',
    tagline: 'Une parole, une nef, mille auditeurs.',
    ambiance: 'Cinématographique, magistrale, contemplative.',
    universe: 'Religion. Spiritualité. Signature.',
    layout: 'side-rail',
    glow: '35 50% 50%',
    palette: [
      { name: 'Mauve', value: '#9583C0' },
      { name: 'Terre', value: '#7A4A1E' },
      { name: 'Nuit', value: '#2A1A10' },
      { name: 'Encre', value: '#0B0604' },
    ],
    assetPath: 'conference-religieuse/bg.jpg',
    assetModule: CARD_MODULES['conference-religieuse'],
    religion: {
      layoutId: 'stage-top-left',
      accent: '#D9A86A',
      tagline: 'Une parole, une nef, mille auditeurs.',
      identity: 'Scène monumentale · Faisceau unique · Audience en silhouette',
    },
  },
  {
    id: 'veillee-de-prieres',
    index: '03',
    serial: 'INV-RS-003',
    category: 'Veillée de prières',
    tagline: 'Mille flammes pour une seule prière.',
    ambiance: 'Intime, nocturne, recueillie.',
    universe: 'Religion. Spiritualité. Signature.',
    layout: 'lower-third',
    glow: '28 90% 60%',
    palette: [
      { name: 'Flamme', value: '#FFB36B' },
      { name: 'Braise', value: '#C2541C' },
      { name: 'Nuit bleue', value: '#1A2A4A' },
      { name: 'Obscur', value: '#06091A' },
    ],
    assetPath: 'veillee-de-prieres/bg.jpg',
    assetModule: CARD_MODULES['veillee-de-prieres'],
    religion: {
      layoutId: 'candle-corner',
      accent: '#FFB36B',
      tagline: 'Mille flammes pour une seule prière.',
      identity: 'Cierges tenus · Braises flottantes · Bokeh ambré',
    },
  },
  {
    id: 'retraite-spirituelle',
    index: '04',
    serial: 'INV-RS-004',
    category: 'Retraite spirituelle',
    tagline: 'Le chemin se trouve dans le silence.',
    ambiance: 'Sereine, brumeuse, contemplative, aérienne.',
    universe: 'Religion. Spiritualité. Signature.',
    layout: 'top-banner',
    glow: '258 16% 70%',
    palette: [
      { name: 'Lin', value: '#F2E8D5' },
      { name: 'Pierre', value: '#BBB3CD' },
      { name: 'Sauge', value: '#A8BBA0' },
      { name: 'Brume', value: '#5A6E66' },
    ],
    assetPath: 'retraite-spirituelle/bg.jpg',
    assetModule: CARD_MODULES['retraite-spirituelle'],
    religion: {
      layoutId: 'horizon-top',
      accent: '#5A6E66',
      tagline: 'Le chemin se trouve dans le silence.',
      identity: 'Montagnes · Brume pastel · Robe blanche · Sentier de pierre',
    },
  },
  {
    id: 'mawlid',
    index: '05',
    serial: 'INV-RS-005',
    category: 'Mawlid',
    tagline: 'Sous le croissant, la célébration de la lumière.',
    ambiance: 'Noble, ornementale, festive, profondément sacrée.',
    universe: 'Religion. Spiritualité. Signature.',
    layout: 'side-rail',
    glow: '258 33% 50%',
    palette: [
      { name: 'Émeraude', value: '#0E3B2C' },
      { name: 'Vert sacré', value: '#1F6A4A' },
      { name: 'Pourpre', value: '#7B63B4' },
      { name: 'Ivoire', value: '#C1B4E1' },
    ],
    assetPath: 'mawlid/bg.jpg',
    assetModule: CARD_MODULES.mawlid,
    religion: {
      layoutId: 'lantern-side',
      accent: '#7B63B4',
      tagline: 'Sous le croissant, la célébration de la lumière.',
      identity: 'Coupoles · Arabesques · Lanternes · Croissant lunaire',
    },
  },
  {
    id: 'iftar',
    index: '06',
    serial: 'INV-RS-006',
    category: 'Iftar',
    tagline: 'Au coucher du soleil, la table se rassemble.',
    ambiance: 'Chaleureuse, intime, lumineuse, hospitalière.',
    universe: 'Religion. Spiritualité. Signature.',
    layout: 'center-stage',
    glow: '32 70% 55%',
    palette: [
      { name: 'Coucher', value: '#F4C27A' },
      { name: 'Cuivre', value: '#C46B3A' },
      { name: 'Terre', value: '#7A2E16' },
      { name: 'Nuit', value: '#2A1109' },
    ],
    assetPath: 'iftar/bg.jpg',
    assetModule: CARD_MODULES.iftar,
    religion: {
      layoutId: 'table-split',
      accent: '#F4C27A',
      tagline: 'Au coucher du soleil, la table se rassemble.',
      identity: 'Table longue · Dattes & figues · Lanterne cuivre · Coucher de soleil',
    },
  },
  {
    id: 'journee-religieuse',
    index: '07',
    serial: 'INV-RS-007',
    category: 'Journée religieuse',
    tagline: 'La communauté en blanc, sous la lumière du jour.',
    ambiance: 'Lumineuse, pure, joyeuse, fédératrice.',
    universe: 'Religion. Spiritualité. Signature.',
    layout: 'top-banner',
    glow: '200 20% 90%',
    palette: [
      { name: 'Blanc', value: '#FFFFFF' },
      { name: 'Ciel', value: '#EAF1F7' },
      { name: 'Sauge', value: '#BFD4CE' },
      { name: 'Sable', value: '#F2D9A8' },
    ],
    assetPath: 'journee-religieuse/bg.jpg',
    assetModule: CARD_MODULES['journee-religieuse'],
    religion: {
      layoutId: 'sky-banner',
      accent: '#BFD4CE',
      tagline: 'La communauté en blanc, sous la lumière du jour.',
      identity: 'Tenues blanches · Lens flare · Feuillage · Ciel clair',
    },
  },
  {
    id: 'rencontre-communautaire',
    index: '08',
    serial: 'INV-RS-008',
    category: 'Rencontre communautaire',
    tagline: 'Le cercle qui relie, la chaleur qui rassemble.',
    ambiance: 'Fraternelle, feutrée, bronze et bourgogne.',
    universe: 'Religion. Spiritualité. Signature.',
    layout: 'center-stage',
    glow: '25 55% 55%',
    palette: [
      { name: 'Prune', value: '#AE9FD1' },
      { name: 'Cuivre', value: '#A8521A' },
      { name: 'Bourgogne', value: '#5C1A28' },
      { name: 'Nuit', value: '#1A0A0E' },
    ],
    assetPath: 'rencontre-communautaire/bg.jpg',
    assetModule: CARD_MODULES['rencontre-communautaire'],
    religion: {
      layoutId: 'circle-center',
      accent: '#E6B98A',
      tagline: 'Le cercle qui relie, la chaleur qui rassemble.',
      identity: "Cercle vu d'en haut · Suspensions chaudes · Sanctuaire moderne",
    },
  },
];

export function religionSpiritualiteModule(id: ReligionSpiritualiteCardId): number {
  return CARD_MODULES[id];
}

export function religionSpiritualiteImageUri(id: ReligionSpiritualiteCardId): string {
  return resolveMotherCardAssetUri(CARD_MODULES[id]);
}

export function religionSpiritualiteCardByLabel(label: string): OfficialMotherCardMeta | undefined {
  const key = label.trim().toLowerCase();
  return RELIGION_SPIRITUALITE_CARDS.find((c) => c.category.toLowerCase() === key);
}

export function religionSpiritualiteUriByCategoryLabel(label: string): string | undefined {
  const card = religionSpiritualiteCardByLabel(label);
  return card ? religionSpiritualiteImageUri(card.id as ReligionSpiritualiteCardId) : undefined;
}

export function religionSpiritualiteFamilyImageUri(): string {
  return religionSpiritualiteImageUri('ceremonie-religieuse');
}
