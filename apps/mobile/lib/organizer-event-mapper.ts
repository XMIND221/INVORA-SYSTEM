import type { Event } from '@invora-types/database';
import type { OrganizerEventRecord } from '@invora-types/organizer-event';
import type { EventStatus } from '@invora-types/event';

interface EventMetricsRow {
  views?: number;
  invitations_sent?: number;
  tickets_sold?: number;
  scans_total?: number;
  revenue_cents?: number;
  invitations_created?: number;
  invitations_opened?: number;
  invitations_claimed?: number;
  invitations_used?: number;
  organizer_revenue_fcfa?: number;
  invora_commission_fcfa?: number;
}

function formatDateLabel(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  // Heure de Dakar (UTC+0 toute l'année) : la même date que sur la carte invité, quel que soit l'appareil.
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', timeZone: 'UTC' }).toUpperCase();
}

function journeyStepFromStatus(status: EventStatus): number {
  switch (status) {
    case 'draft':
      return 0;
    case 'scheduled':
      return 1;
    case 'published':
      return 2;
    case 'live':
      return 3;
    case 'ended':
    case 'archived':
      return 4;
    default:
      return 1;
  }
}

function universeFlowStep(status: EventStatus, universe: Event['universe']): number {
  const base = journeyStepFromStatus(status);
  if (universe === 'inviter') return Math.min(base, 4);
  return Math.min(base, 3);
}

export function mapEventToOrganizerView(
  event: Event,
  metrics?: EventMetricsRow | null,
): OrganizerEventRecord {
  const capacity = event.capacity ?? 0;
  const invitationsSent = metrics?.invitations_sent ?? metrics?.invitations_created ?? 0;
  const ticketsSold = metrics?.tickets_sold ?? 0;
  const scans = metrics?.scans_total ?? metrics?.invitations_used ?? 0;
  const views = metrics?.views ?? 0;
  /** FCFA réel backend — `revenueEur` est un champ legacy (reconverti ×655 côté UI). */
  const revenueFcfa =
    metrics?.organizer_revenue_fcfa != null
      ? Number(metrics.organizer_revenue_fcfa)
      : Math.round(((metrics?.revenue_cents ?? 0) / 100) * 655);

  const accessesMax = event.universe === 'inviter' ? capacity : 0;
  const ticketsMax = event.universe === 'vendre' ? capacity : 0;

  const conversions =
    views > 0
      ? Math.round(((event.universe === 'inviter' ? invitationsSent : ticketsSold) / views) * 100)
      : 0;

  return {
    id: event.id,
    slug: event.slug,
    title: event.title,
    dateLabel: formatDateLabel(event.starts_at),
    location: event.location ?? '—',
    description: event.description ?? '',
    universe: event.universe,
    visibility: event.visibility,
    status: event.status,
    coverUrl: event.cover_url ?? null,
    locationAddress: event.location_address ?? null,
    isProfessionalVenue: event.is_professional_venue ?? false,
    venueProfile: event.venue_profile ?? {},
    journeyStep: journeyStepFromStatus(event.status),
    universeFlowStep: universeFlowStep(event.status, event.universe),
    metrics: {
      accesses: invitationsSent,
      accessesMax,
      tickets: ticketsSold,
      ticketsMax,
      scans,
      conversions,
      revenueEur: revenueFcfa / 655,
      partners: 0,
    },
    analytics: {
      views,
      invitationsSent,
      invitationsAccepted: metrics?.invitations_claimed ?? 0,
      ticketsSold,
      scansDone: scans,
      revenueFcfa,
      attendanceRate:
        invitationsSent > 0
          ? Math.round(((metrics?.invitations_used ?? scans) / invitationsSent) * 100)
          : views > 0
            ? Math.round((scans / views) * 100)
            : 0,
      activePartners: 0,
    },
  };
}
