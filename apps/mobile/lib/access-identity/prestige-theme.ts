import type { PassType } from './types';

/** Jetons visuels du ZIP `access-prestige-palette-main` — AccessCard.tsx `TIERS`. */
export type PrestigeAccessLevel = 'STANDARD' | 'PREMIUM' | 'VIP' | 'ELITE' | 'LEGEND';
export type PrestigeMotifKind =
  | 'guilloche'
  | 'grid'
  | 'chevron'
  | 'topo'
  | 'circuit'
  | 'filmstrip'
  | 'rays'
  | 'honeycomb'
  | 'wave'
  | 'republican'
  | 'lens'
  | 'bars';
export type PrestigeEmblem =
  | 'guest'
  | 'family'
  | 'crown'
  | 'diamond'
  | 'ticket'
  | 'broadcast'
  | 'lens'
  | 'cinema'
  | 'crew'
  | 'hq'
  | 'scan'
  | 'shield'
  | 'heart'
  | 'gear'
  | 'sponsor'
  | 'network'
  | 'mic'
  | 'academic'
  | 'gavel'
  | 'republic';
export type PrestigeFoil = 'gold' | 'platinum' | 'holo' | 'copper' | 'iridescent' | 'tricolore' | 'none';
export type PrestigeSignature = 'VERIFIED' | 'OFFICIAL' | 'DIGITAL';

export type PrestigeTierTheme = {
  label: string;
  sub: string;
  initials: string;
  bgColors: [string, string, string];
  accent: string;
  accentSoft: string;
  textOnAccent: string;
  qrFg: string;
  qrBg: string;
  motif: PrestigeMotifKind;
  privilege: string;
  zone: string;
  emblem: PrestigeEmblem;
  level: PrestigeAccessLevel;
  signature: PrestigeSignature;
  foil: PrestigeFoil;
};

export const PRESTIGE_TIERS: Record<PassType, PrestigeTierTheme> = {
  invite: {
    label: 'INVITÉ',
    sub: 'Guest Access',
    initials: 'IN',
    bgColors: ['#1d1f27', '#2a2d38', '#1a1c24'],
    accent: '#c1b6da',
    accentSoft: 'rgba(193,182,218,.15)',
    textOnAccent: '#1a1c24',
    qrFg: '#0a0a0a',
    qrBg: '#fff',
    motif: 'guilloche',
    privilege: 'ACCÈS STANDARD',
    zone: 'ZONE GÉNÉRALE',
    emblem: 'guest',
    level: 'STANDARD',
    signature: 'VERIFIED',
    foil: 'none',
  },
  famille: {
    label: 'FAMILLE',
    sub: 'Family Circle',
    initials: 'FA',
    bgColors: ['#3a2418', '#5a3622', '#2c1810'],
    accent: '#f4c98a',
    accentSoft: 'rgba(244,201,138,.18)',
    textOnAccent: '#2c1810',
    qrFg: '#2c1810',
    qrBg: '#fff8ec',
    motif: 'wave',
    privilege: 'CERCLE PRIVÉ',
    zone: 'ZONE FAMILLE',
    emblem: 'family',
    level: 'PREMIUM',
    signature: 'VERIFIED',
    foil: 'gold',
  },
  vip: {
    label: 'VIP',
    sub: 'Very Important',
    initials: 'VI',
    bgColors: ['#0a0a0a', '#1a1206', '#000000'],
    accent: '#9d88e6',
    accentSoft: 'rgba(157,136,230,.22)',
    textOnAccent: '#0a0a0a',
    qrFg: '#0a0a0a',
    qrBg: '#f8eecf',
    motif: 'guilloche',
    privilege: 'ACCÈS VIP',
    zone: 'BACKSTAGE · LOUNGE',
    emblem: 'crown',
    level: 'VIP',
    signature: 'VERIFIED',
    foil: 'gold',
  },
  vvip: {
    label: 'VVIP',
    sub: 'Black Diamond',
    initials: 'VV',
    bgColors: ['#000000', '#0e0e14', '#000000'],
    accent: '#e8e8ee',
    accentSoft: 'rgba(232,232,238,.18)',
    textOnAccent: '#000',
    qrFg: '#000',
    qrBg: '#f4f4f6',
    motif: 'rays',
    privilege: 'ACCÈS TOTAL',
    zone: 'ULTRA · PRESTIGE',
    emblem: 'diamond',
    level: 'LEGEND',
    signature: 'OFFICIAL',
    foil: 'platinum',
  },
  participant: {
    label: 'PARTICIPANT',
    sub: 'Attendee Pass',
    initials: 'PA',
    bgColors: ['#0b1726', '#13314f', '#0a1320'],
    accent: '#6ee7ff',
    accentSoft: 'rgba(110,231,255,.16)',
    textOnAccent: '#04121f',
    qrFg: '#04121f',
    qrBg: '#e6f7ff',
    motif: 'grid',
    privilege: 'PARTICIPANT INSCRIT',
    zone: 'ZONE PUBLIQUE',
    emblem: 'ticket',
    level: 'STANDARD',
    signature: 'VERIFIED',
    foil: 'none',
  },
  presse: {
    label: 'PRESSE',
    sub: 'Press / Media',
    initials: 'PR',
    bgColors: ['#0a0a0a', '#1a0606', '#000000'],
    accent: '#ef4444',
    accentSoft: 'rgba(239,68,68,.18)',
    textOnAccent: '#fff',
    qrFg: '#0a0a0a',
    qrBg: '#fff',
    motif: 'bars',
    privilege: 'PRESSE ACCRÉDITÉE',
    zone: 'ZONE PRESSE',
    emblem: 'broadcast',
    level: 'PREMIUM',
    signature: 'OFFICIAL',
    foil: 'none',
  },
  photographe: {
    label: 'PHOTOGRAPHE',
    sub: 'Photo · Image',
    initials: 'PH',
    bgColors: ['#101012', '#222226', '#0a0a0c'],
    accent: '#c5c5cc',
    accentSoft: 'rgba(197,197,204,.16)',
    textOnAccent: '#0a0a0c',
    qrFg: '#0a0a0c',
    qrBg: '#ececef',
    motif: 'lens',
    privilege: 'PHOTO ACCRÉDITÉ',
    zone: 'PIT · FOSSE PHOTO',
    emblem: 'lens',
    level: 'PREMIUM',
    signature: 'OFFICIAL',
    foil: 'none',
  },
  videaste: {
    label: 'VIDÉASTE',
    sub: 'Video · Cinema',
    initials: 'VD',
    bgColors: ['#0a0a0a', '#1a0a14', '#000000'],
    accent: '#ff3b5c',
    accentSoft: 'rgba(255,59,92,.18)',
    textOnAccent: '#0a0a0a',
    qrFg: '#0a0a0a',
    qrBg: '#fff',
    motif: 'filmstrip',
    privilege: 'CAPTATION VIDÉO',
    zone: 'ZONE TOURNAGE',
    emblem: 'cinema',
    level: 'PREMIUM',
    signature: 'OFFICIAL',
    foil: 'none',
  },
  staff: {
    label: 'STAFF',
    sub: 'Operational',
    initials: 'ST',
    bgColors: ['#16202b', '#22303f', '#10181f'],
    accent: '#ff8a2a',
    accentSoft: 'rgba(255,138,42,.18)',
    textOnAccent: '#10181f',
    qrFg: '#10181f',
    qrBg: '#fff',
    motif: 'chevron',
    privilege: 'STAFF OPÉRATIONS',
    zone: 'ZONE STAFF',
    emblem: 'crew',
    level: 'STANDARD',
    signature: 'DIGITAL',
    foil: 'none',
  },
  organisation: {
    label: 'ORGANISATION',
    sub: 'Core Team',
    initials: 'OR',
    bgColors: ['#04121a', '#0a2a26', '#04121a'],
    accent: '#34d399',
    accentSoft: 'rgba(52,211,153,.18)',
    textOnAccent: '#04121a',
    qrFg: '#04121a',
    qrBg: '#e8fff5',
    motif: 'topo',
    privilege: 'ORGANISATION HQ',
    zone: 'ZONE ORGANISATION',
    emblem: 'hq',
    level: 'ELITE',
    signature: 'OFFICIAL',
    foil: 'none',
  },
  scanner: {
    label: 'SCANNER',
    sub: 'Access Control',
    initials: 'SC',
    bgColors: ['#000000', '#06150f', '#000000'],
    accent: '#39ff88',
    accentSoft: 'rgba(57,255,136,.16)',
    textOnAccent: '#000',
    qrFg: '#000',
    qrBg: '#e7ffee',
    motif: 'circuit',
    privilege: "CONTRÔLE D'ACCÈS",
    zone: 'GATE · SCAN',
    emblem: 'scan',
    level: 'PREMIUM',
    signature: 'DIGITAL',
    foil: 'none',
  },
  securite: {
    label: 'SÉCURITÉ',
    sub: 'Security',
    initials: 'SE',
    bgColors: ['#0a0a0a', '#190606', '#000000'],
    accent: '#ff2d2d',
    accentSoft: 'rgba(255,45,45,.18)',
    textOnAccent: '#fff',
    qrFg: '#0a0a0a',
    qrBg: '#fff',
    motif: 'chevron',
    privilege: 'SÉCURITÉ TACTIQUE',
    zone: 'ZONE SÉCURITÉ',
    emblem: 'shield',
    level: 'ELITE',
    signature: 'OFFICIAL',
    foil: 'none',
  },
  benevole: {
    label: 'BÉNÉVOLE',
    sub: 'Volunteer',
    initials: 'BE',
    bgColors: ['#0e1f24', '#143840', '#0a181d'],
    accent: '#7ad7ff',
    accentSoft: 'rgba(122,215,255,.18)',
    textOnAccent: '#0a181d',
    qrFg: '#0a181d',
    qrBg: '#eef9ff',
    motif: 'wave',
    privilege: 'ÉQUIPE BÉNÉVOLE',
    zone: 'ZONE ACCUEIL',
    emblem: 'heart',
    level: 'STANDARD',
    signature: 'DIGITAL',
    foil: 'none',
  },
  technique: {
    label: 'TECHNIQUE',
    sub: 'Engineering',
    initials: 'TE',
    bgColors: ['#06101a', '#0a1f33', '#040a13'],
    accent: '#5b8cff',
    accentSoft: 'rgba(91,140,255,.18)',
    textOnAccent: '#040a13',
    qrFg: '#040a13',
    qrBg: '#eaf0ff',
    motif: 'circuit',
    privilege: 'RÉGIE TECHNIQUE',
    zone: 'ZONE TECHNIQUE',
    emblem: 'gear',
    level: 'PREMIUM',
    signature: 'DIGITAL',
    foil: 'none',
  },
  sponsor: {
    label: 'SPONSOR',
    sub: 'Partner Brand',
    initials: 'SP',
    bgColors: ['#10131c', '#1f1812', '#0a0c12'],
    accent: '#d98a4a',
    accentSoft: 'rgba(217,138,74,.18)',
    textOnAccent: '#0a0c12',
    qrFg: '#0a0c12',
    qrBg: '#fff5e8',
    motif: 'guilloche',
    privilege: 'SPONSOR OFFICIEL',
    zone: 'LOUNGE PARTENAIRES',
    emblem: 'sponsor',
    level: 'ELITE',
    signature: 'OFFICIAL',
    foil: 'copper',
  },
  partenaire: {
    label: 'PARTENAIRE',
    sub: 'Network',
    initials: 'PT',
    bgColors: ['#0a0a14', '#1a1230', '#070712'],
    accent: '#b388ff',
    accentSoft: 'rgba(179,136,255,.2)',
    textOnAccent: '#070712',
    qrFg: '#070712',
    qrBg: '#f3eeff',
    motif: 'honeycomb',
    privilege: 'PARTENAIRE STRATÉGIQUE',
    zone: 'ZONE PARTENAIRES',
    emblem: 'network',
    level: 'ELITE',
    signature: 'OFFICIAL',
    foil: 'iridescent',
  },
  conferencier: {
    label: 'CONFÉRENCIER',
    sub: 'Speaker',
    initials: 'CF',
    bgColors: ['#0b0d24', '#181a44', '#08091a'],
    accent: '#9c84d5',
    accentSoft: 'rgba(156,132,213,.18)',
    textOnAccent: '#08091a',
    qrFg: '#08091a',
    qrBg: '#fff6dd',
    motif: 'rays',
    privilege: 'KEYNOTE SPEAKER',
    zone: 'BACKSTAGE · SCÈNE',
    emblem: 'mic',
    level: 'ELITE',
    signature: 'OFFICIAL',
    foil: 'gold',
  },
  formateur: {
    label: 'FORMATEUR',
    sub: 'Educator',
    initials: 'FO',
    bgColors: ['#0a1d16', '#143024', '#07140f'],
    accent: '#e8e0c8',
    accentSoft: 'rgba(232,224,200,.16)',
    textOnAccent: '#07140f',
    qrFg: '#07140f',
    qrBg: '#f4f0e3',
    motif: 'topo',
    privilege: 'MASTERCLASS LEAD',
    zone: 'SALLE FORMATION',
    emblem: 'academic',
    level: 'PREMIUM',
    signature: 'OFFICIAL',
    foil: 'none',
  },
  jury: {
    label: 'JURY',
    sub: 'Adjudication',
    initials: 'JU',
    bgColors: ['#1a0a10', '#3a121f', '#10060a'],
    accent: '#f0e3c2',
    accentSoft: 'rgba(240,227,194,.16)',
    textOnAccent: '#10060a',
    qrFg: '#10060a',
    qrBg: '#f6efde',
    motif: 'guilloche',
    privilege: 'JURY OFFICIEL',
    zone: 'SALON DU JURY',
    emblem: 'gavel',
    level: 'ELITE',
    signature: 'OFFICIAL',
    foil: 'gold',
  },
  autorite: {
    label: 'AUTORITÉ',
    sub: 'Institutional',
    initials: 'AU',
    bgColors: ['#0b0906', '#1a1408', '#050301'],
    accent: '#8a75b9',
    accentSoft: 'rgba(138,117,185,.2)',
    textOnAccent: '#0b0906',
    qrFg: '#0b0906',
    qrBg: '#f5e9c4',
    motif: 'guilloche',
    privilege: 'OFFICIEL · INSTITUTIONNEL',
    zone: 'ACCÈS TOTAL',
    emblem: 'republic',
    level: 'LEGEND',
    signature: 'OFFICIAL',
    foil: 'gold',
  },
};

export const PRESTIGE_LEVEL_ORDER: PrestigeAccessLevel[] = [
  'STANDARD',
  'PREMIUM',
  'VIP',
  'ELITE',
  'LEGEND',
];

export function prestigeFoilBackground(foil: PrestigeFoil): string[] {
  if (foil === 'gold') return ['#aa96da', '#654e9a', '#aa96da'];
  if (foil === 'platinum') return ['#f5f5f7', '#a8a8b0', '#f5f5f7'];
  if (foil === 'copper') return ['#e8a16a', '#7b4424', '#e8a16a'];
  if (foil === 'iridescent') return ['#ae98e1', '#8ab4ff', '#7af0c8'];
  if (foil === 'tricolore') return ['#0055A4', '#ffffff', '#EF4135'];
  return ['rgba(255,255,255,0.22)', 'rgba(255,255,255,0.04)', 'rgba(255,255,255,0.22)'];
}

export function prestigeSignatureLabel(signature: PrestigeSignature): string {
  if (signature === 'VERIFIED') return 'INVORA VERIFIED ACCESS';
  if (signature === 'OFFICIAL') return 'INVORA OFFICIAL ACCESS';
  return 'INVORA DIGITAL IDENTITY';
}
