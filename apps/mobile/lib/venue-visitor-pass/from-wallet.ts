import {
  venueVisitorDateLabel,
  venueVisitorTimeLabel,
  venueVisitorPriceLabel,
  type VenueVisitorPassLive,
} from './live';
import {
  composeBuyerHolderName,
  peopleOnVenueTicketLabel,
  reservationPassDateIso,
  ticketPricePassLabel,
} from '../buyer-identity';
import { ESTABLISHMENT_TYPES, type EstablishmentType } from '../../types/professional-application';
import type { DigitalPass } from '../../types/digital-pass';
import type { WalletAccess } from '../../types/wallet';

export function parseEstablishmentType(raw: string | null | undefined): EstablishmentType {
  const value = raw?.trim();
  if (value && (ESTABLISHMENT_TYPES as readonly string[]).includes(value)) {
    return value as EstablishmentType;
  }
  return 'autre';
}

export type WalletAccessWithSeats = WalletAccess & {
  ticketIndex?: number | null;
  ticketCount?: number;
};

/** Billet d’entrée établissement — pas une invitation orga / pass prestige. */
export function isVenueVisitorAccess(access: WalletAccess): boolean {
  return access.passKind === 'ticket' && access.isProfessionalVenue === true;
}

export function isVenueVisitorGuest(
  pass: DigitalPass,
  _venueEventIds?: ReadonlySet<string>,
): boolean {
  return pass.sourceKind === 'ticket';
}

export function partitionBuyerAccesses<T extends WalletAccess>(accesses: T[]): {
  visitor: T[];
  invitations: T[];
} {
  const visitor: T[] = [];
  const invitations: T[] = [];
  for (const row of accesses) {
    if (isVenueVisitorAccess(row)) visitor.push(row);
    else invitations.push(row);
  }
  return { visitor, invitations };
}

function passExtras(access: WalletAccessWithSeats): { label: string; value: string }[] | undefined {
  const extras: { label: string; value: string }[] = [];
  if (access.eventLocation?.trim()) {
    extras.push({ label: 'LIEU', value: access.eventLocation.trim() });
  }
  if (access.venueContactPhone?.trim()) {
    extras.push({ label: 'TÉL', value: access.venueContactPhone.trim() });
  }
  if (access.venueContactEmail?.trim()) {
    extras.push({ label: 'E-MAIL', value: access.venueContactEmail.trim() });
  }
  if (access.venueWebsite?.trim()) {
    extras.push({ label: 'WEB', value: access.venueWebsite.trim() });
  }
  if (access.offerConditions?.trim()) {
    extras.push({ label: 'CONDITIONS', value: access.offerConditions.trim() });
  }
  const count = access.ticketCount ?? 1;
  const index = access.ticketIndex;
  if (count > 1 && index != null && index > 0) {
    extras.push({ label: 'CARNET', value: `${index} / ${count}` });
  }
  return extras.length ? extras : undefined;
}

function purchasedQr(raw: string): string {
  const value = raw.trim();
  if (!value) return '';
  if (/^invora:\/\//i.test(value) || /^https?:\/\//i.test(value)) return value;
  return `invora://pass/${value}`;
}

export function venueVisitorLiveFromWallet(access: WalletAccessWithSeats): VenueVisitorPassLive {
  const dateIso = reservationPassDateIso({
    validFrom: access.offerValidFrom,
    eventStartsAt: access.eventDate,
  });
  const priceRaw = ticketPricePassLabel(access.ticketPriceFcfa);
  return {
    establishmentType: parseEstablishmentType(access.establishmentType),
    venueName: access.eventTitle.trim() || 'Établissement',
    venueLogoUri: access.venueLogoUri ?? null,
    coverUri: null,
    offerName: access.accessTypeLabel?.trim() || access.accessType?.trim() || 'Accès d’entrée',
    holderName: composeBuyerHolderName(null, null, access.holderName),
    dateLabel: venueVisitorDateLabel(dateIso),
    timeLabel: venueVisitorTimeLabel(dateIso),
    priceLabel: priceRaw ? venueVisitorPriceLabel(priceRaw) : 'ACCÈS',
    peopleLabel: peopleOnVenueTicketLabel(access.seatsCount ?? 1, access.accessTypeLabel),
    serial: access.accessCode?.trim() || access.accessId.slice(0, 8).toUpperCase(),
    qrValue: purchasedQr(access.qrCode || access.accessCode || access.publicToken || access.accessId),
    extras: passExtras(access),
  };
}

export function venueVisitorLiveFromGuest(
  pass: DigitalPass,
  establishmentType?: EstablishmentType | null,
): VenueVisitorPassLive {
  const raw = pass.qrPayload?.trim() || pass.reference?.trim() || pass.publicToken?.trim() || '';
  return {
    establishmentType: parseEstablishmentType(establishmentType),
    venueName: pass.event.title.trim() || 'Établissement',
    coverUri: null,
    offerName: pass.accessTypeLabel?.trim() || 'Accès d’entrée',
    holderName: pass.holderName?.trim() || 'Visiteur',
    dateLabel: venueVisitorDateLabel(pass.event.startsAt),
    timeLabel: venueVisitorTimeLabel(pass.event.startsAt),
    priceLabel: 'ACCÈS',
    peopleLabel: peopleOnVenueTicketLabel(1, pass.accessTypeLabel),
    serial: pass.reference.trim() || pass.passId.slice(0, 8).toUpperCase(),
    qrValue: purchasedQr(raw || pass.passId),
    extras: pass.event.location?.trim()
      ? [{ label: 'LIEU', value: pass.event.location.trim() }]
      : undefined,
  };
}
