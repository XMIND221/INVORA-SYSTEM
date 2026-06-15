// Realistic mock data for INVORA

export type MotherCardStatus = "draft" | "active" | "live" | "ended";
export type MotherCardType = "invite" | "sell";
export type MotherCardCategory =
  | "Mariage" | "Anniversaire" | "Gala" | "Concert" | "Festival"
  | "Conférence" | "Salon" | "Sport" | "Networking" | "Formation"
  | "Exposition" | "Fashion Show";

export interface MotherCard {
  id: string;
  title: string;
  type: MotherCardType;
  category: MotherCardCategory;
  date: string;
  time: string;
  city: string;
  venue: string;
  cover: string; // gradient css
  accent: string; // hex
  status: MotherCardStatus;
  progress: number;
  guests: { invited: number; confirmed: number; declined: number };
  tickets: { sold: number; capacity: number; revenue: number };
  scans: { done: number; total: number };
  description: string;
}

export const motherCards: MotherCard[] = [
  {
    id: "mc_aurora",
    title: "Aurora Gala 2026",
    type: "invite",
    category: "Gala",
    date: "2026-09-18",
    time: "20:00",
    city: "Paris",
    venue: "Pavillon Cambon Capucines",
    cover: "linear-gradient(135deg,#1a1f3a 0%,#2d1b4e 55%,#7a3aa8 100%)",
    accent: "#A78BFA",
    status: "active",
    progress: 64,
    guests: { invited: 420, confirmed: 287, declined: 31 },
    tickets: { sold: 0, capacity: 0, revenue: 0 },
    scans: { done: 0, total: 420 },
    description: "Soirée caritative annuelle au profit de la Fondation Lumière.",
  },
  {
    id: "mc_neon",
    title: "NEON Festival — Nuit 02",
    type: "sell",
    category: "Festival",
    date: "2026-07-04",
    time: "18:00",
    city: "Marseille",
    venue: "Friche Belle de Mai",
    cover: "linear-gradient(135deg,#0b1b2b 0%,#0e3a52 50%,#16d2c5 100%)",
    accent: "#16D2C5",
    status: "live",
    progress: 82,
    guests: { invited: 0, confirmed: 0, declined: 0 },
    tickets: { sold: 1842, capacity: 2400, revenue: 92100 },
    scans: { done: 1310, total: 1842 },
    description: "Deuxième nuit de la série électronique d'été.",
  },
  {
    id: "mc_summit",
    title: "Stripe-style Summit",
    type: "invite",
    category: "Conférence",
    date: "2026-10-09",
    time: "09:00",
    city: "Lyon",
    venue: "Centre des Congrès",
    cover: "linear-gradient(135deg,#0e0e10 0%,#1f1f24 60%,#d4af7a 100%)",
    accent: "#D4AF7A",
    status: "active",
    progress: 41,
    guests: { invited: 180, confirmed: 96, declined: 12 },
    tickets: { sold: 0, capacity: 0, revenue: 0 },
    scans: { done: 0, total: 180 },
    description: "Rencontres dirigeants — produit, design, ingénierie.",
  },
  {
    id: "mc_wedding",
    title: "Camille & Louis",
    type: "invite",
    category: "Mariage",
    date: "2026-06-21",
    time: "16:30",
    city: "Aix-en-Provence",
    venue: "Domaine de la Cride",
    cover: "linear-gradient(135deg,#2a1d1a 0%,#4a2e29 55%,#e8c39e 100%)",
    accent: "#E8C39E",
    status: "active",
    progress: 78,
    guests: { invited: 142, confirmed: 118, declined: 9 },
    tickets: { sold: 0, capacity: 0, revenue: 0 },
    scans: { done: 0, total: 142 },
    description: "Cérémonie laïque, dîner et soirée dansante.",
  },
  {
    id: "mc_runway",
    title: "Maison Vermeil — SS27",
    type: "invite",
    category: "Fashion Show",
    date: "2026-09-30",
    time: "19:30",
    city: "Paris",
    venue: "Palais de Tokyo",
    cover: "linear-gradient(135deg,#1a0d10 0%,#3a1822 55%,#c2185b 100%)",
    accent: "#F472B6",
    status: "draft",
    progress: 18,
    guests: { invited: 0, confirmed: 0, declined: 0 },
    tickets: { sold: 0, capacity: 0, revenue: 0 },
    scans: { done: 0, total: 0 },
    description: "Défilé printemps-été — collection capsule.",
  },
  {
    id: "mc_arena",
    title: "Arena Cup — Finale",
    type: "sell",
    category: "Sport",
    date: "2026-05-30",
    time: "20:45",
    city: "Bordeaux",
    venue: "Matmut Atlantique",
    cover: "linear-gradient(135deg,#0a1a14 0%,#0d3d2a 55%,#22c55e 100%)",
    accent: "#22C55E",
    status: "ended",
    progress: 100,
    guests: { invited: 0, confirmed: 0, declined: 0 },
    tickets: { sold: 38420, capacity: 42000, revenue: 1421400 },
    scans: { done: 37980, total: 38420 },
    description: "Finale du championnat — diffusion nationale.",
  },
];

export const activeMotherCardId = "mc_neon";

export const activity = [
  { id: "a1", actor: "Marie L.", action: "a confirmé sa présence", target: "Aurora Gala 2026", time: "il y a 3 min" },
  { id: "a2", actor: "Stripe Pay", action: "12 billets vendus", target: "NEON Festival", time: "il y a 8 min" },
  { id: "a3", actor: "Scanner #2", action: "Refus — billet déjà scanné", target: "NEON Festival", time: "il y a 14 min" },
  { id: "a4", actor: "Antoine K.", action: "a téléchargé son pass", target: "Stripe-style Summit", time: "il y a 22 min" },
  { id: "a5", actor: "Camille V.", action: "a ouvert son invitation", target: "Camille & Louis", time: "il y a 41 min" },
  { id: "a6", actor: "Système", action: "Rappel envoyé à 84 invités", target: "Aurora Gala 2026", time: "il y a 1 h" },
];

export const alerts = [
  { id: "al1", level: "warning" as const, title: "31 invités sans réponse", hint: "Aurora Gala — J-94" },
  { id: "al2", level: "info" as const, title: "Capacité bientôt atteinte", hint: "NEON Festival — 77%" },
];

export const checklist = [
  { id: "c1", label: "Identité visuelle validée", done: true },
  { id: "c2", label: "Invitations envoyées", done: true },
  { id: "c3", label: "Billetterie ouverte", done: true },
  { id: "c4", label: "Équipe scan briefée", done: false },
  { id: "c5", label: "Plan de salle finalisé", done: false },
  { id: "c6", label: "Brief sécurité signé", done: false },
];

export const invitationTiers = [
  { id: "i1", name: "Standard", count: 1240, color: "#9CA3AF" },
  { id: "i2", name: "VIP", count: 180, color: "#A78BFA" },
  { id: "i3", name: "VVIP", count: 42, color: "#F59E0B" },
  { id: "i4", name: "Sponsor", count: 28, color: "#10B981" },
  { id: "i5", name: "Partenaire", count: 64, color: "#3B82F6" },
  { id: "i6", name: "Presse", count: 36, color: "#EC4899" },
  { id: "i7", name: "Staff", count: 110, color: "#64748B" },
  { id: "i8", name: "Sécurité", count: 48, color: "#EF4444" },
];

export const ticketTypes = [
  { id: "t1", name: "Early Bird", price: 39, capacity: 600, sold: 600 },
  { id: "t2", name: "Regular", price: 59, capacity: 1200, sold: 982 },
  { id: "t3", name: "Last Call", price: 79, capacity: 400, sold: 218 },
  { id: "t4", name: "VIP Lounge", price: 189, capacity: 200, sold: 42 },
];

export const participants = {
  created: 2400, distributed: 2180, activated: 1842, scanned: 1310, remaining: 532,
};

export const team = [
  { id: "u1", name: "Léa Martin", role: "Productrice", initials: "LM" },
  { id: "u2", name: "Hugo Bernard", role: "Direction technique", initials: "HB" },
  { id: "u3", name: "Salma Khalil", role: "Hospitality", initials: "SK" },
  { id: "u4", name: "Théo Renard", role: "Scan lead", initials: "TR" },
  { id: "u5", name: "Inès Dupuy", role: "Communication", initials: "ID" },
];

export const partners = [
  { id: "p1", name: "Maison Bollinger", type: "Sponsor or", commission: 18, sales: 412 },
  { id: "p2", name: "Veepee", type: "Distributeur", commission: 12, sales: 1840 },
  { id: "p3", name: "Radio Nova", type: "Média", commission: 6, sales: 220 },
  { id: "p4", name: "Uber Black", type: "Mobilité", commission: 8, sales: 96 },
];

export const revenueBreakdown = [
  { id: "r1", label: "Billetterie", amount: 92100 },
  { id: "r2", label: "Sponsors", amount: 48000 },
  { id: "r3", label: "Bar & F&B", amount: 23400 },
  { id: "r4", label: "Merchandising", amount: 6800 },
];

export const revenueSeries = [
  12, 18, 26, 34, 31, 42, 58, 67, 71, 84, 92, 88, 96, 104,
];

export const access = {
  invitations: [
    { id: "in1", event: "Aurora Gala 2026", role: "VIP", date: "18 sept. 2026", color: "#A78BFA" },
    { id: "in2", event: "Camille & Louis", role: "Invité", date: "21 juin 2026", color: "#E8C39E" },
    { id: "in3", event: "Maison Vermeil SS27", role: "Presse", date: "30 sept. 2026", color: "#F472B6" },
  ],
  tickets: [
    { id: "tk1", event: "NEON Festival — Nuit 02", role: "Regular", date: "4 juil. 2026", color: "#16D2C5" },
    { id: "tk2", event: "Arena Cup — Finale", role: "Tribune Nord", date: "30 mai 2026", color: "#22C55E" },
  ],
  pass: [
    { id: "ps1", event: "Stripe-style Summit", role: "Speaker", date: "9 oct. 2026", color: "#D4AF7A" },
  ],
};

export const account = {
  name: "Alex Moreau",
  handle: "@alexmoreau",
  email: "alex@invora.io",
  city: "Paris, FR",
  passport: { id: "INV-9F2A-7K3L", issued: "12 mars 2025", level: "Gold" },
};

export const categories: MotherCardCategory[] = [
  "Mariage","Anniversaire","Gala","Concert","Festival","Conférence",
  "Salon","Sport","Networking","Formation","Exposition","Fashion Show",
];
