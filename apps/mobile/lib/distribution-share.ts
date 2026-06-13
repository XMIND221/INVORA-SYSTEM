import { env } from '@/lib/env';
import type { DistributionCard } from '@/types/distribution';

export function buildGuestInviteLink(token: string): string {
  return `${env.appUrl}/invite/${token}`;
}

export function buildPassLink(reference: string): string {
  return `${env.appUrl}/public/pass?code=${encodeURIComponent(reference)}`;
}

export function buildGuestShareMessage(card: DistributionCard, eventTitle: string): string {
  return `Votre accès INVORA — ${eventTitle}\n${card.displayName} · ${card.accessLabel}\nCode : ${card.accessCode}\n${card.shareLink}`;
}

export function buildTeamShareMessage(card: DistributionCard, eventTitle: string): string {
  return `Badge équipe INVORA — ${eventTitle}\n${card.displayName} · ${card.accessLabel}\nCode : ${card.accessCode}\n${card.shareLink}`;
}

export function buildShareMessage(card: DistributionCard, eventTitle: string): string {
  return card.kind === 'team'
    ? buildTeamShareMessage(card, eventTitle)
    : buildGuestShareMessage(card, eventTitle);
}

export function buildEmailSubject(eventTitle: string, kind: 'guest' | 'team'): string {
  return kind === 'team'
    ? `Badge équipe — ${eventTitle}`
    : `Votre accès — ${eventTitle}`;
}
