import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { ExperienceUniverse } from '@/types/experience-create';
import { buildOfficialCardClaimUrl, buildTicketPurchaseUrl, shouldShowClaimQr, shouldShowPurchaseQr } from '@/lib/communication-card';
import type { InvoraCardProps } from '@/lib/invora-card/types';
import { invoraLightTheme } from '@/lib/invora-card/palette';
import { enrichInvoraCardProps } from '@/lib/invora-card/resolve-card-model';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';

type LiveLikeProps = {
  title: string;
  subtitle?: string;
  dateLabel?: string;
  location?: string;
  locationAddress?: string;
  coverUri?: string | null;
  coverUrl?: string | null;
  organizer?: string;
  categorySlug?: CreativeCategorySlug;
  categoryLabel?: string;
  universe?: ExperienceUniverse;
  mode?: InvoraCardProps['mode'];
  accessRoleLabel?: string;
  accessCode?: string;
  guestName?: string;
  qrValue?: string;
  purchaseUrl?: string;
  priceLabel?: string;
  claimUrl?: string;
  eventSlug?: string;
  eventId?: string;
  /** Carte sociale / story — jamais de QR (invitation et achat gardent le QR). */
  hideQr?: boolean;
};

export function invoraCardPropsFromLive(input: LiveLikeProps): InvoraCardProps {
  const universe = input.universe ?? 'inviter';
  const slug = input.categorySlug ?? '';
  const theme = invoraLightTheme(slug, universe);
  const location = input.location?.trim() || input.locationAddress?.trim() || '';
  const mode = input.mode ?? (input.guestName || input.accessRoleLabel ? 'access' : 'communication');
  const hideQr = input.hideQr === true;
  const purchaseUrl = hideQr
    ? undefined
    : (input.purchaseUrl ??
      (shouldShowPurchaseQr(universe, mode) && input.eventId
        ? buildTicketPurchaseUrl(input.eventSlug, input.eventId)
        : undefined));
  const claimUrl = hideQr
    ? undefined
    : (input.claimUrl ??
      (shouldShowClaimQr(universe, mode) && input.eventId
        ? buildOfficialCardClaimUrl(input.eventId, input.eventSlug)
        : undefined));

  const enriched = enrichInvoraCardProps({
    title: input.title.trim() || 'Votre événement',
    subtitle: input.subtitle?.trim() ?? '',
    dateLabel: input.dateLabel?.trim() ?? '',
    location: location || 'Lieu à confirmer',
    locationAddress: input.locationAddress?.trim() || location || 'Lieu à confirmer',
    coverUri: resolveEventCoverUri(input.coverUrl, input.coverUri),
    organizer: input.organizer?.trim() || 'INVORA',
    categoryLabel: input.categoryLabel?.trim() || theme.ambianceLabel,
    categorySlug: slug,
    universe,
    palette: theme,
    mode,
    accessRoleLabel: input.accessRoleLabel,
    accessCode: input.accessCode,
    guestName: input.guestName,
    qrValue: hideQr ? undefined : mode === 'access' ? input.qrValue : undefined,
    purchaseUrl,
    claimUrl,
    priceLabel: input.priceLabel,
  });

  if (!hideQr || !enriched.blocks) return enriched;
  return {
    ...enriched,
    claimUrl: undefined,
    purchaseUrl: undefined,
    qrValue: undefined,
    blocks: {
      ...enriched.blocks,
      showClaimQr: false,
      showPurchaseQr: false,
      showAccessQr: false,
    },
  };
}
