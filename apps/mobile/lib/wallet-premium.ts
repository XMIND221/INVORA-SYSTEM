import type { InvoraAccess } from '@invora-types/access';
import type { WalletAccess } from '@/types/wallet';

export type WalletPassVisualType =
  | 'INVITATION'
  | 'BILLET'
  | 'VIP'
  | 'STAFF'
  | 'MEDIA'
  | 'PARTENAIRE';

export type SmartWalletStatusKey =
  | 'upcoming'
  | 'today'
  | 'soon'
  | 'open'
  | 'used'
  | 'expired'
  | 'cancelled'
  | 'refunded'
  | 'active';

export type SmartWalletStatus = {
  key: SmartWalletStatusKey;
  label: string;
  color: string;
  icon: string;
  pulse?: boolean;
};

export type PassTheme = {
  gradient: [string, string, string];
  accent: string;
  badge: string;
  icon: string;
};

export const PASS_THEMES: Record<WalletPassVisualType, PassTheme> = {
  INVITATION: {
    gradient: ['#1e3a5f', '#152238', '#0c1420'],
    accent: '#60a5fa',
    badge: 'Invitation',
    icon: 'mail-outline',
  },
  BILLET: {
    gradient: ['#3d1f5c', '#2a143f', '#160a22'],
    accent: '#c084fc',
    badge: 'Billet',
    icon: 'ticket-outline',
  },
  VIP: {
    gradient: ['#4a3728', '#2d2118', '#1a120c'],
    accent: '#fbbf24',
    badge: 'VIP',
    icon: 'diamond-outline',
  },
  STAFF: {
    gradient: ['#1f3d2e', '#142820', '#0a1810'],
    accent: '#34d399',
    badge: 'Staff',
    icon: 'shield-checkmark-outline',
  },
  MEDIA: {
    gradient: ['#3d1f2e', '#281420', '#180a14'],
    accent: '#f472b6',
    badge: 'Média',
    icon: 'camera-outline',
  },
  PARTENAIRE: {
    gradient: ['#1f2f4a', '#141f33', '#0a121f'],
    accent: '#38bdf8',
    badge: 'Partenaire',
    icon: 'people-outline',
  },
};

const MS_HOUR = 60 * 60 * 1000;
const MS_DAY = 24 * MS_HOUR;

export function inferPassVisualType(access: InvoraAccess): WalletPassVisualType {
  const label = `${access.accessType} ${access.accessTypeLabel}`.toLowerCase();
  if (label.includes('vip')) return 'VIP';
  if (label.includes('staff')) return 'STAFF';
  if (label.includes('media') || label.includes('média') || label.includes('press')) return 'MEDIA';
  if (label.includes('partenaire') || label.includes('partner')) return 'PARTENAIRE';
  return access.passKind === 'ticket' ? 'BILLET' : 'INVITATION';
}

export function getSmartWalletStatus(access: InvoraAccess): SmartWalletStatus {
  const status = access.status;
  if (status === 'cancelled') {
    return { key: 'cancelled', label: 'Annulé', color: '#ef4444', icon: 'close-circle-outline' };
  }
  if (status === 'expired') {
    return { key: 'expired', label: 'Expiré', color: '#f59e0b', icon: 'time-outline' };
  }
  if (status === 'used' || status === 'scanned') {
    return { key: 'used', label: 'Utilisé', color: '#a3a3a3', icon: 'checkmark-circle-outline' };
  }

  const eventMs = access.eventDate ? Date.parse(access.eventDate) : NaN;
  const now = Date.now();

  if (!Number.isNaN(eventMs)) {
    const diff = eventMs - now;
    if (diff <= MS_HOUR && diff > -MS_HOUR) {
      return {
        key: 'soon',
        label: diff > 0 ? 'Dans 1 heure' : 'Entrée ouverte',
        color: '#22c55e',
        icon: 'flash-outline',
        pulse: true,
      };
    }
    if (diff > 0 && diff <= MS_DAY) {
      const hours = Math.ceil(diff / MS_HOUR);
      return {
        key: 'today',
        label: hours <= 3 ? `Dans ${hours}h` : 'Aujourd\'hui',
        color: '#22c55e',
        icon: 'today-outline',
        pulse: hours <= 3,
      };
    }
    if (access.walletTab === 'today') {
      return { key: 'today', label: 'Aujourd\'hui', color: '#22c55e', icon: 'today-outline', pulse: true };
    }
    if (access.walletTab === 'upcoming') {
      return { key: 'upcoming', label: 'À venir', color: '#3b82f6', icon: 'calendar-outline' };
    }
  }

  if (status === 'opened') {
    return { key: 'open', label: 'Ouvert', color: '#8b5cf6', icon: 'eye-outline' };
  }

  return { key: 'active', label: 'Actif', color: '#22c55e', icon: 'ellipse-outline' };
}

export function getEventCountdown(eventDate?: string): string | null {
  if (!eventDate) return null;
  const eventMs = Date.parse(eventDate);
  if (Number.isNaN(eventMs)) return null;

  const now = Date.now();
  const diff = eventMs - now;

  if (diff < -MS_HOUR) return 'Terminé';
  if (diff <= 0) return 'Entrée ouverte';
  if (diff <= MS_HOUR) return 'Dans 1 heure';

  const days = Math.ceil(diff / MS_DAY);
  if (days === 1) return 'J-1';
  if (days <= 7) return `J-${days}`;
  if (days <= 30) return `J-${days}`;
  if (days > 30) return `J-${days}`;

  const hours = Math.ceil(diff / MS_HOUR);
  if (hours < 24) return `Dans ${hours}h`;
  return `J-${days}`;
}

export function sortWalletSmart(accesses: WalletAccess[]): WalletAccess[] {
  const score = (a: WalletAccess): number => {
    const smart = getSmartWalletStatus(a);
    if (smart.key === 'today' || smart.key === 'soon') return 0;
    if (smart.key === 'upcoming') return 100;
    if (smart.key === 'active' || smart.key === 'open') return 200;
    if (smart.key === 'used') return 500;
    return 900;
  };

  return [...accesses].sort((a, b) => {
    const sa = score(a);
    const sb = score(b);
    if (sa !== sb) return sa - sb;
    const da = a.eventDate ? Date.parse(a.eventDate) : Infinity;
    const db = b.eventDate ? Date.parse(b.eventDate) : Infinity;
    return da - db;
  });
}

export function buildSmartWalletSections(accesses: WalletAccess[]) {
  const sorted = sortWalletSmart(accesses);
  const featured = sorted.find((a) => {
    const s = getSmartWalletStatus(a);
    return s.key === 'today' || s.key === 'soon' || s.key === 'upcoming';
  }) ?? sorted[0];

  const showNow = sorted.filter((a) => {
    const s = getSmartWalletStatus(a);
    return s.key === 'today' || s.key === 'soon';
  });

  const upcoming = sorted.filter((a) => {
    const s = getSmartWalletStatus(a);
    return s.key === 'upcoming' && a.accessId !== featured?.accessId;
  });

  const archive = sorted.filter((a) => {
    const s = getSmartWalletStatus(a);
    return s.key === 'used' || s.key === 'expired' || s.key === 'cancelled';
  });

  const rest = sorted.filter(
    (a) =>
      !showNow.includes(a) &&
      !upcoming.includes(a) &&
      !archive.includes(a) &&
      a.accessId !== featured?.accessId,
  );

  return { featured, showNow, upcoming, rest, archive, sorted };
}

export type SmartWalletHomeStats = {
  active: number;
  upcoming: number;
  today: number;
  tickets: number;
  invitations: number;
  vip: number;
  expired: number;
  used: number;
};

export function buildSmartWalletHomeStats(accesses: WalletAccess[]): SmartWalletHomeStats {
  let upcoming = 0;
  let today = 0;
  let vip = 0;

  for (const a of accesses) {
    const s = getSmartWalletStatus(a);
    if (s.key === 'upcoming') upcoming += 1;
    if (s.key === 'today' || s.key === 'soon') today += 1;
    if (inferPassVisualType(a) === 'VIP') vip += 1;
  }

  return {
    active: accesses.filter((a) => !['used', 'scanned', 'expired', 'cancelled'].includes(a.status)).length,
    upcoming,
    today,
    tickets: accesses.filter((a) => a.passKind === 'ticket').length,
    invitations: accesses.filter((a) => a.passKind === 'invitation').length,
    vip,
    expired: accesses.filter((a) => a.status === 'expired').length,
    used: accesses.filter((a) => a.status === 'used' || a.status === 'scanned').length,
  };
}
