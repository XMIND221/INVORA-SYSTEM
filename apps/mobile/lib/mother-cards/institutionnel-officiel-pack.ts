import type { OfficialMotherCardMeta } from '@/lib/mother-cards/types';
import { resolveMotherCardAssetUri } from '@/lib/mother-cards/resolve-asset-uri';

/**
 * Pack officiel Mother Cards — Institutionnel & Officiel.
 * Assets + compositions bruts du ZIP INVORA digital-aura (aucun redesign).
 */
export const INSTITUTIONNEL_OFFICIEL_FAMILY_ID = 'institutionnel_officiel' as const;
export const INSTITUTIONNEL_OFFICIEL_FAMILY_LABEL = 'Institutionnel & Officiel' as const;

export type InstitutionnelOfficielCardId =
  | 'ceremonie-officielle'
  | 'inauguration'
  | 'rencontre-diplomatique'
  | 'reunion-administrative'
  | 'forum-institutionnel'
  | 'reception-officielle';

const CARD_MODULES: Record<InstitutionnelOfficielCardId, number> = {
  'ceremonie-officielle': require('@/assets/mother-cards/institutionnel-officiel/ceremonie-officielle/bg.jpg'),
  inauguration: require('@/assets/mother-cards/institutionnel-officiel/inauguration/bg.jpg'),
  'rencontre-diplomatique': require('@/assets/mother-cards/institutionnel-officiel/rencontre-diplomatique/bg.jpg'),
  'reunion-administrative': require('@/assets/mother-cards/institutionnel-officiel/reunion-administrative/bg.jpg'),
  'forum-institutionnel': require('@/assets/mother-cards/institutionnel-officiel/forum-institutionnel/bg.jpg'),
  'reception-officielle': require('@/assets/mother-cards/institutionnel-officiel/reception-officielle/bg.jpg'),
};

export const INSTITUTIONNEL_OFFICIEL_CARDS: OfficialMotherCardMeta[] = [
  {
    id: 'ceremonie-officielle',
    index: '01',
    serial: 'INV-CO-001',
    category: 'Cérémonie officielle',
    tagline: "L'ordre solennel, gravé dans le silence de la République.",
    ambiance: 'Protocol & Prestige',
    universe: 'Institutionnel. Officiel. Signature.',
    layout: 'center-stage',
    glow: '45 70% 55%',
    palette: [
      { name: 'Or protocole', value: '#D4AF37' },
      { name: 'Or chaud', value: '#E0B84A' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Encre', value: '#0A0806' },
    ],
    assetPath: 'ceremonie-officielle/bg.jpg',
    assetModule: CARD_MODULES['ceremonie-officielle'],
    institutionnel: {
      layoutId: 'ceremonie',
      accent: '#D4AF37',
      vol: 'I',
      poeticTitle: 'Le Protocole',
      subtitle: 'Protocol & Prestige',
      blurb: "L'ordre solennel, gravé dans le silence de la République.",
      motto: 'Dignitas · Honos · Respectus',
      sealLetter: 'P',
    },
  },
  {
    id: 'inauguration',
    index: '02',
    serial: 'INV-IN-001',
    category: 'Inauguration',
    tagline: "Le premier souffle. Le ruban tombe, l'horizon s'ouvre.",
    ambiance: 'Inauguration',
    universe: 'Institutionnel. Officiel. Signature.',
    layout: 'bottom-left',
    glow: '48 75% 58%',
    palette: [
      { name: 'Or ouverture', value: '#E8C45A' },
      { name: 'Or', value: '#D4AF37' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Encre', value: '#0A0806' },
    ],
    assetPath: 'inauguration/bg.jpg',
    assetModule: CARD_MODULES.inauguration,
    institutionnel: {
      layoutId: 'inauguration',
      accent: '#E8C45A',
      vol: 'II',
      poeticTitle: "L'",
      poeticItalic: 'Ouverture',
      subtitle: 'Inauguration',
      blurb: "Le premier souffle. Le ruban tombe, l'horizon s'ouvre.",
      motto: 'Initium · Visio · Futurum',
    },
  },
  {
    id: 'rencontre-diplomatique',
    index: '03',
    serial: 'INV-RD-001',
    category: 'Rencontre diplomatique',
    tagline: 'Deux nations, une parole. La paix se conjugue au présent.',
    ambiance: 'Diplomacy',
    universe: 'Institutionnel. Officiel. Signature.',
    layout: 'center-stage',
    glow: '42 45% 48%',
    palette: [
      { name: 'Bronze diplomatique', value: '#C4A06A' },
      { name: 'Or', value: '#D4AF37' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Encre', value: '#0C0A08' },
    ],
    assetPath: 'rencontre-diplomatique/bg.jpg',
    assetModule: CARD_MODULES['rencontre-diplomatique'],
    institutionnel: {
      layoutId: 'diplomatique',
      accent: '#C4A06A',
      vol: 'III',
      poeticTitle: "L'",
      poeticItalic: 'Entente',
      subtitle: 'Diplomacy',
      blurb: 'Deux nations, une parole. La paix se conjugue au présent.',
      motto: 'Pax · Concordia · Alliantia',
    },
  },
  {
    id: 'reunion-administrative',
    index: '04',
    serial: 'INV-RA-001',
    category: 'Réunion administrative',
    tagline: 'La gouvernance s\'écrit là où le silence pèse le plus.',
    ambiance: 'GOV · CONSEIL',
    universe: 'Institutionnel. Officiel. Signature.',
    layout: 'side-rail',
    glow: '40 40% 45%',
    palette: [
      { name: 'Bronze admin', value: '#B8975E' },
      { name: 'Or', value: '#D4AF37' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Encre', value: '#0A0A0C' },
    ],
    assetPath: 'reunion-administrative/bg.jpg',
    assetModule: CARD_MODULES['reunion-administrative'],
    institutionnel: {
      layoutId: 'administrative',
      accent: '#B8975E',
      vol: 'IV',
      poeticTitle: 'La ',
      poeticItalic: 'Décision',
      subtitle: 'Réunion administrative',
      blurb: 'La gouvernance s\'écrit là où le silence pèse le plus.',
      motto: 'Ordo · Lex · Auctoritas',
    },
  },
  {
    id: 'forum-institutionnel',
    index: '05',
    serial: 'INV-FI-001',
    category: 'Forum institutionnel',
    tagline: 'Les idées convergent là où les institutions se rencontrent.',
    ambiance: 'Strategic Forum',
    universe: 'Institutionnel. Officiel. Signature.',
    layout: 'lower-third',
    glow: '45 55% 52%',
    palette: [
      { name: 'Or forum', value: '#D4B05A' },
      { name: 'Or', value: '#D4AF37' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Encre', value: '#0A0806' },
    ],
    assetPath: 'forum-institutionnel/bg.jpg',
    assetModule: CARD_MODULES['forum-institutionnel'],
    institutionnel: {
      layoutId: 'forum',
      accent: '#D4B05A',
      vol: 'V',
      poeticTitle: 'Le ',
      poeticItalic: 'Dialogue',
      subtitle: 'Strategic Forum',
      blurb: 'Les idées convergent là où les institutions se rencontrent.',
      motto: 'Verbum · Strategia · Lumen',
    },
  },
  {
    id: 'reception-officielle',
    index: '06',
    serial: 'INV-RO-001',
    category: 'Réception officielle',
    tagline: "L'élégance reçoit. Le cristal salue. La nuit s'illumine.",
    ambiance: 'Reception · VI',
    universe: 'Institutionnel. Officiel. Signature.',
    layout: 'top-banner',
    glow: '48 70% 60%',
    palette: [
      { name: 'Or accueil', value: '#F0D078' },
      { name: 'Or', value: '#D4AF37' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Encre', value: '#0A0806' },
    ],
    assetPath: 'reception-officielle/bg.jpg',
    assetModule: CARD_MODULES['reception-officielle'],
    institutionnel: {
      layoutId: 'reception',
      accent: '#F0D078',
      vol: 'VI',
      poeticTitle: "L'Accueil",
      poeticItalic: undefined,
      subtitle: 'Reception · VI',
      blurb: "L'élégance reçoit. Le cristal salue. La nuit s'illumine.",
      motto: 'Gloria · Elegantia · Hospes',
      sealLetter: 'R',
    },
  },
];

export function institutionnelOfficielModule(id: InstitutionnelOfficielCardId): number {
  return CARD_MODULES[id];
}

export function institutionnelOfficielImageUri(id: InstitutionnelOfficielCardId): string {
  return resolveMotherCardAssetUri(CARD_MODULES[id]);
}

export function institutionnelOfficielCardByLabel(label: string): OfficialMotherCardMeta | undefined {
  const key = label.trim().toLowerCase();
  return INSTITUTIONNEL_OFFICIEL_CARDS.find((c) => c.category.toLowerCase() === key);
}

export function institutionnelOfficielUriByCategoryLabel(label: string): string | undefined {
  const card = institutionnelOfficielCardByLabel(label);
  return card ? institutionnelOfficielImageUri(card.id as InstitutionnelOfficielCardId) : undefined;
}

export function institutionnelOfficielFamilyImageUri(): string {
  return institutionnelOfficielImageUri('ceremonie-officielle');
}
