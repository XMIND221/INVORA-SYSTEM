import type { ExperienceUniverse } from '@/types/experience-create';
import type { InvoraCardMode } from '@/lib/invora-card/types';
import { OFFICIAL_INVORA_CARD } from '@/lib/invora-supports';
import { buildEventPublicShareUrl, buildVenueExplorerUrl } from '@/lib/public-links';

/** Canvas master — Carte Officielle INVORA 9:16 */
export const COMMUNICATION_CARD_WIDTH = OFFICIAL_INVORA_CARD.width;
export const COMMUNICATION_CARD_HEIGHT = OFFICIAL_INVORA_CARD.height;

/**
 * Exports dérivés — même design, recadrage automatique côté moteur.
 * @internal Ne jamais exposer ces formats dans l'interface utilisateur.
 */
export type CommunicationExportKind =
  | 'official'
  | 'affiche'
  | 'story_instagram'
  | 'story_whatsapp'
  | 'story_snapchat'
  | 'facebook'
  | 'couverture'
  | 'partage_web'
  | 'post_social';

export type CommunicationExportFormat = {
  kind: CommunicationExportKind;
  label: string;
  channel: string;
  width: number;
  height: number;
  aspectRatio: number;
};

/** @internal */
export const COMMUNICATION_EXPORT_FORMATS: CommunicationExportFormat[] = [
  {
    kind: 'official',
    label: OFFICIAL_INVORA_CARD.title,
    channel: 'Master 9:16',
    width: OFFICIAL_INVORA_CARD.width,
    height: OFFICIAL_INVORA_CARD.height,
    aspectRatio: OFFICIAL_INVORA_CARD.aspectRatio,
  },
  { kind: 'affiche', label: 'Affiche', channel: 'Print', width: 1080, height: 1920, aspectRatio: 9 / 16 },
  { kind: 'story_instagram', label: 'Story', channel: 'Instagram', width: 1080, height: 1920, aspectRatio: 9 / 16 },
  { kind: 'story_whatsapp', label: 'Story', channel: 'WhatsApp', width: 1080, height: 1920, aspectRatio: 9 / 16 },
  { kind: 'story_snapchat', label: 'Story', channel: 'Snapchat', width: 1080, height: 1920, aspectRatio: 9 / 16 },
  { kind: 'facebook', label: 'Facebook', channel: 'Facebook', width: 1200, height: 628, aspectRatio: 1.91 },
  { kind: 'couverture', label: 'Couverture', channel: 'Événement', width: 1080, height: 1920, aspectRatio: 9 / 16 },
  { kind: 'partage_web', label: 'Web', channel: 'Lien public', width: 1200, height: 630, aspectRatio: 1.91 },
  { kind: 'post_social', label: 'Post', channel: 'Réseaux', width: 1080, height: 1080, aspectRatio: 1 },
];

export function communicationExportFormat(kind: CommunicationExportKind): CommunicationExportFormat {
  return COMMUNICATION_EXPORT_FORMATS.find((f) => f.kind === kind) ?? COMMUNICATION_EXPORT_FORMATS[0];
}

export function normalizeCardMode(mode?: InvoraCardMode): InvoraCardMode {
  if (mode === 'publish') return 'communication';
  return mode ?? 'communication';
}

export function isAccessCardMode(mode?: InvoraCardMode): boolean {
  return normalizeCardMode(mode) === 'access';
}

export function isCommunicationCardMode(mode?: InvoraCardMode): boolean {
  return normalizeCardMode(mode) === 'communication';
}

/** VENDRE · communication : QR achat billetterie. */
export function shouldShowPurchaseQr(universe: ExperienceUniverse, mode?: InvoraCardMode): boolean {
  return universe === 'vendre' && isCommunicationCardMode(mode);
}

/** INVITER · communication : QR sécurisé réclamation d'accès (Carte Officielle distribuée). */
export function shouldShowClaimQr(universe: ExperienceUniverse, mode?: InvoraCardMode): boolean {
  return universe === 'inviter' && isCommunicationCardMode(mode);
}

export function buildEventPublicUrl(slug: string | undefined, eventId: string): string {
  return buildEventPublicShareUrl(eventId, slug);
}

export function buildTicketPurchaseUrl(slug: string | undefined, eventId: string): string {
  return buildVenueExplorerUrl(eventId);
}

export function communicationCardTagline(universe: ExperienceUniverse): string {
  return universe === 'vendre'
    ? 'Le public achète son accès — QR Achat & billetterie'
    : 'Je choisis qui entre — lien sécurisé & code secret';
}

export { buildOfficialCardClaimUrl, buildOfficialCardQrPayload } from '@/lib/inviter-official-card-flow';
