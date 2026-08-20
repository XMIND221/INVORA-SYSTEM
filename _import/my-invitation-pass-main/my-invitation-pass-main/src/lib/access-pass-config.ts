export type PassType =
  | "invite"
  | "famille"
  | "vip"
  | "vvip"
  | "participant"
  | "presse"
  | "photographe"
  | "videaste"
  | "staff"
  | "organisation"
  | "scanner"
  | "securite"
  | "benevole"
  | "technique"
  | "sponsor"
  | "partenaire"
  | "conferencier"
  | "formateur"
  | "jury"
  | "autorite";

export type AccessPassConfig = {
  label: string;
  tier: string;
  tagline: string;
  bgColors: string[];
  fg: string;
  sub: string;
  accent: string;
  chipBg: string;
  chipFg: string;
  chipBorder: string;
  qrRing: string;
  serial: string;
  gate: string;
};

/** Ordre catalogue officiel — identique au ZIP `PASS_ORDER`. */
export const PASS_ORDER: PassType[] = [
  'invite',
  'famille',
  'vip',
  'vvip',
  'participant',
  'presse',
  'photographe',
  'videaste',
  'staff',
  'organisation',
  'scanner',
  'securite',
  'benevole',
  'technique',
  'sponsor',
  'partenaire',
  'conferencier',
  'formateur',
  'jury',
  'autorite',
];

/**
 * Jetons de style — port 1:1 de `PASS_CONFIG` du ZIP `pass-config.tsx`.
 * `bg` (CSS linear-gradient) → `bgColors` ; `chip` (classes Tailwind) →
 * `chipBg` / `chipFg` / `chipBorder`. Aucune valeur de couleur inventée.
 */
export const PASS_CONFIG: Record<PassType, AccessPassConfig> = {
  invite: {
    label: 'Invité',
    tier: 'Guest Access',
    tagline: 'Elegant · Curated',
    bgColors: ['#fdfaf3', '#f0e4cc'],
    fg: '#3a2a10',
    sub: '#7a5a30',
    accent: '#c9a874',
    chipBg: 'rgba(0,0,0,0.05)',
    chipFg: 'rgba(0,0,0,0.7)',
    chipBorder: 'rgba(0,0,0,0.1)',
    qrRing: '#c9a874',
    serial: 'INV',
    gate: 'GATE A',
  },
  famille: {
    label: 'Famille',
    tier: 'Family Circle',
    tagline: 'Warm · Distinctive',
    bgColors: ['#2a0a15', '#4a1d2a'],
    fg: '#fce8ee',
    sub: '#e0a8b8',
    accent: '#e88aab',
    chipBg: 'rgba(255,255,255,0.1)',
    chipFg: 'rgba(255,255,255,0.8)',
    chipBorder: 'rgba(255,255,255,0.15)',
    qrRing: '#e88aab',
    serial: 'FAM',
    gate: 'GATE B',
  },
  vip: {
    label: 'VIP',
    tier: 'Very Important',
    tagline: 'Exclusive · Gilded',
    bgColors: ['#0a0604', '#1a1208'],
    fg: '#f5e08c',
    sub: '#c9a34a',
    accent: '#d4af37',
    chipBg: 'rgba(212,175,55,0.1)',
    chipFg: '#f5e08c',
    chipBorder: 'rgba(212,175,55,0.4)',
    qrRing: '#d4af37',
    serial: 'VIP',
    gate: 'VIP LOUNGE',
  },
  vvip: {
    label: 'VVIP',
    tier: 'Ultra Prestige',
    tagline: 'Sovereign · Rarefied',
    bgColors: ['#08040e', '#1a0e2a'],
    fg: '#f8f6ff',
    sub: '#c0b8d8',
    accent: '#e8d8ff',
    chipBg: 'rgba(255,255,255,0.05)',
    chipFg: '#ffffff',
    chipBorder: 'rgba(255,255,255,0.25)',
    qrRing: '#e8d8ff',
    serial: 'VVIP',
    gate: 'PRIVATE',
  },
  participant: {
    label: 'Participant',
    tier: 'General Access',
    tagline: 'Engaged · Active',
    bgColors: ['#0a2a34', '#0f4a5c'],
    fg: '#e0f5fa',
    sub: '#7cc4d8',
    accent: '#5ec4d8',
    chipBg: 'rgba(255,255,255,0.1)',
    chipFg: 'rgba(255,255,255,0.85)',
    chipBorder: 'rgba(255,255,255,0.15)',
    qrRing: '#5ec4d8',
    serial: 'PAR',
    gate: 'MAIN HALL',
  },
  presse: {
    label: 'Presse',
    tier: 'Media Credential',
    tagline: 'Coverage · Editorial',
    bgColors: ['#0a0a0a', '#0a0a0a'],
    fg: '#ffffff',
    sub: '#a0a0a0',
    accent: '#ffffff',
    chipBg: '#ffffff',
    chipFg: '#000000',
    chipBorder: 'transparent',
    qrRing: '#ffffff',
    serial: 'PRS',
    gate: 'PRESS BOX',
  },
  photographe: {
    label: 'Photographe',
    tier: 'Photo Credential',
    tagline: 'Capture · Frame',
    bgColors: ['#0a0a0a', '#1a1a1a'],
    fg: '#f0f0f0',
    sub: '#a8a8a8',
    accent: '#f0f0f0',
    chipBg: 'rgba(255,255,255,0.1)',
    chipFg: '#ffffff',
    chipBorder: 'rgba(255,255,255,0.2)',
    qrRing: '#f0f0f0',
    serial: 'PHO',
    gate: 'PIT ZONE',
  },
  videaste: {
    label: 'Vidéaste',
    tier: 'Video Credential',
    tagline: 'Cinema · Broadcast',
    bgColors: ['#050208', '#1a0a2a'],
    fg: '#e8d8ff',
    sub: '#a888c8',
    accent: '#c8a8ff',
    chipBg: 'rgba(200,168,255,0.15)',
    chipFg: '#e8d8ff',
    chipBorder: 'rgba(200,168,255,0.3)',
    qrRing: '#c8a8ff',
    serial: 'VID',
    gate: 'CAM ZONE',
  },
  staff: {
    label: 'Staff',
    tier: 'Operational',
    tagline: 'On duty · Support',
    bgColors: ['#001525', '#003d5c'],
    fg: '#e0f0f8',
    sub: '#7cb0c8',
    accent: '#4a90b8',
    chipBg: 'rgba(255,255,255,0.1)',
    chipFg: '#ffffff',
    chipBorder: 'rgba(255,255,255,0.2)',
    qrRing: '#4a90b8',
    serial: 'STF',
    gate: 'ALL AREAS',
  },
  organisation: {
    label: 'Organisation',
    tier: 'Command Access',
    tagline: 'Directive · Central',
    bgColors: ['#0a0a18', '#1a1a2e'],
    fg: '#e0e8ff',
    sub: '#8090c8',
    accent: '#6a8aff',
    chipBg: 'rgba(106,138,255,0.15)',
    chipFg: '#e0e8ff',
    chipBorder: 'rgba(106,138,255,0.4)',
    qrRing: '#6a8aff',
    serial: 'ORG',
    gate: 'HQ',
  },
  scanner: {
    label: 'Scanner',
    tier: 'Access Control',
    tagline: 'Validate · Verify',
    bgColors: ['#050a0a', '#050a0a'],
    fg: '#00ff9c',
    sub: '#4ac888',
    accent: '#00ff9c',
    chipBg: 'rgba(0,255,156,0.1)',
    chipFg: '#00ff9c',
    chipBorder: 'rgba(0,255,156,0.4)',
    qrRing: '#00ff9c',
    serial: 'SCN',
    gate: 'CHECKPOINT',
  },
  securite: {
    label: 'Sécurité',
    tier: 'Security Detail',
    tagline: 'Protect · Enforce',
    bgColors: ['#0a0000', '#2a0505'],
    fg: '#ffe0e0',
    sub: '#e08888',
    accent: '#ff4a4a',
    chipBg: 'rgba(255,74,74,0.15)',
    chipFg: '#ffa8a8',
    chipBorder: 'rgba(255,74,74,0.4)',
    qrRing: '#ff4a4a',
    serial: 'SEC',
    gate: 'PERIMETER',
  },
  benevole: {
    label: 'Bénévole',
    tier: 'Volunteer',
    tagline: 'Serve · Help',
    bgColors: ['#d97840', '#b85820'],
    fg: '#ffffff',
    sub: '#fce8d0',
    accent: '#ffffff',
    chipBg: 'rgba(255,255,255,0.25)',
    chipFg: '#ffffff',
    chipBorder: 'rgba(255,255,255,0.4)',
    qrRing: '#ffffff',
    serial: 'BEN',
    gate: 'SUPPORT',
  },
  technique: {
    label: 'Technique',
    tier: 'Technical Crew',
    tagline: 'Infrastructure · Rigging',
    bgColors: ['#0a1418', '#14282e'],
    fg: '#c8f0f8',
    sub: '#5ea8b8',
    accent: '#4ac8d8',
    chipBg: 'rgba(74,200,216,0.15)',
    chipFg: '#c8f0f8',
    chipBorder: 'rgba(74,200,216,0.4)',
    qrRing: '#4ac8d8',
    serial: 'TCH',
    gate: 'BACKSTAGE',
  },
  sponsor: {
    label: 'Sponsor',
    tier: 'Official Sponsor',
    tagline: 'Endorsement · Reach',
    bgColors: ['#ffffff', '#ececec'],
    fg: '#0a0a0a',
    sub: '#5a5a5a',
    accent: '#0a0a0a',
    chipBg: '#000000',
    chipFg: '#ffffff',
    chipBorder: 'transparent',
    qrRing: '#0a0a0a',
    serial: 'SPO',
    gate: 'LOUNGE',
  },
  partenaire: {
    label: 'Partenaire',
    tier: 'Strategic Partner',
    tagline: 'Ecosystem · Alliance',
    bgColors: ['#0a1a2a', '#0a3a3a'],
    fg: '#d0fce8',
    sub: '#5ec8a8',
    accent: '#5ee0c0',
    chipBg: 'rgba(94,224,192,0.15)',
    chipFg: '#d0fce8',
    chipBorder: 'rgba(94,224,192,0.4)',
    qrRing: '#5ee0c0',
    serial: 'PTR',
    gate: 'PARTNER LNG',
  },
  conferencier: {
    label: 'Conférencier',
    tier: 'Keynote Speaker',
    tagline: 'Voice · Vision',
    bgColors: ['#0a0518', '#2a1a4a'],
    fg: '#f0e0ff',
    sub: '#a888d8',
    accent: '#c8a0ff',
    chipBg: 'rgba(200,160,255,0.15)',
    chipFg: '#f0e0ff',
    chipBorder: 'rgba(200,160,255,0.4)',
    qrRing: '#c8a0ff',
    serial: 'SPK',
    gate: 'STAGE',
  },
  formateur: {
    label: 'Formateur',
    tier: 'Master Instructor',
    tagline: 'Teach · Guide',
    bgColors: ['#0a2418', '#1a4a3a'],
    fg: '#e0fce8',
    sub: '#7ac8a0',
    accent: '#7ae0b0',
    chipBg: 'rgba(122,224,176,0.15)',
    chipFg: '#e0fce8',
    chipBorder: 'rgba(122,224,176,0.4)',
    qrRing: '#7ae0b0',
    serial: 'FOR',
    gate: 'CLASSROOM',
  },
  jury: {
    label: 'Jury',
    tier: 'Panel Member',
    tagline: 'Judge · Award',
    bgColors: ['#1a0510', '#4a1a2a'],
    fg: '#fce8c0',
    sub: '#c8a878',
    accent: '#f0c860',
    chipBg: 'rgba(240,200,96,0.15)',
    chipFg: '#fce8c0',
    chipBorder: 'rgba(240,200,96,0.4)',
    qrRing: '#f0c860',
    serial: 'JRY',
    gate: 'PANEL',
  },
  autorite: {
    label: 'Autorité',
    tier: 'Institutional',
    tagline: 'Officiel · République',
    bgColors: ['#050a1a', '#0a1a3a'],
    fg: '#f0e0b0',
    sub: '#c8a878',
    accent: '#d0b060',
    chipBg: 'rgba(208,176,96,0.1)',
    chipFg: '#f0e0b0',
    chipBorder: 'rgba(208,176,96,0.4)',
    qrRing: '#d0b060',
    serial: 'AUT',
    gate: 'OFFICIAL',
  },
};

/** Alias FR/EN + codes catalogue (`access-types.ts`) → `PassType` officiel. */
const RESOLVE_ALIASES: Record<string, PassType> = {
  // invite
  invite: 'invite',
  invité: 'invite',
  invite_guest: 'invite',
  guest: 'invite',
  standard: 'invite',
  classique: 'invite',
  // famille
  famille: 'famille',
  family: 'famille',
  // vip / vvip (ordre important : vvip avant vip pour éviter le match partiel)
  vvip: 'vvip',
  'v.v.i.p': 'vvip',
  ultra: 'vvip',
  vip: 'vip',
  'v.i.p': 'vip',
  // participant
  participant: 'participant',
  general: 'participant',
  standard_ticket: 'participant',
  // presse
  presse: 'presse',
  press: 'presse',
  media: 'presse',
  média: 'presse',
  // photographe
  photographe: 'photographe',
  photographer: 'photographe',
  photo: 'photographe',
  // videaste
  videaste: 'videaste',
  vidéaste: 'videaste',
  videographer: 'videaste',
  video: 'videaste',
  vidéo: 'videaste',
  // staff
  staff: 'staff',
  equipe: 'staff',
  équipe: 'staff',
  crew: 'staff',
  // organisation
  organisation: 'organisation',
  organization: 'organisation',
  org: 'organisation',
  // scanner
  scanner: 'scanner',
  reception: 'scanner',
  réception: 'scanner',
  accueil: 'scanner',
  // securite
  securite: 'securite',
  sécurité: 'securite',
  security: 'securite',
  secu: 'securite',
  sécu: 'securite',
  // benevole
  benevole: 'benevole',
  bénévole: 'benevole',
  volunteer: 'benevole',
  // technique
  technique: 'technique',
  technician: 'technique',
  tech: 'technique',
  // sponsor
  sponsor: 'sponsor',
  // partenaire
  partenaire: 'partenaire',
  partner: 'partenaire',
  // conferencier
  conferencier: 'conferencier',
  conférencier: 'conferencier',
  speaker: 'conferencier',
  keynote: 'conferencier',
  intervenant: 'conferencier',
  // formateur
  formateur: 'formateur',
  trainer: 'formateur',
  instructor: 'formateur',
  // jury
  jury: 'jury',
  judge: 'jury',
  // autorite
  autorite: 'autorite',
  autorité: 'autorite',
  authority: 'autorite',
  officiel: 'autorite',
  official: 'autorite',
  artist: 'vip',
  artiste: 'vip',
  backstage: 'technique',
  loge: 'vip',
};

function normalizeLabel(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

/**
 * Résout un libellé libre ou un code catalogue (`access-types.ts`) vers le
 * `PassType` officiel du studio. Insensible aux accents/casse. Retombe sur
 * `"invite"` si rien ne correspond.
 */
export function resolveAccessPassType(labelOrCode: string): PassType {
  const raw = (labelOrCode ?? '').toString();
  if (!raw.trim()) return 'invite';

  const normalized = normalizeLabel(raw);
  const withoutAccents = normalized.replace(/_/g, '');

  if (normalized in RESOLVE_ALIASES) return RESOLVE_ALIASES[normalized];
  if (withoutAccents in RESOLVE_ALIASES) return RESOLVE_ALIASES[withoutAccents];

  for (const [alias, type] of Object.entries(RESOLVE_ALIASES)) {
    if (normalized.includes(alias) || alias.includes(normalized)) return type;
  }

  return 'invite';
}
