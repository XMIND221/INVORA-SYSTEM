import type { OfficialMotherCardMeta } from '@/lib/mother-cards/types';
import { resolveMotherCardAssetUri } from '@/lib/mother-cards/resolve-asset-uri';

/**
 * Pack officiel Mother Cards — Business & Professionnel.
 * Assets + compositions bruts du ZIP INVORA signature-cards (aucun redesign).
 */
export const BUSINESS_PROFESSIONNEL_FAMILY_ID = 'business_pro' as const;
export const BUSINESS_PROFESSIONNEL_FAMILY_LABEL = 'Business & Professionnel' as const;

export type BusinessProfessionnelCardId =
  | 'business-professionnel'
  | 'evenement-entreprise'
  | 'seminaire'
  | 'conference-professionnelle'
  | 'formation'
  | 'atelier-professionnel'
  | 'networking'
  | 'reunion-vip'
  | 'assemblee-generale';

const CARD_MODULES: Record<BusinessProfessionnelCardId, number> = {
  'business-professionnel': require('@/assets/mother-cards/business-professionnel/business-professionnel/bg.jpg'),
  'evenement-entreprise': require('@/assets/mother-cards/business-professionnel/evenement-entreprise/bg.jpg'),
  seminaire: require('@/assets/mother-cards/business-professionnel/seminaire/bg.jpg'),
  'conference-professionnelle': require('@/assets/mother-cards/business-professionnel/conference-professionnelle/bg.jpg'),
  formation: require('@/assets/mother-cards/business-professionnel/formation/bg.jpg'),
  'atelier-professionnel': require('@/assets/mother-cards/business-professionnel/atelier-professionnel/bg.jpg'),
  networking: require('@/assets/mother-cards/business-professionnel/networking/bg.jpg'),
  'reunion-vip': require('@/assets/mother-cards/business-professionnel/reunion-vip/bg.jpg'),
  'assemblee-generale': require('@/assets/mother-cards/business-professionnel/assemblee-generale/bg.jpg'),
};

export const BUSINESS_PROFESSIONNEL_CARDS: OfficialMotherCardMeta[] = [
  {
    id: 'business-professionnel',
    index: '01',
    serial: 'INV·BP·01',
    category: 'Business professionnel',
    tagline: "L'architecture du pouvoir, gravée dans la lumière du capital.",
    ambiance: 'Corporate Signature',
    universe: 'Business. Professionnel. Signature.',
    layout: 'side-rail',
    glow: '258 41% 70%',
    palette: [
      { name: 'Pourpre corporate', value: '#aa96d9' },
      { name: 'Prune', value: '#614a98' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Nuit', value: '#0a0a0f' },
    ],
    assetPath: 'business-professionnel/bg.jpg',
    assetModule: CARD_MODULES['business-professionnel'],
    business: {
      layoutId: 'monolith',
      accent: '#aa96d9',
      accent2: '#614a98',
      artisticTitle: 'Monolith',
      subtitle: 'Corporate Signature',
      tagline: "L'architecture du pouvoir, gravée dans la lumière du capital.",
      ambiance: ['Corporate', 'Premium', 'Leadership'],
    },
  },
  {
    id: 'evenement-entreprise',
    index: '02',
    serial: 'INV·EV·02',
    category: "Événement d'entreprise",
    tagline: "Champagne, lumières lavande et silhouettes qui font l'histoire.",
    ambiance: 'Soirée Corporate',
    universe: 'Business. Professionnel. Signature.',
    layout: 'center-stage',
    glow: '258 38% 65%',
    palette: [
      { name: 'Pourpre gala', value: '#957fc9' },
      { name: 'Lilas', value: '#b8a4e5' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Nuit', value: '#0a0a0f' },
    ],
    assetPath: 'evenement-entreprise/bg.jpg',
    assetModule: CARD_MODULES['evenement-entreprise'],
    business: {
      layoutId: 'gala',
      accent: '#957fc9',
      accent2: '#b8a4e5',
      artisticTitle: 'Gala Noir',
      subtitle: 'Soirée Corporate',
      tagline: "Champagne, lumières lavande et silhouettes qui font l'histoire.",
      ambiance: ['Executive', 'Gala', 'Premium'],
    },
  },
  {
    id: 'seminaire',
    index: '03',
    serial: 'INV·SM·03',
    category: 'Séminaire',
    tagline: "Quand les esprits s'alignent sous une seule lumière.",
    ambiance: 'Convocation Stratégique',
    universe: 'Business. Professionnel. Signature.',
    layout: 'bottom-left',
    glow: '28 95% 62%',
    palette: [
      { name: 'Orange focus', value: '#ff9a3c' },
      { name: 'Terre', value: '#c2410c' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Nuit', value: '#0a0a0f' },
    ],
    assetPath: 'seminaire/bg.jpg',
    assetModule: CARD_MODULES.seminaire,
    business: {
      layoutId: 'spotlight',
      accent: '#ff9a3c',
      accent2: '#c2410c',
      artisticTitle: 'Auditorium',
      subtitle: 'Convocation Stratégique',
      tagline: "Quand les esprits s'alignent sous une seule lumière.",
      ambiance: ['Focus', 'Stratégie', 'Executive'],
    },
  },
  {
    id: 'conference-professionnelle',
    index: '04',
    serial: 'INV·CF·04',
    category: 'Conférence professionnelle',
    tagline: 'Le verbe qui transforme une salle en mouvement.',
    ambiance: 'Scène Internationale',
    universe: 'Business. Professionnel. Signature.',
    layout: 'center-stage',
    glow: '155 65% 60%',
    palette: [
      { name: 'Vert keynote', value: '#5ee2a0' },
      { name: 'Émeraude', value: '#10b981' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Nuit', value: '#0a0a0f' },
    ],
    assetPath: 'conference-professionnelle/bg.jpg',
    assetModule: CARD_MODULES['conference-professionnelle'],
    business: {
      layoutId: 'podium',
      accent: '#5ee2a0',
      accent2: '#10b981',
      artisticTitle: 'Keynote',
      subtitle: 'Scène Internationale',
      tagline: 'Le verbe qui transforme une salle en mouvement.',
      ambiance: ['Innovation', 'Tech', 'Influence'],
    },
  },
  {
    id: 'formation',
    index: '05',
    serial: 'INV·FR·05',
    category: 'Formation',
    tagline: 'Le savoir, transmis comme on transmet un héritage.',
    ambiance: "Transmission d'Excellence",
    universe: 'Business. Professionnel. Signature.',
    layout: 'top-banner',
    glow: '35 55% 70%',
    palette: [
      { name: 'Parchemin', value: '#b6a9d6' },
      { name: 'Sépia', value: '#8b6f47' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Nuit', value: '#0a0a0f' },
    ],
    assetPath: 'formation/bg.jpg',
    assetModule: CARD_MODULES.formation,
    business: {
      layoutId: 'manuscript',
      accent: '#b6a9d6',
      accent2: '#8b6f47',
      artisticTitle: 'Magister',
      subtitle: "Transmission d'Excellence",
      tagline: 'Le savoir, transmis comme on transmet un héritage.',
      ambiance: ['Savoir', 'Mentorat', 'Premium'],
    },
  },
  {
    id: 'atelier-professionnel',
    index: '06',
    serial: 'INV·AT·06',
    category: 'Atelier professionnel',
    tagline: 'Là où les outils deviennent des langues vivantes.',
    ambiance: "Laboratoire d'Idées",
    universe: 'Business. Professionnel. Signature.',
    layout: 'lower-third',
    glow: '190 90% 55%',
    palette: [
      { name: 'Cyan craft', value: '#22d3ee' },
      { name: 'Corail', value: '#f87171' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Nuit', value: '#0a0a0f' },
    ],
    assetPath: 'atelier-professionnel/bg.jpg',
    assetModule: CARD_MODULES['atelier-professionnel'],
    business: {
      layoutId: 'atelier',
      accent: '#22d3ee',
      accent2: '#f87171',
      artisticTitle: 'Studio',
      subtitle: "Laboratoire d'Idées",
      tagline: 'Là où les outils deviennent des langues vivantes.',
      ambiance: ['Innovation', 'Craft', 'Hands-On'],
    },
  },
  {
    id: 'networking',
    index: '07',
    serial: 'INV·NW·07',
    category: 'Networking',
    tagline: 'Les conversations qui redessinent les marchés.',
    ambiance: "Cercle d'Influence",
    universe: 'Business. Professionnel. Signature.',
    layout: 'center-stage',
    glow: '258 55% 70%',
    palette: [
      { name: 'Pourpre lounge', value: '#a58cde' },
      { name: 'Mauve', value: '#8C6DD4' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Nuit', value: '#0a0a0f' },
    ],
    assetPath: 'networking/bg.jpg',
    assetModule: CARD_MODULES.networking,
    business: {
      layoutId: 'lounge',
      accent: '#a58cde',
      accent2: '#ff8c42',
      artisticTitle: "Lounge Pourpre",
      subtitle: "Cercle d'Influence",
      tagline: 'Les conversations qui redessinent les marchés.',
      ambiance: ['Networking', 'Élite', 'Connexion'],
    },
  },
  {
    id: 'reunion-vip',
    index: '08',
    serial: 'INV·VP·08',
    category: 'Réunion VIP',
    tagline: "Là où les décisions prennent la forme d'un héritage.",
    ambiance: 'Cercle Restreint',
    universe: 'Business. Professionnel. Signature.',
    layout: 'center-stage',
    glow: '270 80% 75%',
    palette: [
      { name: 'Violet VIP', value: '#d4a3ff' },
      { name: 'Pourpre', value: '#7c3aed' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Nuit', value: '#0a0a0f' },
    ],
    assetPath: 'reunion-vip/bg.jpg',
    assetModule: CARD_MODULES['reunion-vip'],
    business: {
      layoutId: 'vip',
      accent: '#d4a3ff',
      accent2: '#7c3aed',
      artisticTitle: 'Chambre Royale',
      subtitle: 'Cercle Restreint',
      tagline: "Là où les décisions prennent la forme d'un héritage.",
      ambiance: ['VIP', 'Privé', 'Leadership'],
    },
  },
  {
    id: 'assemblee-generale',
    index: '09',
    serial: 'INV·AG·09',
    category: 'Assemblée générale',
    tagline: "Une voix, mille mandats — la démocratie de l'entreprise.",
    ambiance: 'Souveraineté Collective',
    universe: 'Business. Professionnel. Signature.',
    layout: 'lower-third',
    glow: '205 50% 70%',
    palette: [
      { name: 'Bleu quorum', value: '#9ec8e0' },
      { name: 'Azure', value: '#3b82f6' },
      { name: 'Ivoire', value: '#F5EFE0' },
      { name: 'Nuit', value: '#0a0a0f' },
    ],
    assetPath: 'assemblee-generale/bg.jpg',
    assetModule: CARD_MODULES['assemblee-generale'],
    business: {
      layoutId: 'assembly',
      accent: '#9ec8e0',
      accent2: '#3b82f6',
      artisticTitle: 'Hémicycle',
      subtitle: 'Souveraineté Collective',
      tagline: "Une voix, mille mandats — la démocratie de l'entreprise.",
      ambiance: ['Gouvernance', 'Institutionnel', 'Quorum'],
    },
  },
];

export function businessProfessionnelModule(id: BusinessProfessionnelCardId): number {
  return CARD_MODULES[id];
}

export function businessProfessionnelImageUri(id: BusinessProfessionnelCardId): string {
  return resolveMotherCardAssetUri(CARD_MODULES[id]);
}

export function businessProfessionnelCardByLabel(label: string): OfficialMotherCardMeta | undefined {
  const key = label.trim().toLowerCase();
  return BUSINESS_PROFESSIONNEL_CARDS.find((c) => c.category.toLowerCase() === key);
}

export function businessProfessionnelUriByCategoryLabel(label: string): string | undefined {
  const card = businessProfessionnelCardByLabel(label);
  return card ? businessProfessionnelImageUri(card.id as BusinessProfessionnelCardId) : undefined;
}

export function businessProfessionnelFamilyImageUri(): string {
  return businessProfessionnelImageUri('business-professionnel');
}
