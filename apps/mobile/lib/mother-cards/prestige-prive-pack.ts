import type { OfficialMotherCardMeta } from '@/lib/mother-cards/types';
import { resolveMotherCardAssetUri } from '@/lib/mother-cards/resolve-asset-uri';

/**
 * Pack officiel Mother Cards — Prestige & Privé.
 * Assets + compositions bruts du ZIP INVORA prestige-digital (aucun redesign).
 */
export const PRESTIGE_PRIVE_FAMILY_ID = 'prestige_prive' as const;
export const PRESTIGE_PRIVE_FAMILY_LABEL = 'Prestige & Privé' as const;

export type PrestigePriveCardId =
  | 'gala-prive'
  | 'diner-prive'
  | 'soiree-vip'
  | 'reception-privee'
  | 'cocktail-prive'
  | 'club-prive'
  | 'rencontre-exclusive';

const CARD_MODULES: Record<PrestigePriveCardId, number> = {
  'gala-prive': require('@/assets/mother-cards/prestige-prive/gala-prive/bg.jpg'),
  'diner-prive': require('@/assets/mother-cards/prestige-prive/diner-prive/bg.jpg'),
  'soiree-vip': require('@/assets/mother-cards/prestige-prive/soiree-vip/bg.jpg'),
  'reception-privee': require('@/assets/mother-cards/prestige-prive/reception-privee/bg.jpg'),
  'cocktail-prive': require('@/assets/mother-cards/prestige-prive/cocktail-prive/bg.jpg'),
  'club-prive': require('@/assets/mother-cards/prestige-prive/club-prive/bg.jpg'),
  'rencontre-exclusive': require('@/assets/mother-cards/prestige-prive/rencontre-exclusive/bg.jpg'),
};

export const PRESTIGE_PRIVE_CARDS: OfficialMotherCardMeta[] = [
  {
    id: 'gala-prive',
    index: '01',
    serial: 'INV-GP-001',
    category: 'Gala privé',
    tagline: 'Tapis rouge · Prestige · Excellence',
    ambiance: 'ROYAL CARPET',
    universe: 'Prestige. Privé. Signature.',
    layout: 'center-stage',
    glow: '258 38% 50%',
    palette: [
      { name: 'Améthyste royale', value: '#9D88E6' },
      { name: 'Lilas', value: '#8F7FB4' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Nuit gala', value: '#0A0807' },
    ],
    assetPath: 'gala-prive/bg.jpg',
    assetModule: CARD_MODULES['gala-prive'],
    prestige: {
      variant: 'gala',
      motif: 'ROYAL CARPET',
      accent: '#9D88E6',
      overlay: 'gala',
      ctaLabel: 'Lever le rideau',
    },
  },
  {
    id: 'diner-prive',
    index: '02',
    serial: 'INV-DP-002',
    category: 'Dîner privé',
    tagline: 'Élégance · Raffinement',
    ambiance: "TABLE D'HÔTE",
    universe: 'Prestige. Privé. Signature.',
    layout: 'side-rail',
    glow: '258 36% 70%',
    palette: [
      { name: 'Cuivre table', value: '#E8A87A' },
      { name: 'Pourpre', value: '#9D88E6' },
      { name: 'Ivoire', value: '#F5EDE4' },
      { name: 'Nuit diner', value: '#120A08' },
    ],
    assetPath: 'diner-prive/bg.jpg',
    assetModule: CARD_MODULES['diner-prive'],
    prestige: {
      variant: 'diner',
      motif: "TABLE D'HÔTE",
      accent: '#E8A87A',
      overlay: 'diner',
      ctaLabel: 'Réserver',
    },
  },
  {
    id: 'soiree-vip',
    index: '03',
    serial: 'INV-VP-003',
    category: 'Soirée VIP',
    tagline: 'Luxe nocturne · Exclusivité',
    ambiance: 'AFTER MIDNIGHT',
    universe: 'Prestige. Privé. Signature.',
    layout: 'bottom-left',
    glow: '270 70% 70%',
    palette: [
      { name: 'Violet VIP', value: '#A78BFA' },
      { name: 'Pourpre flash', value: '#8B6FCB' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Nuit néon', value: '#0A0614' },
    ],
    assetPath: 'soiree-vip/bg.jpg',
    assetModule: CARD_MODULES['soiree-vip'],
    prestige: {
      variant: 'vip',
      motif: 'AFTER MIDNIGHT',
      accent: '#A78BFA',
      overlay: 'vip',
      ctaLabel: 'Entrer',
    },
  },
  {
    id: 'reception-privee',
    index: '04',
    serial: 'INV-RP-004',
    category: 'Réception privée',
    tagline: 'Invités sélectionnés',
    ambiance: 'BY INVITATION',
    universe: 'Prestige. Privé. Signature.',
    layout: 'top-banner',
    glow: '258 41% 75%',
    palette: [
      { name: 'Pourpre invitation', value: '#BCB0D8' },
      { name: 'Argent doux', value: '#B8C4C8' },
      { name: 'Ivoire', value: '#F7F2EA' },
      { name: 'Nuit réception', value: '#0C0A09' },
    ],
    assetPath: 'reception-privee/bg.jpg',
    assetModule: CARD_MODULES['reception-privee'],
    prestige: {
      variant: 'reception',
      motif: 'BY INVITATION',
      accent: '#BCB0D8',
      overlay: 'reception',
      ctaLabel: 'Confirmer',
    },
  },
  {
    id: 'cocktail-prive',
    index: '05',
    serial: 'INV-CP-005',
    category: 'Cocktail privé',
    tagline: 'Business chic · Networking premium',
    ambiance: 'SKYLINE HOUR',
    universe: 'Prestige. Privé. Signature.',
    layout: 'side-rail',
    glow: '258 30% 55%',
    palette: [
      { name: 'Pourpre skyline', value: '#7D68AD' },
      { name: 'Bleu city', value: '#4A90A4' },
      { name: 'Ivoire', value: '#F0E8D8' },
      { name: 'Nuit cocktail', value: '#080A0C' },
    ],
    assetPath: 'cocktail-prive/bg.jpg',
    assetModule: CARD_MODULES['cocktail-prive'],
    prestige: {
      variant: 'cocktail',
      motif: 'SKYLINE HOUR',
      accent: '#7D68AD',
      overlay: 'cocktail',
      ctaLabel: 'Rejoindre',
    },
  },
  {
    id: 'club-prive',
    index: '06',
    serial: 'INV-CL-006',
    category: 'Club privé',
    tagline: 'Accès réservé · Cercle fermé',
    ambiance: 'MEMBERS ONLY',
    universe: 'Prestige. Privé. Signature.',
    layout: 'center-stage',
    glow: '258 30% 40%',
    palette: [
      { name: 'Prune club', value: '#5C488C' },
      { name: 'Taupe', value: '#8B7355' },
      { name: 'Ivoire', value: '#EDE4D4' },
      { name: 'Nuit club', value: '#080604' },
    ],
    assetPath: 'club-prive/bg.jpg',
    assetModule: CARD_MODULES['club-prive'],
    prestige: {
      variant: 'club',
      motif: 'MEMBERS ONLY',
      accent: '#5C488C',
      overlay: 'club',
      ctaLabel: 'Carte',
    },
  },
  {
    id: 'rencontre-exclusive',
    index: '07',
    serial: 'INV-RE-007',
    category: 'Rencontre exclusive',
    tagline: 'Expérience rare et confidentielle',
    ambiance: 'STRICTLY CONFIDENTIAL',
    universe: 'Prestige. Privé. Signature.',
    layout: 'lower-third',
    glow: '258 28% 78%',
    palette: [
      { name: 'Ivoire sceau', value: '#C4A882' },
      { name: 'Sceau bordeaux', value: '#6B3A2A' },
      { name: 'Ivoire', value: '#F0E6D4' },
      { name: 'Nuit exclusif', value: '#0A0807' },
    ],
    assetPath: 'rencontre-exclusive/bg.jpg',
    assetModule: CARD_MODULES['rencontre-exclusive'],
    prestige: {
      variant: 'rencontre',
      motif: 'STRICTLY CONFIDENTIAL',
      accent: '#C4A882',
      overlay: 'rencontre',
      ctaLabel: 'Accéder',
    },
  },
];

export function prestigePriveModule(id: PrestigePriveCardId): number {
  return CARD_MODULES[id];
}

export function prestigePriveImageUri(id: PrestigePriveCardId): string {
  return resolveMotherCardAssetUri(CARD_MODULES[id]);
}

export function prestigePriveCardByLabel(label: string): OfficialMotherCardMeta | undefined {
  const key = label.trim().toLowerCase();
  return PRESTIGE_PRIVE_CARDS.find((c) => c.category.toLowerCase() === key);
}

export function prestigePriveUriByCategoryLabel(label: string): string | undefined {
  const card = prestigePriveCardByLabel(label);
  return card ? prestigePriveImageUri(card.id as PrestigePriveCardId) : undefined;
}

export function prestigePriveFamilyImageUri(): string {
  return prestigePriveImageUri('gala-prive');
}
