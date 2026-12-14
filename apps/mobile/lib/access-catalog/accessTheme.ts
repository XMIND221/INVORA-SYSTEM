import { Platform } from 'react-native';
import { fonts } from '@/constants/theme';
import raw from './access-types.json';

export type AccessGroup = 'guest' | 'team';
export type AccessStatus = 'active' | 'used' | 'expired' | 'revoked';

export type AccessType = {
  key: string;
  appId: string;
  order: number;
  num: string;
  name: string;
  label: string;
  group: AccessGroup;
  color: string;
  metal: null | { id: string; label: string; hi: string; mid: string; lo: string };
  description: string;
  zones: string[];
  perks: string[];
  level: number;
  tier: string;
  zone: string;
  icon: string;
  lucide: string;
  image: string;
  tokens: {
    edge: string;
    ink: string;
    dot: string;
    rimTile: string;
    rimHi: string;
    rimLo: string;
    glow: string;
    glowSoft: string;
    tint: string;
    passBg: string[];
    passBgLocations: number[];
    barOn: string;
    barGlow: string;
    foil: string[] | null;
  };
};

export const ACCESS_TYPES = raw.types as AccessType[];
export const ACCESS_BY_KEY: Record<string, AccessType> = Object.fromEntries(ACCESS_TYPES.map((t) => [t.key, t]));
export const ACCESS_BY_APP_ID: Record<string, AccessType> = Object.fromEntries(ACCESS_TYPES.map((t) => [t.appId, t]));
export const ACCESS_GROUPS = raw.groups as { id: AccessGroup; title: string; subtitle: string; keys: string[] }[];
export const ACCESS_STATUS = raw.status as Record<AccessStatus, { label: string; color: string }>;

export const INK = {
  night: '#0B0E13',
  deep: '#07090D',
  text: '#F3F4F7',
  sub: '#C9CDD6',
  muted: '#8C93A1',
  line: 'rgba(255,255,255,0.10)',
  qrPaper: '#F6F4EF',
};

export const ACCESS_SCREEN = INK.night;

export const FONT = {
  regular: fonts.sans,
  medium: fonts.sansMedium,
  semibold: fonts.sansSemiBold,
  bold: fonts.sansBold,
  heavy: fonts.display,
  mono: fonts.monoMedium,
  monoSemi: fonts.monoSemiBold,
};

export const ND = Platform.OS !== 'web';

export const MOTION = {
  tileEnter: { duration: 760, translateY: 12, stagger: 90 },
  tilePress: { scale: 0.975 },
  sheetIn: { backdrop: 420, translateY: 36, scaleFrom: 0.985 },
  sheetOut: { duration: 220 },
  qrRingPeriod: 30000,
  sheen: { travel: 4900, rest: 4100 },
};

/** Clés du pack → codes déjà utilisés par l’attribution. */
export const ACCESS_ROLE_CODE: Record<string, { code: string; group: 'guest' | 'team' }> = {
  inv: { code: 'standard', group: 'guest' },
  fam: { code: 'famille', group: 'guest' },
  vip: { code: 'vip', group: 'guest' },
  vvip: { code: 'vvip', group: 'guest' },
  par: { code: 'participant', group: 'guest' },
  prs: { code: 'press', group: 'team' },
  pho: { code: 'photographer', group: 'team' },
  vid: { code: 'videographer', group: 'team' },
  stf: { code: 'staff', group: 'guest' },
  org: { code: 'organization', group: 'team' },
  scn: { code: 'scanner', group: 'team' },
  sec: { code: 'security', group: 'team' },
  ben: { code: 'volunteer', group: 'team' },
  tec: { code: 'technician', group: 'team' },
  spo: { code: 'sponsor', group: 'team' },
  ptn: { code: 'partner', group: 'team' },
  cnf: { code: 'conferencier', group: 'guest' },
  for: { code: 'formateur', group: 'guest' },
  jry: { code: 'jury', group: 'guest' },
  aut: { code: 'autorite', group: 'guest' },
};

const NAME_BY_CODE = Object.fromEntries(
  ACCESS_TYPES.map((type) => [ACCESS_ROLE_CODE[type.key]?.code, type.name]),
);

const ACCESS_MARK: Record<string, string> = {
  inv: 'STANDARD',
  fam: 'FAMILLE',
  vip: 'VIP',
  vvip: 'VVIP',
  par: 'PARTICIPANT',
  cnf: 'CONFÉRENCE',
  for: 'FORMATION',
  jry: 'JURY',
  aut: 'OFFICIEL',
  prs: 'PRESSE',
  org: 'STAFF',
  stf: 'STAFF',
  sec: 'SÉCURITÉ',
  pho: 'PHOTO',
  vid: 'VIDÉO',
  tec: 'TECHNIQUE',
  ptn: 'PARTENAIRE',
  spo: 'SPONSOR',
  ben: 'BÉNÉVOLE',
  loge: 'LOGE',
};

/** Marque courte sous INVORA : Standard, Famille, VIP, Loge… */
export function accessTypeMark(key: string, name?: string | null): string {
  const known = ACCESS_MARK[key];
  if (known) return known;
  const blob = `${key} ${name ?? ''}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  if (blob.includes('loge')) return 'LOGE';
  if (blob.includes('famille') || blob.includes('family')) return 'FAMILLE';
  if (blob.includes('vvip')) return 'VVIP';
  if (blob.includes('vip')) return 'VIP';
  if (blob.includes('standard') || blob.includes('invite')) return 'STANDARD';
  const word = (name ?? key).trim().split(/[\s/]+/)[0] ?? key;
  return word.toLocaleUpperCase('fr-FR');
}

export function officialAccessName(code: string): string | null {
  return NAME_BY_CODE[code] ?? null;
}

export function officialAccessByCode(code: string): AccessType | undefined {
  return ACCESS_TYPES.find((type) => ACCESS_ROLE_CODE[type.key]?.code === code);
}

const LABEL_TO_CODE: Record<string, string> = {
  invite: 'standard',
  invite_guest: 'standard',
  invitee: 'standard',
  guest: 'standard',
  standard: 'standard',
  classique: 'standard',
  invitation: 'standard',
  acces: 'standard',
  access: 'standard',
  inv: 'standard',
  billet: 'participant',
  ticket: 'participant',
  famille: 'famille',
  family: 'famille',
  fam: 'famille',
  vip: 'vip',
  vvip: 'vvip',
  ultra: 'vvip',
  participant: 'participant',
  par: 'participant',
  presse: 'press',
  press: 'press',
  media: 'press',
  prs: 'press',
  photographe: 'photographer',
  photographer: 'photographer',
  pho: 'photographer',
  videaste: 'videographer',
  videographer: 'videographer',
  vid: 'videographer',
  staff: 'staff',
  stf: 'staff',
  organisation: 'organization',
  organization: 'organization',
  org: 'organization',
  scanner: 'scanner',
  scn: 'scanner',
  securite: 'security',
  security: 'security',
  sec: 'security',
  benevole: 'volunteer',
  volunteer: 'volunteer',
  ben: 'volunteer',
  technique: 'technician',
  technician: 'technician',
  tec: 'technician',
  sponsor: 'sponsor',
  spo: 'sponsor',
  partenaire: 'partner',
  partner: 'partner',
  ptn: 'partner',
  conferencier: 'conferencier',
  speaker: 'conferencier',
  cnf: 'conferencier',
  formateur: 'formateur',
  trainer: 'formateur',
  for: 'formateur',
  jury: 'jury',
  jry: 'jury',
  autorite: 'autorite',
  authority: 'autorite',
  aut: 'autorite',
};

function normalizeAccessKey(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_');
}

/** Résout un code métier, une clé pack ou un libellé vers le type officiel v3. */
export function officialAccessFromLabel(labelOrCode: string): AccessType | undefined {
  const raw = (labelOrCode ?? '').trim();
  if (!raw) return undefined;
  const byCode = officialAccessByCode(raw);
  if (byCode) return byCode;
  const byKey = ACCESS_BY_KEY[raw] ?? ACCESS_BY_KEY[raw.toLowerCase()];
  if (byKey) return byKey;
  const normalized = normalizeAccessKey(raw);
  const mapped = LABEL_TO_CODE[normalized];
  if (mapped) {
    return officialAccessByCode(mapped) ?? ACCESS_BY_KEY[mapped];
  }
  return ACCESS_TYPES.find((type) => {
    const name = normalizeAccessKey(type.name);
    const label = normalizeAccessKey(type.label);
    return name === normalized || label === normalized;
  });
}

/** Type officiel pour un pass invité — jamais l’ancien studio. */
export function officialAccessForPass(labelOrCode: string, passType?: string): AccessType {
  return (
    officialAccessFromLabel(labelOrCode) ??
    (passType ? officialAccessFromLabel(passType) : undefined) ??
    officialAccessByCode('standard') ??
    ACCESS_TYPES[0]!
  );
}
