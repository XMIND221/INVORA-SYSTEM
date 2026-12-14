import { whatsappBold } from '@/lib/invora-official-code';
import { env } from '@/lib/env';
import type { DistributionCard } from '@/types/distribution';
import {
  buildOfficialCardClaimUrl,
  buildPremiumWhatsAppClaimMessage,
} from '@/lib/inviter-official-card-flow';

export function buildGuestInviteLink(token: string): string {
  return `${env.appUrl}/invite/${token}`;
}

export function buildPassLink(reference: string): string {
  return `${env.appUrl}/public/pass?code=${encodeURIComponent(reference)}`;
}

export function buildGuestShareMessage(
  card: DistributionCard,
  eventTitle: string,
  claimSecret: string,
  claimUrl?: string,
): string {
  void card;
  void eventTitle;
  return buildPremiumWhatsAppClaimMessage({
    claimUrl: claimUrl ?? card.shareLink,
    claimSecret,
  });
}

export function buildTeamShareMessage(card: DistributionCard, eventTitle: string): string {
  return `Badge équipe INVORA — ${eventTitle}\n${card.displayName} · ${card.accessLabel}\nCode : ${whatsappBold(card.accessCode)}\n${card.shareLink}`;
}

export function buildShareMessage(
  card: DistributionCard,
  eventTitle: string,
  options?: { officialClaimUrl?: string; claimSecret?: string },
): string {
  if (card.kind === 'team') {
    return buildTeamShareMessage(card, eventTitle);
  }
  const claimUrl = options?.officialClaimUrl ?? card.shareLink;
  const claimSecret = options?.claimSecret?.trim() ?? '';
  if (!claimSecret) {
    return buildPremiumWhatsAppClaimMessage({ claimUrl, claimSecret: '—' }).replace(
      ['```', '—', '```'].join('\n'),
      '(voir invitation organisateur)',
    );
  }
  return buildPremiumWhatsAppClaimMessage({ claimUrl, claimSecret });
}

export function buildBulkShareText(
  cards: DistributionCard[],
  eventTitle: string,
  options?: { officialClaimUrl?: string; eventId?: string; claimSecret?: string },
): string {
  const guests = cards.filter((c) => c.kind === 'guest');
  const team = cards.filter((c) => c.kind === 'team');
  const claimUrl =
    options?.officialClaimUrl ??
    (options?.eventId ? buildOfficialCardClaimUrl(options.eventId) : guests[0]?.shareLink ?? '');
  const claimSecret = options?.claimSecret?.trim() ?? '';

  if (guests.length === 0 && team.length > 0) {
    const header = `Badges équipe · ${eventTitle}\n`;
    const lines = team.map(
      (c) => `• ${c.displayName} (${c.accessLabel})\n${c.shareLink}`,
    );
    return `${header}\n${lines.join('\n\n')}`;
  }

  return buildPremiumWhatsAppClaimMessage({ claimUrl, claimSecret });
}
