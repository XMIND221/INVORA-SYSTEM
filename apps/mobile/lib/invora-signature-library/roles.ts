// INVORA — Registre des cartes : rôles d'accès + billetterie.
// Chaque entrée déclare sa famille de forme, ses zones et sa personnalité,
// puis se combine automatiquement avec n'importe quel univers.

import type { CardSpec, Holder, UniverseId } from "./types";

export const ACCESS_CARDS: CardSpec[] = [
  {
    key: "invite",
    label: "Invité",
    family: "vertical",
    category: "access",
    zones: ["Accueil", "Salon"],
    clearance: "G-01",
    tagline: "Accès invité",
  },
  {
    key: "vip",
    label: "VIP",
    family: "prestige",
    category: "access",
    accentShift: "#856cbe",
    zones: ["VIP Lounge", "Salon", "Terrasse"],
    clearance: "V-09",
    tagline: "Hospitalité privilège",
  },
  {
    key: "presse",
    label: "Presse",
    family: "media",
    category: "access",
    zones: ["Press Room", "Mixed Zone", "Scène"],
    clearance: "M-04",
    tagline: "Accréditation média",
  },
  {
    key: "staff",
    label: "Staff",
    family: "operational",
    category: "access",
    accentShift: "#36c98e",
    zones: ["Back-office", "Coulisses", "Logistique"],
    clearance: "S-02",
    tagline: "Personnel d'exploitation",
  },
  {
    key: "scanner",
    label: "Scanner",
    family: "access",
    category: "access",
    accentShift: "#3ad1c4",
    zones: ["Tous points de contrôle"],
    clearance: "C-CTRL",
    tagline: "Contrôle d'accès",
  },
  {
    key: "securite",
    label: "Sécurité",
    family: "access",
    category: "access",
    accentShift: "#ff5a4d",
    zones: ["Périmètre", "Zones sensibles", "PC Sécurité"],
    clearance: "X-SEC",
    tagline: "Habilitation sécurité",
  },
  {
    key: "partenaire",
    label: "Partenaire",
    family: "executive",
    category: "access",
    accentShift: "#7fb0e0",
    zones: ["Business Club", "Salon", "Networking"],
    clearance: "P-07",
    tagline: "Accès partenaire",
  },
  {
    key: "sponsor",
    label: "Sponsor",
    family: "prestige",
    category: "access",
    accentShift: "#d98cff",
    zones: ["Sponsor Suite", "VIP Lounge", "Scène"],
    clearance: "SP-11",
    tagline: "Partenaire officiel",
  },
  {
    key: "photographe",
    label: "Photographe",
    family: "media",
    category: "access",
    accentShift: "#8f71d6",
    zones: ["Photo Pit", "Scène", "Mixed Zone"],
    clearance: "M-PH",
    tagline: "Photo credential",
  },
  {
    key: "videaste",
    label: "Vidéaste",
    family: "media",
    category: "access",
    accentShift: "#ff5fa0",
    zones: ["Régie", "Scène", "Coulisses"],
    clearance: "M-VID",
    tagline: "Video credential",
  },
  {
    key: "technique",
    label: "Technique",
    family: "operational",
    category: "access",
    accentShift: "#805dd0",
    zones: ["Régie", "Scène", "Backstage", "Réseaux"],
    clearance: "T-03",
    tagline: "Équipe technique",
  },
  {
    key: "benevole",
    label: "Bénévole",
    family: "operational",
    category: "access",
    accentShift: "#4fb8ff",
    zones: ["Accueil", "Orientation public"],
    clearance: "B-00",
    tagline: "Équipe bénévole",
  },
  {
    key: "equipe",
    label: "Badge Équipe",
    family: "executive",
    category: "access",
    accentShift: "#9aa7b6",
    zones: ["Espaces équipe", "Coulisses"],
    clearance: "E-05",
    tagline: "Membre de l'équipe",
  },
];

export const TICKET_CARDS: CardSpec[] = [
  {
    key: "t-standard",
    label: "Standard",
    family: "glass",
    category: "ticket",
    zones: ["Parterre", "Concessions"],
    tagline: "Billet d'entrée",
  },
  {
    key: "t-vip",
    label: "VIP",
    family: "holographic",
    category: "ticket",
    accentShift: "#cf6bff",
    zones: ["Carré VIP", "Bar privé", "Fast lane"],
    tagline: "Expérience VIP",
  },
  {
    key: "t-vvip",
    label: "VVIP",
    family: "prestige",
    category: "ticket",
    accentShift: "#9179c7",
    zones: ["Carré pourpre", "Conciergerie", "Accès anticipé"],
    tagline: "Expérience d'exception",
  },
  {
    key: "t-backstage",
    label: "Backstage",
    family: "vertical",
    category: "ticket",
    accentShift: "#ff4d7d",
    zones: ["Backstage", "Coulisses", "Meet & Greet"],
    tagline: "Pass backstage",
  },
  {
    key: "t-loge",
    label: "Loge",
    family: "prestige",
    category: "ticket",
    accentShift: "#9d88e6",
    zones: ["Loge privée", "Salon dédié", "Service à table"],
    tagline: "Loge privée",
  },
  {
    key: "t-staff",
    label: "Staff",
    family: "operational",
    category: "ticket",
    accentShift: "#36c98e",
    zones: ["Service", "Back-office"],
    tagline: "Accès staff billetterie",
  },
];

export const ALL_CARDS = [...ACCESS_CARDS, ...TICKET_CARDS];

// Métadonnées d'événement par univers (nom + date affichés sur la carte).
export const EVENT_META: Record<UniverseId, { name: string; date: string }> = {
  business: { name: "INVORA Executive Summit", date: "12 NOV 2026" },
  gala: { name: "Gala Aurora", date: "20 DÉC 2026" },
  mariage: { name: "Léa & Adrien", date: "06 JUIN 2026" },
  bapteme: { name: "Baptême de Gabriel", date: "18 AVR 2026" },
  concert: { name: "Nova Live · Stade", date: "03 JUIL 2026" },
  sport: { name: "Grand Prix Invora", date: "28 SEPT 2026" },
  anniversaire: { name: "30 ans · Camille", date: "14 FÉV 2026" },
  ceremonie: { name: "Cérémonie de Lumière", date: "08 MAI 2026" },
  entreprise: { name: "Invora Corporate Forum", date: "22 OCT 2026" },
  foire: { name: "Expo Invora Market", date: "05 MARS 2026" },
  culturel: { name: "Nuit du Patrimoine", date: "19 SEPT 2026" },
};

// Banque de titulaires fictifs pour les états « remplis ».
const FIRST = [
  "Camille",
  "Lucas",
  "Inès",
  "Noah",
  "Sofia",
  "Adam",
  "Jade",
  "Maël",
  "Léa",
  "Gabriel",
  "Anaïs",
  "Yanis",
  "Romy",
];
const LAST = [
  "Moreau",
  "Bernard",
  "Da Silva",
  "Lefèvre",
  "Roux",
  "Garnier",
  "Faure",
  "Mercier",
  "Blanc",
  "Hamel",
  "Petit",
  "Renaud",
  "Lopez",
];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function makeUid(universe: string, key: string): string {
  const h = hash(universe + key).toString(36).toUpperCase().padStart(6, "0").slice(0, 6);
  const seg = (n: number) =>
    hash(universe + key + n).toString(36).toUpperCase().padStart(4, "0").slice(0, 4);
  return `INV-${h}-${seg(1)}`;
}

const SEATS = ["A12", "B07", "RANG 3 · 14", "TABLE 4", "LOGE 2", "CARRÉ OR · 09"];

export function makeHolder(universe: string, spec: CardSpec): Holder {
  const h = hash(universe + spec.key);
  const name = `${FIRST[h % FIRST.length]} ${LAST[(h >> 3) % LAST.length]}`;
  return {
    name,
    title: titleFor(spec, universe),
    uid: makeUid(universe, spec.key),
    seat: spec.category === "ticket" ? SEATS[h % SEATS.length] : undefined,
    gate: `GATE ${String.fromCharCode(65 + (h % 4))}${(h % 9) + 1}`,
  };
}

function titleFor(spec: CardSpec, universe: string): string {
  if (spec.category === "ticket") return spec.tagline ?? "Billet";
  const businessTitles: Record<string, string> = {
    presse: "Les Échos",
    photographe: "Studio Lumen",
    videaste: "Maison Frame",
    partenaire: "Atlas Capital",
    sponsor: "Orbit Group",
    technique: "Régie générale",
    securite: "Brigade Aegis",
    scanner: "Contrôle accès",
    staff: "Opérations",
    benevole: "Équipe accueil",
    equipe: "Organisation",
    vip: "Invité d'honneur",
    invite: "Invité",
  };
  return businessTitles[spec.key] ?? spec.tagline ?? spec.label;
}
