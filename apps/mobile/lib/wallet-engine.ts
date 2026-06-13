import type { InvoraAccess, WalletHistoryEntry, WalletSectionTab } from '@invora-types/access';
import { inferPassVisualType } from '@/lib/wallet-premium';

export type WalletFilterKey =
  | 'all'
  | 'ticket'
  | 'invitation'
  | 'active'
  | 'used'
  | 'expired'
  | 'upcoming'
  | 'today'
  | 'vip'
  | 'staff'
  | 'partner';

export const WALLET_FILTERS: { key: WalletFilterKey; label: string }[] = [
  { key: 'all', label: 'Tous' },
  { key: 'upcoming', label: 'À venir' },
  { key: 'today', label: "Aujourd'hui" },
  { key: 'vip', label: 'VIP' },
  { key: 'ticket', label: 'Billets' },
  { key: 'invitation', label: 'Invitations' },
  { key: 'staff', label: 'Staff' },
  { key: 'partner', label: 'Partenaire' },
  { key: 'expired', label: 'Expirés' },
];

const ACTIVE_STATUSES = new Set(['created', 'distributed', 'opened', 'claimed']);

export function isActiveAccess(a: InvoraAccess): boolean {
  return ACTIVE_STATUSES.has(a.status);
}

export function filterWalletAccesses(
  list: InvoraAccess[],
  filter: WalletFilterKey,
  search: string,
): InvoraAccess[] {
  const q = search.trim().toLowerCase();
  return list.filter((a) => {
    if (filter === 'ticket' && a.passKind !== 'ticket') return false;
    if (filter === 'invitation' && a.passKind !== 'invitation') return false;
    if (filter === 'expired' && a.status !== 'expired') return false;
    if (filter === 'upcoming' && a.walletTab !== 'upcoming') return false;
    if (filter === 'today' && a.walletTab !== 'today') return false;
    if (filter === 'used' && a.status !== 'used' && a.status !== 'scanned') return false;
    if (filter === 'active' && !isActiveAccess(a)) return false;
    if (filter === 'vip' && inferPassVisualType(a) !== 'VIP') return false;
    if (filter === 'staff' && inferPassVisualType(a) !== 'STAFF') return false;
    if (filter === 'partner' && inferPassVisualType(a) !== 'PARTENAIRE') return false;
    if (!q) return true;
    const hay = [
      a.eventTitle,
      a.holderName,
      a.accessCode,
      a.accessTypeLabel,
      a.eventLocation,
      (a as InvoraAccess & { organizerName?: string }).organizerName,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
}

export function groupAccessByWalletTab(
  accesses: InvoraAccess[],
): Record<WalletSectionTab, InvoraAccess[]> {
  const tabs: Record<WalletSectionTab, InvoraAccess[]> = {
    today: [],
    upcoming: [],
    used: [],
    expired: [],
    cancelled: [],
  };
  for (const a of accesses) {
    tabs[a.walletTab].push(a);
  }
  return tabs;
}

export function buildWalletHistory(accesses: InvoraAccess[]): WalletHistoryEntry[] {
  const entries: WalletHistoryEntry[] = [];

  for (const a of accesses) {
    entries.push({
      id: `${a.accessId}-created`,
      at: a.createdAt,
      eventTitle: a.eventTitle,
      accessTypeLabel: a.accessTypeLabel,
      status: a.status,
      validation: 'Création',
      universe: a.universe,
    });

    if (a.claimedAt) {
      entries.push({
        id: `${a.accessId}-claimed`,
        at: a.claimedAt,
        eventTitle: a.eventTitle,
        accessTypeLabel: a.accessTypeLabel,
        status: a.status,
        validation: 'Réception / claim',
        universe: a.universe,
      });
    }

    if (a.status === 'distributed' || a.status === 'opened') {
      entries.push({
        id: `${a.accessId}-sent`,
        at: a.claimedAt ?? a.createdAt,
        eventTitle: a.eventTitle,
        accessTypeLabel: a.accessTypeLabel,
        status: a.status,
        validation: 'Partage / distribution',
        universe: a.universe,
      });
    }

    if (a.status === 'used' || a.status === 'scanned') {
      entries.push({
        id: `${a.accessId}-scan`,
        at: a.claimedAt ?? a.createdAt,
        eventTitle: a.eventTitle,
        accessTypeLabel: a.accessTypeLabel,
        status: a.status,
        validation: 'Validation scanner',
        universe: a.universe,
      });
    }

    if (a.status === 'expired') {
      entries.push({
        id: `${a.accessId}-expired`,
        at: a.claimedAt ?? a.createdAt,
        eventTitle: a.eventTitle,
        accessTypeLabel: a.accessTypeLabel,
        status: a.status,
        validation: 'Expiration',
        universe: a.universe,
      });
    }
  }

  return entries.sort((x, y) => Date.parse(y.at) - Date.parse(x.at));
}

export function formatAccessStatus(status: string): string {
  const map: Record<string, string> = {
    created: 'Créé',
    distributed: 'Envoyé',
    opened: 'Ouvert',
    claimed: 'Reçu',
    scanned: 'Utilisé',
    used: 'Utilisé',
    expired: 'Expiré',
    cancelled: 'Annulé',
  };
  return map[status] ?? status;
}

export type WalletDashboardStats = {
  active: number;
  tickets: number;
  invitations: number;
  expired: number;
  used: number;
  lastActivityAt: string | null;
};

export function buildWalletDashboard(
  accesses: InvoraAccess[],
  analytics?: { active: number; used: number; expired: number },
): WalletDashboardStats {
  const tickets = accesses.filter((a) => a.passKind === 'ticket').length;
  const invitations = accesses.filter((a) => a.passKind === 'invitation').length;
  const used = analytics?.used ?? accesses.filter((a) => a.status === 'used' || a.status === 'scanned').length;
  const expired = analytics?.expired ?? accesses.filter((a) => a.status === 'expired').length;
  const active =
    analytics?.active ?? accesses.filter((a) => isActiveAccess(a)).length;

  const last = [...accesses].sort((a, b) =>
    String(b.createdAt).localeCompare(String(a.createdAt)),
  )[0];

  return {
    active,
    tickets,
    invitations,
    expired,
    used,
    lastActivityAt: last?.createdAt ?? null,
  };
}

export const WALLET_PAGE_SIZE = 20;
