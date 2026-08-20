import type { ActivityFeedItem } from '@/types/experience-hub';
import type { InviterHubSummary, ScannerHubSummary } from '@/types/experience-hub';
import type { EventActivityEntry } from '@/lib/event-management-mode';

export type TrustSignal = {
  id: string;
  icon: 'scan' | 'mail' | 'people' | 'refresh' | 'share' | 'ticket';
  label: string;
  detail: string;
  at?: string;
};

function formatRelative(iso: string): string {
  const diff = Date.now() - Date.parse(iso);
  if (Number.isNaN(diff)) return '';
  const min = Math.floor(diff / 60_000);
  if (min < 1) return 'À l\'instant';
  if (min < 60) return `Il y a ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `Il y a ${h} h`;
  const d = Math.floor(h / 24);
  return `Il y a ${d} j`;
}

type HubTrustInput = {
  activity: ActivityFeedItem[];
  governanceActivity?: EventActivityEntry[];
  scanner?: ScannerHubSummary | null;
  inviter?: InviterHubSummary | null;
  lastUpdatedAt?: string | null;
  lastDistributionAt?: string | null;
};

function governanceIcon(key?: string): TrustSignal['icon'] {
  if (!key) return 'refresh';
  if (key.startsWith('scanner')) return 'scan';
  if (key.startsWith('guests') || key.includes('invit')) return 'mail';
  if (key.startsWith('sales') || key.includes('ticket')) return 'ticket';
  if (key.startsWith('collaborator')) return 'people';
  return 'refresh';
}

export function buildTrustSignals(input: HubTrustInput): TrustSignal[] {
  const signals: TrustSignal[] = [];

  for (const entry of input.governanceActivity ?? []) {
    signals.push({
      id: `gov-${entry.id}`,
      icon: governanceIcon(entry.actionKey),
      label: entry.userName,
      detail: entry.action,
      at: entry.at,
    });
  }

  if (input.scanner?.lastScanAt) {
    signals.push({
      id: 'last-scan',
      icon: 'scan',
      label: 'Dernier scan',
      detail: input.scanner.lastScanHolder ?? 'Entrée validée',
      at: input.scanner.lastScanAt,
    });
  }

  const lastInvitation = input.activity.find((a) => a.kind === 'invitation');
  if (lastInvitation) {
    signals.push({
      id: 'last-invitation',
      icon: 'mail',
      label: 'Dernière invitation',
      detail: lastInvitation.detail ?? lastInvitation.label,
      at: lastInvitation.at,
    });
  } else if (input.inviter && input.inviter.sent > 0) {
    signals.push({
      id: 'invitations-sent',
      icon: 'mail',
      label: 'Invitations envoyées',
      detail: `${input.inviter.sent} accès distribués`,
    });
  }

  const lastSale = input.activity.find((a) => a.kind === 'sale');
  if (lastSale) {
    signals.push({
      id: 'last-sale',
      icon: 'ticket',
      label: 'Dernière vente',
      detail: lastSale.detail ?? lastSale.label,
      at: lastSale.at,
    });
  }

  const lastScanActivity = input.activity.find((a) => a.kind === 'scan');
  if (lastScanActivity && !signals.some((s) => s.id === 'last-scan')) {
    signals.push({
      id: 'activity-scan',
      icon: 'scan',
      label: 'Activité scan',
      detail: lastScanActivity.detail ?? lastScanActivity.label,
      at: lastScanActivity.at,
    });
  }

  if (input.lastDistributionAt) {
    signals.push({
      id: 'last-distribution',
      icon: 'share',
      label: 'Dernière distribution',
      detail: 'Accès partagés',
      at: input.lastDistributionAt,
    });
  }

  if (input.lastUpdatedAt) {
    signals.push({
      id: 'last-update',
      icon: 'refresh',
      label: 'Dernière mise à jour',
      detail: formatRelative(input.lastUpdatedAt) || 'Récemment',
      at: input.lastUpdatedAt,
    });
  }

  const publication = input.activity.find((a) => a.kind === 'publication');
  if (publication && signals.length < 5) {
    signals.push({
      id: 'published',
      icon: 'people',
      label: 'Univers publié',
      detail: publication.label,
      at: publication.at,
    });
  }

  return signals.slice(0, 5);
}

export function formatTrustTime(iso?: string): string {
  if (!iso) return '';
  return formatRelative(iso);
}
