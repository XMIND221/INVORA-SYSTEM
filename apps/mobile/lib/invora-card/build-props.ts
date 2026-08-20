import type { ExperienceCreateDraft } from '@/types/experience-create';

import { buildTicketPurchaseUrl } from '@/lib/communication-card';

import { invoraLightTheme } from '@/lib/invora-card/palette';
import { enrichInvoraCardProps } from '@/lib/invora-card/resolve-card-model';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';

import type { InvoraCardProps } from '@/lib/invora-card/types';

import { formatFcfa } from '@/lib/format-fcfa';
import { vendreEntryPriceFcfa } from '@/lib/access-types';



export function dateLabelFromDraft(draft: Pick<ExperienceCreateDraft, 'date' | 'time'>): string {

  const d = draft.date.trim();

  const t = draft.time.trim();

  if (!d) return '';

  return t ? `${d} · ${t}` : d;

}



function priceLabelFromDraft(draft: ExperienceCreateDraft): string | undefined {
  if (draft.universe !== 'vendre') return undefined;
  const price = vendreEntryPriceFcfa(draft.participantRoles) ||
    parseInt(draft.ticketPriceFcfa.replace(/\s/g, ''), 10);
  if (!Number.isFinite(price) || price < 100) return undefined;
  return formatFcfa(price);
}



export function invoraCardPropsFromDraft(

  draft: ExperienceCreateDraft,

  overrides?: Partial<InvoraCardProps>,

): InvoraCardProps {

  const universe = draft.universe ?? 'inviter';

  const location = draft.location.trim() || draft.locationAddress.trim() || 'Lieu à confirmer';

  const theme = invoraLightTheme(draft.categorySlug, universe);

  return enrichInvoraCardProps({
    title: draft.title.trim() || draft.categoryLabel || 'Votre événement',
    subtitle: draft.subtitle.trim(),
    dateLabel: dateLabelFromDraft(draft),
    location,
    locationAddress: draft.locationAddress.trim() || location,
    coverUri: resolveEventCoverUri(draft.coverUrl, draft.coverUri),
    organizer: draft.organizer.trim() || 'INVORA',
    categoryLabel: draft.categoryLabel || theme.ambianceLabel,
    categorySlug: draft.categorySlug,
    universe,
    palette: theme,
    mode: 'communication',
    purchaseUrl: universe === 'vendre' ? buildTicketPurchaseUrl(undefined, 'preview') : undefined,
    priceLabel: priceLabelFromDraft(draft),
    ...overrides,
  });
}


