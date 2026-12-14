import type { OfficialMotherCardMeta } from '@/lib/mother-cards/types';
import { resolveMotherCardAssetUri } from '@/lib/mother-cards/resolve-asset-uri';

/**
 * Pack officiel Mother Cards — Associations & Communautés.
 * Assets + compositions bruts du ZIP INVORA afrogalactique (aucun redesign).
 */
export const ASSOCIATIONS_COMMUNAUTES_FAMILY_ID = 'associations_communautes' as const;
export const ASSOCIATIONS_COMMUNAUTES_FAMILY_LABEL = 'Associations & Communautés' as const;

export type AssociationsCommunautesCardId =
  | 'reunion-associative'
  | 'assemblee-communautaire'
  | 'rencontre-quartier'
  | 'ong'
  | 'cooperative'
  | 'reunion-membres'
  | 'evenement-caritatif';

const CARD_MODULES: Record<AssociationsCommunautesCardId, number> = {
  'reunion-associative': require('@/assets/mother-cards/associations-communautes/reunion-associative/bg.jpg'),
  'assemblee-communautaire': require('@/assets/mother-cards/associations-communautes/assemblee-communautaire/bg.jpg'),
  'rencontre-quartier': require('@/assets/mother-cards/associations-communautes/rencontre-quartier/bg.jpg'),
  ong: require('@/assets/mother-cards/associations-communautes/ong/bg.jpg'),
  cooperative: require('@/assets/mother-cards/associations-communautes/cooperative/bg.jpg'),
  'reunion-membres': require('@/assets/mother-cards/associations-communautes/reunion-membres/bg.jpg'),
  'evenement-caritatif': require('@/assets/mother-cards/associations-communautes/evenement-caritatif/bg.jpg'),
};

export const ASSOCIATIONS_COMMUNAUTES_CARDS: OfficialMotherCardMeta[] = [
  {
    id: 'reunion-associative',
    index: '01',
    serial: 'INV-AC-001',
    category: 'Réunion associative',
    tagline: "L'architecture du collectif",
    ambiance: 'Organisation & Membres',
    universe: 'Associations. Communautés. Signature.',
    layout: 'side-rail',
    glow: '258 38% 55%',
    palette: [
      { name: 'Pourpre collectif', value: '#8069B5' },
      { name: 'Bleu conseil', value: '#3D7A9A' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Nuit', value: '#0C0A12' },
    ],
    assetPath: 'reunion-associative/bg.jpg',
    assetModule: CARD_MODULES['reunion-associative'],
    community: {
      layoutId: 'editorial',
      subtitle: 'Organisation & Membres',
      essence: "L'architecture du collectif",
      accent: '#8069B5',
    },
  },
  {
    id: 'assemblee-communautaire',
    index: '02',
    serial: 'INV-AC-002',
    category: 'Assemblée communautaire',
    tagline: 'Les voix qui se lèvent',
    ambiance: 'Participation Citoyenne',
    universe: 'Associations. Communautés. Signature.',
    layout: 'top-banner',
    glow: '240 70% 55%',
    palette: [
      { name: 'Azure', value: '#4A7FD4' },
      { name: 'Pourpre', value: '#8069B5' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Nuit', value: '#0A1020' },
    ],
    assetPath: 'assemblee-communautaire/bg.jpg',
    assetModule: CARD_MODULES['assemblee-communautaire'],
    community: {
      layoutId: 'manifesto',
      subtitle: 'Participation Citoyenne',
      essence: 'Les voix qui se lèvent',
      accent: '#4A7FD4',
    },
  },
  {
    id: 'rencontre-quartier',
    index: '03',
    serial: 'INV-AC-003',
    category: 'Rencontre de quartier',
    tagline: 'La chaleur du voisin',
    ambiance: 'Proximité & Échanges',
    universe: 'Associations. Communautés. Signature.',
    layout: 'lower-third',
    glow: '258 41% 60%',
    palette: [
      { name: 'Mauve quartier', value: '#7B5FBB' },
      { name: 'Vert rue', value: '#3A8B6A' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Nuit', value: '#12100C' },
    ],
    assetPath: 'rencontre-quartier/bg.jpg',
    assetModule: CARD_MODULES['rencontre-quartier'],
    community: {
      layoutId: 'postcard',
      subtitle: 'Proximité & Échanges',
      essence: 'La chaleur du voisin',
      accent: '#E07A3A',
    },
  },
  {
    id: 'ong',
    index: '04',
    serial: 'INV-AC-004',
    category: 'ONG',
    tagline: 'Le monde entre nos mains',
    ambiance: 'Impact Humanitaire',
    universe: 'Associations. Communautés. Signature.',
    layout: 'center-stage',
    glow: '240 70% 55%',
    palette: [
      { name: 'Azure impact', value: '#2E8BFF' },
      { name: 'Pourpre', value: '#886EC4' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Nuit', value: '#0A1220' },
    ],
    assetPath: 'ong/bg.jpg',
    assetModule: CARD_MODULES.ong,
    community: {
      layoutId: 'globe',
      subtitle: 'Impact Humanitaire',
      essence: 'Le monde entre nos mains',
      accent: '#2E8BFF',
    },
  },
  {
    id: 'cooperative',
    index: '05',
    serial: 'INV-AC-005',
    category: 'Coopérative',
    tagline: 'Les mains qui bâtissent',
    ambiance: 'Travail Collectif',
    universe: 'Associations. Communautés. Signature.',
    layout: 'top-banner',
    glow: '155 55% 45%',
    palette: [
      { name: 'Émeraude', value: '#2DB87A' },
      { name: 'Pourpre', value: '#8069B5' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Nuit', value: '#0A1410' },
    ],
    assetPath: 'cooperative/bg.jpg',
    assetModule: CARD_MODULES.cooperative,
    community: {
      layoutId: 'blueprint',
      subtitle: 'Travail Collectif',
      essence: 'Les mains qui bâtissent',
      accent: '#2DB87A',
    },
  },
  {
    id: 'reunion-membres',
    index: '06',
    serial: 'INV-AC-006',
    category: 'Réunion de membres',
    tagline: 'Le cercle des fidèles',
    ambiance: 'Vie Associative',
    universe: 'Associations. Communautés. Signature.',
    layout: 'center-stage',
    glow: '270 70% 55%',
    palette: [
      { name: 'Violet membre', value: '#7C5CF0' },
      { name: 'Pourpre', value: '#8069B5' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Nuit', value: '#100A1A' },
    ],
    assetPath: 'reunion-membres/bg.jpg',
    assetModule: CARD_MODULES['reunion-membres'],
    community: {
      layoutId: 'stamp',
      subtitle: 'Vie Associative',
      essence: 'Le cercle des fidèles',
      accent: '#7C5CF0',
    },
  },
  {
    id: 'evenement-caritatif',
    index: '07',
    serial: 'INV-AC-007',
    category: 'Événement caritatif',
    tagline: "Donner, c'est éclairer",
    ambiance: 'Générosité & Soutien',
    universe: 'Associations. Communautés. Signature.',
    layout: 'lower-third',
    glow: '15 75% 58%',
    palette: [
      { name: 'Rose don', value: '#E85A4F' },
      { name: 'Pourpre', value: '#8069B5' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Nuit', value: '#140A0A' },
    ],
    assetPath: 'evenement-caritatif/bg.jpg',
    assetModule: CARD_MODULES['evenement-caritatif'],
    community: {
      layoutId: 'ribbon',
      subtitle: 'Générosité & Soutien',
      essence: "Donner, c'est éclairer",
      accent: '#E85A4F',
    },
  },
];

export function associationsCommunautesModule(id: AssociationsCommunautesCardId): number {
  return CARD_MODULES[id];
}

export function associationsCommunautesImageUri(id: AssociationsCommunautesCardId): string {
  return resolveMotherCardAssetUri(CARD_MODULES[id]);
}

export function associationsCommunautesCardByLabel(
  label: string,
): OfficialMotherCardMeta | undefined {
  const key = label.trim().toLowerCase();
  return ASSOCIATIONS_COMMUNAUTES_CARDS.find((c) => c.category.toLowerCase() === key);
}

export function associationsCommunautesUriByCategoryLabel(label: string): string | undefined {
  const card = associationsCommunautesCardByLabel(label);
  return card
    ? associationsCommunautesImageUri(card.id as AssociationsCommunautesCardId)
    : undefined;
}

export function associationsCommunautesFamilyImageUri(): string {
  return associationsCommunautesImageUri('reunion-associative');
}
