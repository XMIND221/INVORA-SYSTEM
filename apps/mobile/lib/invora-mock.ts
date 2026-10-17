export type Universe = 'inviter' | 'vendre';

/** Forme hub (données live via organizerEventToMockEvent) — plus de fixtures. */
export interface MockEvent {
  id: string;
  title: string;
  universe: Universe;
  dateLabel: string;
  location: string;
  category: string;
  status: 'draft' | 'published' | 'archived';
  phase: 'preparation' | 'communication' | 'jour-j' | 'termine';
  coverUrl: string;
  startsAt?: string | null;
  sent?: number;
  totalAccess?: number;
  claimed?: number;
  scansToday?: number;
  ticketsSold?: number;
  grossRevenueFcfa?: number;
  ticketTypes?: number;
  publicLink: string;
  secretCode: string;
  countdown?: string;
}

export function fcfa(n: number) {
  return new Intl.NumberFormat('fr-FR').format(n) + ' FCFA';
}
