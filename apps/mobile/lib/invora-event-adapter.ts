import type { OrganizerEventRecord } from '@invora-types/organizer-event';
import { buildOfficialCardClaimUrl } from '@/lib/inviter-official-card-flow';
import type { InviterHubSummary, ScannerHubSummary, VendreHubSummary } from '@/types/experience-hub';
import type { MockEvent, Universe } from '@/lib/invora-mock';

function eventPhase(
  status: string,
  scansToday: number,
): MockEvent['phase'] {
  if (status === 'live') return 'jour-j';
  if (scansToday > 0) return 'jour-j';
  if (status === 'published' || status === 'scheduled') return 'communication';
  return 'preparation';
}

function countdownLabel(startsAt: string | null | undefined): string | undefined {
  if (!startsAt) return undefined;
  const d = new Date(startsAt);
  if (Number.isNaN(d.getTime())) return undefined;
  const diff = Math.ceil((d.getTime() - Date.now()) / 86_400_000);
  if (diff === 0) return 'Jour J';
  if (diff > 0) return `J-${diff}`;
  return undefined;
}

export function organizerEventToMockEvent(
  event: OrganizerEventRecord & {
    coverUrl?: string | null;
    cover_url?: string | null;
    startsAt?: string | null;
    starts_at?: string | null;
    categorySlug?: string | null;
    creative_category?: string | null;
    slug?: string;
  },
  extras?: {
    inviter?: InviterHubSummary | null;
    vendre?: VendreHubSummary | null;
    scanner?: ScannerHubSummary | null;
    secretCode?: string;
    ticketTypes?: number;
  },
): MockEvent {
  const universe = event.universe as Universe;
  /** Uniquement le compteur « aujourd’hui » scanner — jamais le total lifetime. */
  const scansToday = extras?.scanner?.scansToday ?? 0;
  const slug = event.slug ?? event.id;
  const claimUrl = buildOfficialCardClaimUrl(event.id, slug);
  const startsAt = event.startsAt ?? event.starts_at ?? null;
  const cover =
    event.coverUrl?.trim() ||
    event.cover_url?.trim() ||
    '';
  const category =
    event.categorySlug ?? event.creative_category ?? 'Événement';

  return {
    id: event.id,
    title: event.title,
    universe,
    dateLabel: event.dateLabel,
    location: event.location,
    category,
    status:
      event.status === 'draft'
        ? 'draft'
        : event.status === 'archived'
          ? 'archived'
          : 'published',
    phase: eventPhase(event.status, scansToday),
    coverUrl: cover,
    startsAt,
    sent: extras?.inviter?.sent ?? event.metrics.accesses,
    totalAccess: extras?.inviter?.totalAccess ?? event.metrics.accessesMax,
    claimed: extras?.inviter?.claimed ?? event.analytics.invitationsAccepted,
    scansToday,
    ticketsSold: extras?.vendre?.ticketsSold ?? event.metrics.tickets,
    grossRevenueFcfa: extras?.vendre?.grossRevenueFcfa ?? Math.round(event.metrics.revenueEur * 655),
    ticketTypes: extras?.ticketTypes ?? extras?.vendre?.ticketTypesCount ?? 0,
    publicLink: claimUrl.replace(/^https?:\/\//, ''),
    secretCode: extras?.secretCode ?? '—',
    countdown: countdownLabel(startsAt),
  };
}

export function mapCategoryLabelToSlug(label: string): 'gala_prive' | 'gala' | 'conference' {
  const n = label.trim().toLowerCase();
  if (n.includes('conf')) return 'conference';
  if (n.includes('gala')) return 'gala';
  return 'gala_prive';
}
