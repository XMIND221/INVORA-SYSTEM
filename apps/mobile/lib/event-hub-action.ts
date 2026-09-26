import type { OrganizerEventRecord } from '@invora-types/organizer-event';
import { detectEventHubPhase } from '@/lib/event-hub-os';
import type { InviterHubSummary } from '@/types/experience-hub';
import type { HubNextAction } from '@/types/experience-hub';

type EventLike = OrganizerEventRecord & { startsAt?: string | null };

/** Moteur unique — prochaine action événement (hub + liste + accueil) */
export function resolveEventAction(
  event: EventLike,
  inviter?: InviterHubSummary | null,
): HubNextAction {
  const { status, universe, metrics, analytics } = event;

  if (status === 'draft') {
    return { label: 'Créer les invitations', kind: 'complete_mother_card' };
  }
  if (status === 'cancelled') {
    return { label: "Voir l'aperçu", kind: 'view_summary' };
  }
  if (status === 'ended' || status === 'archived') {
    return { label: 'Voir le bilan', kind: 'view_summary' };
  }

  if (universe === 'inviter') {
    const registered = inviter?.created ?? metrics.accesses;
    const claimed = inviter?.claimed ?? analytics.invitationsAccepted;
    const sent = inviter?.sent ?? analytics.invitationsSent;
    const quota = inviter?.totalAccess ?? metrics.accessesMax;

    if (quota === 0 && registered === 0) {
      return { label: 'Configurer les accès', kind: 'configure_access' };
    }
    if (registered === 0 || (quota > 0 && registered < quota)) {
      return { label: 'Enregistrer les invités', kind: 'register_guests' };
    }
    if (sent === 0) {
      return { label: 'Distribution', kind: 'send_access' };
    }
    if (claimed === 0) {
      return { label: 'Suivre les réclamations', kind: 'view_summary' };
    }

    const phase = detectEventHubPhase(event, event.startsAt);
    if (phase === 'event_day' || analytics.scansDone < claimed) {
      return { label: 'Ouvrir le Jour J', kind: 'open_scanner' };
    }
    return { label: 'Suivre l\'événement', kind: 'manage_access' };
  }

  if (metrics.tickets === 0) {
    return { label: 'Créer les billets', kind: 'create_tickets' };
  }
  if (analytics.ticketsSold > 0 && analytics.scansDone < analytics.ticketsSold) {
    return { label: 'Ouvrir le scanner', kind: 'open_scanner' };
  }
  if (analytics.ticketsSold > 0) {
    return { label: 'Voir les ventes', kind: 'view_sales' };
  }
  return { label: 'Activer la billetterie', kind: 'create_tickets' };
}

/** @deprecated Utiliser resolveEventAction */
export const resolveEventHubAction = resolveEventAction;
