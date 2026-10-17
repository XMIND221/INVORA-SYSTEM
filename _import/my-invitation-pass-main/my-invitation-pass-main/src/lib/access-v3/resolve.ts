import raw from "../access-types-v3.json";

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
  metal: { label: string } | null;
  tokens: {
    edge: string;
    ink: string;
    tint: string;
    rimHi: string;
    rimLo: string;
    rimTile: string;
    glow: string;
    passBg: string[];
    passBgLocations: number[];
    barOn: string;
    barGlow: string;
    dot: string;
  };
};

const TYPES = (raw as { types: AccessTypeV3[] }).types;

const CODE_BY_KEY: Record<string, string> = {
  inv: "standard",
  fam: "famille",
  vip: "vip",
  vvip: "vvip",
  par: "participant",
  prs: "press",
  pho: "photographer",
  vid: "videographer",
  stf: "staff",
  org: "organization",
  scn: "scanner",
  sec: "security",
  ben: "volunteer",
  tec: "technician",
  spo: "sponsor",
  ptn: "partner",
  cnf: "conferencier",
  for: "formateur",
  jry: "jury",
  aut: "autorite",
};

const LABEL_TO_CODE: Record<string, string> = {
  invite: "standard",
  invite_guest: "standard",
  invitee: "standard",
  guest: "standard",
  standard: "standard",
  classique: "standard",
  invitation: "standard",
  acces: "standard",
  access: "standard",
  inv: "standard",
  acces_standard: "standard",
  acces_general: "standard",
  billet: "participant",
  ticket: "participant",
  famille: "famille",
  family: "famille",
  fam: "famille",
  vip: "vip",
  vvip: "vvip",
  ultra: "vvip",
  participant: "participant",
  par: "participant",
  presse: "press",
  press: "press",
  media: "press",
  prs: "press",
  photographe: "photographer",
  photographer: "photographer",
  pho: "photographer",
  videaste: "videographer",
  videographer: "videographer",
  vid: "videographer",
  staff: "staff",
  stf: "staff",
  organisation: "organization",
  organization: "organization",
  org: "organization",
  scanner: "scanner",
  scn: "scanner",
  securite: "security",
  security: "security",
  sec: "security",
  benevole: "volunteer",
  volunteer: "volunteer",
  ben: "volunteer",
  technique: "technician",
  technician: "technician",
  tec: "technician",
  sponsor: "sponsor",
  spo: "sponsor",
  partenaire: "partner",
  partner: "partner",
  ptn: "partner",
  conferencier: "conferencier",
  speaker: "conferencier",
  cnf: "conferencier",
  formateur: "formateur",
  trainer: "formateur",
  for: "formateur",
  jury: "jury",
  jry: "jury",
  autorite: "autorite",
  authority: "autorite",
  aut: "autorite",
};

function norm(rawValue: string): string {
  return rawValue
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_");
}

export function officialAccessForPass(labelOrCode: string): AccessTypeV3 {
  const rawValue = (labelOrCode ?? "").trim();
  if (!rawValue) return TYPES[0]!;
  const byCode = TYPES.find((type) => CODE_BY_KEY[type.key] === rawValue);
  if (byCode) return byCode;
  const byKey = TYPES.find((type) => type.key === rawValue.toLowerCase());
  if (byKey) return byKey;
  const n = norm(rawValue);
  const mapped = LABEL_TO_CODE[n];
  if (mapped) {
    return TYPES.find((type) => CODE_BY_KEY[type.key] === mapped) ?? TYPES[0]!;
  }
  return TYPES.find((type) => norm(type.name) === n || norm(type.label) === n) ?? TYPES[0]!;
}

export function accessFondSrc(type: AccessTypeV3): string {
  const file = type.image.split("/").pop() || `${type.key}.jpg`;
  return `/access-fonds/${file}`;
}

export function holderInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "—";
  return parts
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}
