export type Universe = "inviter" | "vendre";

export interface MockEvent {
  id: string;
  title: string;
  universe: Universe;
  dateLabel: string;
  location: string;
  category: string;
  status: "draft" | "published" | "archived";
  phase: "preparation" | "communication" | "jour-j" | "termine";
  coverUrl: string;
  // inviter
  sent?: number;
  totalAccess?: number;
  claimed?: number;
  scansToday?: number;
  // vendre
  ticketsSold?: number;
  grossRevenueFcfa?: number;
  ticketTypes?: number;
  // common
  publicLink: string;
  secretCode: string;
  countdown?: string;
}

export const mockEvents: MockEvent[] = [
  {
    id: "gala-invora-2026",
    title: "Gala INVORA 2026",
    universe: "inviter",
    dateLabel: "Sam 15 nov · 20h",
    location: "Dakar, Sénégal",
    category: "Gala",
    status: "published",
    phase: "preparation",
    coverUrl: "https://images.unsplash.com/photo-1531058020387-3be344556be6?w=800&q=80",
    sent: 12, totalAccess: 40, claimed: 8, scansToday: 0,
    publicLink: "invora.app/gala-invora-2026",
    secretCode: "GALA-7842",
    countdown: "J-127",
  },
  {
    id: "afro-vibes-festival",
    title: "Afro Vibes Festival",
    universe: "vendre",
    dateLabel: "Ven 12 déc · 19h",
    location: "Abidjan, Côte d'Ivoire",
    category: "Festival",
    status: "published",
    phase: "communication",
    coverUrl: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&q=80",
    ticketsSold: 156, grossRevenueFcfa: 7800000, ticketTypes: 3, scansToday: 0,
    publicLink: "invora.app/afro-vibes",
    secretCode: "AFRO-2024",
    countdown: "J-154",
  },
  {
    id: "summit-tech-dakar",
    title: "Summit Tech Dakar",
    universe: "inviter",
    dateLabel: "Aujourd'hui · 09h",
    location: "King Fahd Palace, Dakar",
    category: "Conférence",
    status: "published",
    phase: "jour-j",
    coverUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80",
    sent: 320, totalAccess: 350, claimed: 287, scansToday: 47,
    publicLink: "invora.app/summit-tech",
    secretCode: "TECH-9001",
    countdown: "Jour J",
  },
  {
    id: "nuit-blanche-2026",
    title: "Nuit Blanche 2026",
    universe: "vendre",
    dateLabel: "Sam 21 fév · 22h",
    location: "Marina Bay, Cotonou",
    category: "Soirée",
    status: "draft",
    phase: "preparation",
    coverUrl: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80",
    ticketsSold: 0, grossRevenueFcfa: 0, ticketTypes: 2,
    publicLink: "invora.app/nuit-blanche",
    secretCode: "NUIT-0001",
  },
];

export const mockUser = {
  name: "Amadou Diallo",
  email: "amadou@example.com",
  phone: "+221 77 123 45 67",
  avatarInitials: "AD",
  eventsCount: 4,
  passportScans: 128,
  invoraId: "INV-AD-77124",
  slug: "amadou-diallo",
};

export const mockGuests = [
  { id: "g1", name: "Fatou Ndiaye", access: "VIP", status: "claimed" as const, phone: "+221 77 001 22 33" },
  { id: "g2", name: "Moussa Sarr", access: "Standard", status: "sent" as const, phone: "+221 77 222 11 44" },
  { id: "g3", name: "Aïssatou Ba", access: "VIP", status: "claimed" as const, phone: "+221 77 333 55 66" },
  { id: "g4", name: "Cheikh Diop", access: "Standard", status: "pending" as const, phone: "+221 77 444 99 88" },
  { id: "g5", name: "Mariama Kane", access: "VIP", status: "sent" as const, phone: "+221 77 555 77 22" },
];

export const mockAccessTypes = [
  { id: "vip", name: "VIP", code: "GALA-VIP", quota: 20, claimed: 6 },
  { id: "std", name: "Standard", code: "GALA-STD", quota: 20, claimed: 2 },
];

export const mockTicketTypes = [
  { id: "early", name: "Early Bird", priceFcfa: 15000, stock: 100, sold: 87 },
  { id: "std", name: "Standard", priceFcfa: 25000, stock: 200, sold: 64 },
  { id: "vip", name: "VIP", priceFcfa: 75000, stock: 50, sold: 5 },
];

export const mockTransactions = [
  { id: "t1", label: "Vente · Early Bird ×3", amount: 45000, date: "Aujourd'hui · 14:32", type: "credit" as const },
  { id: "t2", label: "Vente · Standard ×1", amount: 25000, date: "Aujourd'hui · 11:08", type: "credit" as const },
  { id: "t3", label: "Frais service", amount: -2100, date: "Hier · 22:15", type: "debit" as const },
  { id: "t4", label: "Retrait Wave", amount: -500000, date: "12 nov · 09:00", type: "debit" as const },
  { id: "t5", label: "Vente · VIP ×2", amount: 150000, date: "11 nov · 18:42", type: "credit" as const },
];

export const mockActivity = [
  { id: "a1", text: "Fatou Ndiaye a réclamé son accès VIP", time: "il y a 2 min" },
  { id: "a2", text: "Scan validé — Moussa Sarr · Standard", time: "il y a 6 min" },
  { id: "a3", text: "Cheikh Diop a ouvert l'invitation", time: "il y a 14 min" },
  { id: "a4", text: "Nouvelle vente Early Bird ×2", time: "il y a 22 min" },
];

export const mockNotifications = [
  { id: "n1", title: "8 invités ont réclamé leur accès", time: "il y a 1h", read: false },
  { id: "n2", title: "Retrait Wave de 500 000 FCFA confirmé", time: "Hier", read: false },
  { id: "n3", title: "Mother Card publiée — Gala INVORA 2026", time: "12 nov", read: true },
];

export function fcfa(n: number) {
  return new Intl.NumberFormat("fr-FR").format(n) + " FCFA";
}

export function findEvent(id: string | undefined) {
  return mockEvents.find((e) => e.id === id) ?? mockEvents[0];
}
