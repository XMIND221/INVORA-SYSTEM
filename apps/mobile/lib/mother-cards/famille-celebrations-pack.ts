import type { OfficialMotherCardLayout, OfficialMotherCardMeta } from '@/lib/mother-cards/types';
import { resolveMotherCardAssetUri } from '@/lib/mother-cards/resolve-asset-uri';

/**
 * Pack officiel Mother Cards — Famille & Célébrations.
 * Assets bruts du ZIP INVORA (aucun redesign).
 */
export const FAMILLE_CELEBRATIONS_FAMILY_ID = 'famille_ceremonies' as const;
export const FAMILLE_CELEBRATIONS_FAMILY_LABEL = 'Famille & Célébrations' as const;

export type FamilleCelebrationsCardId =
  | 'mariage'
  | 'bapteme'
  | 'anniversaire'
  | 'baby-shower'
  | 'communion';

/** @deprecated Prefer OfficialMotherCardLayout */
export type FamilleCelebrationsCardLayout = OfficialMotherCardLayout;
/** @deprecated Prefer OfficialMotherCardMeta */
export type FamilleCelebrationsCardMeta = OfficialMotherCardMeta;

/** Modules Metro — fichiers JPG officiels (non modifiés). */
const CARD_MODULES: Record<FamilleCelebrationsCardId, number> = {
  mariage: require('@/assets/mother-cards/famille-celebrations/mariage/mother-mariage.jpg'),
  bapteme: require('@/assets/mother-cards/famille-celebrations/bapteme/mother-bapteme.jpg'),
  anniversaire: require('@/assets/mother-cards/famille-celebrations/anniversaire/mother-anniversaire.jpg'),
  'baby-shower': require('@/assets/mother-cards/famille-celebrations/baby-shower/mother-babyshower.jpg'),
  communion: require('@/assets/mother-cards/famille-celebrations/communion/mother-communion.jpg'),
};

export const FAMILLE_CELEBRATIONS_CARDS: FamilleCelebrationsCardMeta[] = [
  {
    id: 'mariage',
    index: '01',
    serial: 'INV-MR-001',
    category: 'Mariage',
    tagline: "L'union, l'éternité, la promesse",
    ambiance: 'Romance royale & pourpre chaleureux',
    universe:
      "Lumière d'lumière du soir, soie drapée, élégance haute couture. L'amour comme cérémonie d'apparat.",
    layout: 'bottom-left',
    glow: '30 70% 58%',
    palette: [
      { name: 'Pourpre impérial', value: '#7C67AD' },
      { name: 'Lilas', value: '#BDB2D8' },
      { name: 'Ivoire', value: '#F5ECD8' },
      { name: 'Brun noble', value: '#2A1A12' },
    ],
    assetPath: 'mariage/mother-mariage.jpg',
    assetModule: CARD_MODULES.mariage,
  },
  {
    id: 'bapteme',
    index: '02',
    serial: 'INV-BP-001',
    category: 'Baptême',
    tagline: 'La pureté, la bénédiction, le commencement',
    ambiance: 'Sacré, céleste & lumineux',
    universe:
      "Lumière diffuse de cathédrale, blanc immaculé et bleu céleste. La tendresse d'un premier souffle béni.",
    layout: 'top-banner',
    glow: '215 55% 62%',
    palette: [
      { name: 'Bleu baptême', value: '#6B9BC3' },
      { name: 'Pourpre doux', value: '#9382BC' },
      { name: 'Lin sacré', value: '#F7F4EE' },
      { name: 'Nuit douce', value: '#1A2430' },
    ],
    assetPath: 'bapteme/mother-bapteme.jpg',
    assetModule: CARD_MODULES.bapteme,
  },
  {
    id: 'anniversaire',
    index: '03',
    serial: 'INV-AN-001',
    category: 'Anniversaire',
    tagline: "La joie, l'éclat, la célébration",
    ambiance: 'Glamour nocturne & étincelles lavande',
    universe:
      "Noir profond, confettis lavande en suspension, lumières scintillantes. L'énergie d'une nuit de fête haut de gamme.",
    layout: 'center-stage',
    glow: '258 47% 55%',
    palette: [
      { name: 'Pourpre vif', value: '#6E4DBB' },
      { name: 'Rose confetti', value: '#FF5C7A' },
      { name: 'Lilas', value: '#E6DFF6' },
      { name: 'Nuit fête', value: '#120E0A' },
    ],
    assetPath: 'anniversaire/mother-anniversaire.jpg',
    assetModule: CARD_MODULES.anniversaire,
  },
  {
    id: 'baby-shower',
    index: '04',
    serial: 'INV-BS-001',
    category: 'Baby Shower',
    tagline: "L'attente, la douceur, la vie naissante",
    ambiance: 'Tendresse pastel & lumière feutrée',
    universe:
      'Soie blush et crème, pampas et fleurs séchées, lumière éthérée. La beauté délicate de la maternité.',
    layout: 'side-rail',
    glow: '20 60% 70%',
    palette: [
      { name: 'Blush', value: '#E8A090' },
      { name: 'Ciel poupon', value: '#7EB8C9' },
      { name: 'Crème', value: '#F6EDE4' },
      { name: 'Ombre tendre', value: '#2A2220' },
    ],
    assetPath: 'baby-shower/mother-babyshower.jpg',
    assetModule: CARD_MODULES['baby-shower'],
  },
  {
    id: 'communion',
    index: '05',
    serial: 'INV-CM-001',
    category: 'Communion',
    tagline: 'La foi, la lumière, la transmission',
    ambiance: 'Recueillement noble & pourpre chaud',
    universe:
      "Rayons de lumière sacrée, blanc crème, flamme de bougie. La solennité lumineuse d'un passage spirituel.",
    layout: 'lower-third',
    glow: '258 28% 66%',
    palette: [
      { name: 'Pourpre liturgique', value: '#8372AC' },
      { name: 'Olive douce', value: '#8B9A7A' },
      { name: 'Blanc crème', value: '#F4F0E6' },
      { name: 'Pierre', value: '#1E1C18' },
    ],
    assetPath: 'communion/mother-communion.jpg',
    assetModule: CARD_MODULES.communion,
  },
];

export function familleCelebrationsModule(id: FamilleCelebrationsCardId): number {
  return CARD_MODULES[id];
}

/** URI exploitable par Image source={{ uri }} (Metro / web). */
export function familleCelebrationsImageUri(id: FamilleCelebrationsCardId): string {
  return resolveMotherCardAssetUri(CARD_MODULES[id]);
}

export function familleCelebrationsCardByLabel(
  label: string,
): OfficialMotherCardMeta | undefined {
  const key = label.trim().toLowerCase();
  return FAMILLE_CELEBRATIONS_CARDS.find((c) => c.category.toLowerCase() === key);
}

export function familleCelebrationsUriByCategoryLabel(label: string): string | undefined {
  const card = familleCelebrationsCardByLabel(label);
  return card ? familleCelebrationsImageUri(card.id as FamilleCelebrationsCardId) : undefined;
}

/** Hero famille — Mother Card Mariage (carte signature de la famille). */
export function familleCelebrationsFamilyImageUri(): string {
  return familleCelebrationsImageUri('mariage');
}
