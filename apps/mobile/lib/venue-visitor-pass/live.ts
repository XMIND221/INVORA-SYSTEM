import type { EstablishmentType } from '@/types/professional-application';
import { peopleOnVenueTicketLabel } from '../buyer-identity';

export type VenueVisitorPassLive = {
  establishmentType: EstablishmentType;
  venueName: string;
  venueLogoUri?: string | null;
  coverUri?: string | null;
  offerName: string;
  holderName: string;
  dateLabel: string;
  timeLabel: string;
  priceLabel: string;
  peopleLabel?: string;
  serial: string;
  qrValue: string;
  /** Clé verso — le ZIP la fait tourner visuellement ; le scan lit le QR. */
  controlKey?: string | null;
  themeId?: string | null;
  extras?: { label: string; value: string }[];
};

/** ZIP `cleControle` : 8 hex, verso uniquement, format A7F3-91C2. */
export function venueVisitorControlKey(): string {
  const h = '0123456789ABCDEF';
  const nibble = () => {
    let s = '';
    for (let i = 0; i < 4; i++) s += h[Math.floor(Math.random() * 16)]!;
    return s;
  };
  return `${nibble()}-${nibble()}`;
}

export function safePassImageUri(uri?: string | null): string | null {
  const value = uri?.trim();
  if (!value) return null;
  if (/^(https?:|file:|content:|data:image\/)/i.test(value)) return value;
  return null;
}

export function venueVisitorDateLabel(iso?: string | null): string {
  if (!iso) return 'À l’entrée';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'À l’entrée';
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase();
}

export function venueVisitorPriceLabel(raw: string): string {
  const value = raw.trim();
  if (!value || /^gratuit$/i.test(value) || /^entr[ée]e\s+libre$/i.test(value)) {
    return 'ENTRÉE LIBRE';
  }
  return value.replace(/(\d)\s*FCFA/gi, '$1\u00a0FCFA');
}

export function venueVisitorTimeLabel(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

export function venueContactLine(input: {
  phone?: string | null;
  email?: string | null;
  website?: string | null;
}): string | null {
  const parts = [input.phone, input.email, input.website]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part));
  return parts.length ? parts.join(' · ') : null;
}

export function venueContactExtras(input: {
  location?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
}): { label: string; value: string }[] | undefined {
  const extras: { label: string; value: string }[] = [];
  if (input.location?.trim()) extras.push({ label: 'LIEU', value: input.location.trim() });
  if (input.phone?.trim()) extras.push({ label: 'TÉL', value: input.phone.trim() });
  if (input.email?.trim()) extras.push({ label: 'E-MAIL', value: input.email.trim() });
  if (input.website?.trim()) extras.push({ label: 'WEB', value: input.website.trim() });
  return extras.length ? extras : undefined;
}

export function venueVisitorLiveFromPublishedOffer(input: {
  establishmentType: EstablishmentType;
  venueName: string;
  coverUri?: string | null;
  venueLogoUri?: string | null;
  offerName: string;
  location?: string;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  priceLabel: string;
  holderName?: string;
  dateAt?: string | null;
  peopleLabel?: string;
}): VenueVisitorPassLive {
  const extras = venueContactExtras({
    location: input.location,
    phone: input.phone,
    email: input.email,
    website: input.website,
  });
  return {
    establishmentType: input.establishmentType,
    venueName: input.venueName.trim() || 'Établissement',
    coverUri: safePassImageUri(input.coverUri),
    venueLogoUri: safePassImageUri(input.venueLogoUri),
    offerName: input.offerName.trim() || 'Accès d’entrée',
    holderName: input.holderName?.trim() || 'Visiteur',
    dateLabel: venueVisitorDateLabel(input.dateAt),
    timeLabel: venueVisitorTimeLabel(input.dateAt),
    priceLabel: venueVisitorPriceLabel(input.priceLabel),
    peopleLabel: input.peopleLabel?.trim() || peopleOnVenueTicketLabel(1, input.offerName),
    serial: 'APERÇU',
    qrValue: 'INVORA:PREVIEW:OFFER',
    extras,
  };
}
