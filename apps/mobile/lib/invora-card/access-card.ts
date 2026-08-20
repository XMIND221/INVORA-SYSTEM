import { invoraLightTheme } from '@/lib/invora-card/palette';
import type { InvoraCardProps } from '@/lib/invora-card/types';
import {
  enrichInvoraCardProps,
  resolveAccessCodeFromLabel,
} from '@/lib/invora-card/resolve-card-model';

type AccessCardInput = {
  eventTitle: string;
  subtitle?: string;
  dateLabel: string;
  location: string;
  locationAddress: string;
  coverUri: string | null;
  organizer: string;
  categoryLabel: string;
  categorySlug: InvoraCardProps['categorySlug'];
  universe: InvoraCardProps['universe'];
  guestName: string;
  accessRoleLabel: string;
  accessTypeCode?: string;
  qrValue: string;
};

export function invoraAccessCardProps(input: AccessCardInput): InvoraCardProps {
  const theme = invoraLightTheme(input.categorySlug, input.universe);
  const accessCode =
    input.accessTypeCode ??
    resolveAccessCodeFromLabel(input.accessRoleLabel) ??
    'standard';

  const base: InvoraCardProps = {
    title: input.eventTitle,
    subtitle: input.subtitle ?? '',
    dateLabel: input.dateLabel,
    location: input.location,
    locationAddress: input.locationAddress,
    coverUri: input.coverUri,
    organizer: input.organizer,
    categoryLabel: input.categoryLabel || theme.ambianceLabel,
    categorySlug: input.categorySlug,
    universe: input.universe,
    palette: theme,
    mode: 'access',
    guestName: input.guestName,
    accessRoleLabel: input.accessRoleLabel,
    accessCode,
    qrValue: input.qrValue,
  };

  return enrichInvoraCardProps(base);
}
