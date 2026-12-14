import raw from './access-types.json';

export type AccessTypeV3 = {
  key: string;
  appId: string;
  num: string;
  name: string;
  label: string;
  color: string;
  description: string;
  zones: string[];
  perks: string[];
  level: number;
  tier: string;
  zone: string;
  icon: string;
  image: string;
  tokens: {
    ink: string;
    tint: string;
    edge: string;
    rimTile: string;
    rimHi: string;
    rimLo: string;
    glow: string;
    passBg: string[];
    passBgLocations: number[];
    barOn: string;
    barGlow: string;
  };
};

const TYPES = (raw as { types: AccessTypeV3[] }).types;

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

const CODE_BY_KEY: Record<string, string> = {
  inv: 'standard',
  fam: 'famille',
  vip: 'vip',
  vvip: 'vvip',
  par: 'participant',
  prs: 'press',
  pho: 'photographer',
  vid: 'videographer',
  stf: 'staff',
  org: 'organization',
  scn: 'scanner',
  sec: 'security',
  ben: 'volunteer',
  tec: 'technician',
  spo: 'sponsor',
  ptn: 'partner',
  cnf: 'conferencier',
  for: 'formateur',
  jry: 'jury',
  aut: 'autorite',
};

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
  acces_standard: 'standard',
  acces_general: 'standard',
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

function norm(rawValue: string): string {
  return rawValue
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_');
}

export function findOfficialAccess(labelOrCode: string): AccessTypeV3 | null {
  const rawValue = (labelOrCode ?? '').trim();
  if (!rawValue) return null;
  const lowered = rawValue.toLowerCase();
  const byCode = TYPES.find((type) => CODE_BY_KEY[type.key] === lowered || CODE_BY_KEY[type.key] === rawValue);
  if (byCode) return byCode;
  const byKey = TYPES.find((type) => type.key === lowered || type.appId === lowered);
  if (byKey) return byKey;
  const n = norm(rawValue);
  const mapped = LABEL_TO_CODE[n];
  if (mapped) return TYPES.find((type) => CODE_BY_KEY[type.key] === mapped) ?? null;
  return TYPES.find((type) => norm(type.name) === n || norm(type.label) === n) ?? null;
}

export function officialAccessForPass(labelOrCode: string): AccessTypeV3 {
  return findOfficialAccess(labelOrCode) ?? TYPES[0]!;
}

export function accessFondSrc(type: AccessTypeV3): string {
  const file = type.image.split('/').pop() || `${type.key}.jpg`;
  return `/access-fonds/${file}`;
}

export function holderInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '—';
  return parts
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');
}
