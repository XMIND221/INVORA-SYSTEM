import type { OrganizerEventRecord } from '@invora-types/organizer-event';
import type { HubNextAction } from '@/types/experience-hub';

/** Moteur unique — prochaine action événement (hub + liste) */
export function resolveEventAction(event: OrganizerEventRecord): HubNextAction {
  const { status, universe, metrics, analytics } = event;

  if (status === 'draft') {
    return { label: 'Créer la Mother Card', kind: 'complete_mother_card' };
  }
  if (status === 'cancelled') {
    return { label: "Voir l'aperçu", kind: 'view_summary' };
  }
  if (status === 'ended' || status === 'archived') {
    return { label: 'Voir le bilan', kind: 'view_summary' };
  }

  if (universe === 'inviter') {
    if (metrics.accesses === 0) {
      return { label: 'Créer les accès', kind: 'create_access' };
    }
    if (analytics.invitationsSent < metrics.accessesMax) {
      return { label: 'Envoyer les accès', kind: 'send_access' };
    }
    if (analytics.scansDone < analytics.invitationsSent) {
      return { label: 'Ouvrir le scanner', kind: 'open_scanner' };
    }
    return { label: 'Suivre les accès', kind: 'manage_access' };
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
