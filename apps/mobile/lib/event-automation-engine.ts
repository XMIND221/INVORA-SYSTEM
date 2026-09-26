import type { OrganizerEventListItem } from '@/services/events.service';
import { mesAccesHref } from './mes-acces-routes';
import type {
  InviterHubSummary,
  PartnerHubSummary,
  ScannerHubSummary,
  VendreHubSummary,
} from '@/types/experience-hub';
import type { EventAutomationItem } from '@/types/event-os';

export type AutomationInput = {
  event: OrganizerEventListItem;
  inviter: InviterHubSummary | null | undefined;
  vendre: VendreHubSummary | null | undefined;
  scanner: ScannerHubSummary | null | undefined;
  partners: PartnerHubSummary | null | undefined;
  teamCount: number;
  badgeCount: number;
  hasCreativeKit: boolean;
};

export function detectMissingSetup(input: AutomationInput): EventAutomationItem[] {
  const { event, inviter, vendre, scanner, teamCount, badgeCount, hasCreativeKit } = input;
  const items: EventAutomationItem[] = [];
  const eventId = event.id;
  const isInviter = event.universe === 'inviter';

  if (event.status === 'draft') {
    items.push({
      id: 'publish',
      severity: 'high',
      label: 'Publier les invitations',
      detail: 'L\'événement est encore en brouillon.',
      route: `/(tabs)/evenements/${eventId}`,
    });
  }

  if (!hasCreativeKit) {
    items.push({
      id: 'supports',
      severity: 'medium',
      label: 'Invitation à finaliser',
      detail: isInviter
        ? 'Finalisez votre invitation en Distribution.'
        : 'Finalisez votre événement en Communication.',
      route: isInviter
        ? mesAccesHref(eventId, { tab: 'distribute' })
        : `/(tabs)/evenements/${eventId}/studio`,
    });
  }

  if (badgeCount === 0 && event.status !== 'draft') {
    items.push({
      id: 'badges',
      severity: teamCount > 0 ? 'low' : 'medium',
      label: teamCount > 0 ? 'Badges en attente' : 'Badges manquants',
      detail:
        teamCount > 0
          ? 'Les badges seront émis à l\'invitation staff.'
          : 'Invitez l\'équipe pour émettre les badges.',
      route: `/(tabs)/evenements/${eventId}/jour-j`,
    });
  }

  if (teamCount === 0 && event.status !== 'draft') {
    items.push({
      id: 'team',
      severity: 'high',
      label: event.isProfessionalVenue ? 'Équipe FALCON manquante' : 'Équipe Sécurité manquante',
      detail: event.isProfessionalVenue
        ? 'Ajoutez des agents FALCON depuis Jour J (2 000 FCFA / siège scanner).'
        : 'Ajoutez des agents Sécurité depuis Jour J (1 000 FCFA / siège scanner).',
      route: `/(tabs)/evenements/${eventId}/jour-j`,
    });
  }

  if (isInviter && inviter && inviter.sent === 0 && event.status === 'published') {
    items.push({
      id: 'invitations',
      severity: 'high',
      label: 'Distribution en attente',
      detail: 'Envoyez l’invitation WhatsApp — lien et code secret.',
      route: mesAccesHref(eventId, { tab: 'distribute' }),
    });
  }

  if (!isInviter && vendre && vendre.ticketsSold === 0 && event.status === 'published') {
    items.push({
      id: 'tickets',
      severity: 'high',
      label: 'Aucune vente',
      detail: 'Partagez l’événement avec QR Achat et lien billetterie.',
      route: mesAccesHref(eventId),
    });
  }

  if (scanner && scanner.scansToday === 0 && (event.status === 'live' || event.status === 'published')) {
    items.push({
      id: 'scanner',
      severity: 'medium',
      label: 'Scanner inactif',
      detail: 'Aucun scan enregistré aujourd\'hui.',
      route: '/(tabs)/scanner',
    });
  }

  return items.sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.severity] - order[b.severity];
  });
}
