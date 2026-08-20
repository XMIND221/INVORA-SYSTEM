import type { OrganizerEventListItem } from '@/services/events.service';
import { mesAccesHref } from '@/lib/mes-acces-routes';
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
  const { event, inviter, vendre, scanner, partners, teamCount, badgeCount, hasCreativeKit } = input;
  const items: EventAutomationItem[] = [];
  const eventId = event.id;
  const isInviter = event.universe === 'inviter';

  if (event.status === 'draft') {
    items.push({
      id: 'publish',
      severity: 'high',
      label: 'Publier la Mother Card',
      detail: 'L\'événement est encore en brouillon.',
      route: `/(tabs)/evenements/${eventId}`,
    });
  }

  if (!hasCreativeKit) {
    items.push({
      id: 'supports',
      severity: 'medium',
      label: 'Mother Card à finaliser',
      detail: isInviter
        ? 'Finalisez votre Mother Card Signature en Distribution.'
        : 'Finalisez votre Mother Card Signature en Communication.',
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
      route: `/(tabs)/evenements/${eventId}/equipe`,
    });
  }

  if (teamCount === 0 && event.status !== 'draft') {
    items.push({
      id: 'team',
      severity: 'high',
      label: 'Équipe manquante',
      detail: 'Invitez staff et scanners.',
      route: `/(tabs)/evenements/${eventId}/equipe`,
    });
  }

  if (isInviter && inviter && inviter.sent === 0 && event.status === 'published') {
    items.push({
      id: 'invitations',
      severity: 'high',
      label: 'Distribution en attente',
      detail: 'Envoyez la Mother Card, le lien sécurisé et le code secret à vos invités.',
      route: mesAccesHref(eventId, { tab: 'distribute' }),
    });
  }

  if (!isInviter && vendre && vendre.ticketsSold === 0 && event.status === 'published') {
    items.push({
      id: 'tickets',
      severity: 'high',
      label: 'Aucune vente',
      detail: 'Partagez la Mother Card avec QR Achat et lien billetterie.',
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

  if (partners && partners.activePartners === 0 && event.status !== 'draft') {
    items.push({
      id: 'partners',
      severity: 'low',
      label: 'Partenaires absents',
      detail: 'Activez des campagnes partenaires.',
      route: `/(tabs)/evenements/${eventId}/partenaires`,
    });
  }

  return items.sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.severity] - order[b.severity];
  });
}
