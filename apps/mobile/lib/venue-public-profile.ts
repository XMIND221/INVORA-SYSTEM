/**
 * Helpers purs — profil public établissement (Phase 8).
 * Médias réels uniquement. Aucun secret. Aucun calcul de prix métier.
 */

export const PUBLIC_VENUE_ABOUT_MAX = 220;

const PRIVATE_KEY_RE =
  /organizer|payout|resp_|access_token|accesstoken|qr|secure.?link|paytech|wallet|scanner|password|secret|iban|document|application_id/i;

export function isPublicHttpUrl(value: string | null | undefined): boolean {
  if (!value?.trim()) return false;
  try {
    const u = new URL(value.trim());
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function filterPublicMediaUrls(urls: Array<string | null | undefined>): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const raw of urls) {
    if (!raw?.trim()) continue;
    const v = raw.trim();
    if (!isPublicHttpUrl(v)) continue;
    if (seen.has(v)) continue;
    seen.add(v);
    out.push(v);
  }
  return out;
}

export function resolvePublicVenueMedia(input: {
  coverUrl?: string | null;
  galleryUrls?: string[] | null;
  resolveUri?: (raw: string) => string | null;
}): { cover: string | null; gallery: string[] } {
  const resolve = input.resolveUri ?? ((s: string) => s);
  const resolved = [input.coverUrl, ...(input.galleryUrls ?? [])].map((u) =>
    u?.trim() ? resolve(u) : null,
  );
  const gallery = filterPublicMediaUrls(resolved);
  return { cover: gallery[0] ?? null, gallery };
}

export function truncateAbout(
  text: string | null | undefined,
  max = PUBLIC_VENUE_ABOUT_MAX,
): { preview: string; truncated: boolean; full: string } {
  const full = (text ?? '').trim();
  if (!full) return { preview: '', truncated: false, full: '' };
  if (full.length <= max) return { preview: full, truncated: false, full };
  const cut = full.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  const preview = `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
  return { preview, truncated: true, full };
}

export function combineVenueAbout(input: {
  description?: string | null;
  about?: string | null;
  history?: string | null;
}): string | null {
  const parts = [input.about, input.history, input.description]
    .map((p) => p?.trim())
    .filter((p): p is string => !!p);
  if (parts.length === 0) return null;
  const unique: string[] = [];
  for (const p of parts) {
    if (!unique.includes(p)) unique.push(p);
  }
  return unique.join('\n\n');
}

export function sanitizeSocialLinks(
  value: Record<string, string> | null | undefined,
): { label: string; url: string }[] {
  if (!value) return [];
  const out: { label: string; url: string }[] = [];
  for (const [key, raw] of Object.entries(value)) {
    if (!isPublicHttpUrl(raw)) continue;
    const label = key.trim() || 'Lien';
    out.push({ label, url: raw.trim() });
  }
  return out;
}

export function sanitizePublicWebsite(url: string | null | undefined): string | null {
  if (!url?.trim()) return null;
  const raw = url.trim();
  const withProto = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return isPublicHttpUrl(withProto) ? withProto : null;
}

export function findLeakedPrivateKeys(row: Record<string, unknown>): string[] {
  return Object.keys(row).filter((k) => PRIVATE_KEY_RE.test(k));
}

export type VenuePublicEventCard = {
  eventId: string;
  title: string;
  startsAt: string;
  endsAt: string | null;
  location: string | null;
  minPriceCents: number | null;
  hasAvailableOffer: boolean;
};

export function buildVenuePublicEvents(input: {
  id: string;
  title: string;
  startsAt?: string | null;
  endsAt?: string | null;
  locationAddress?: string | null;
  city?: string | null;
  minPriceCents?: number | null;
  hasAvailableOffer?: boolean;
}): VenuePublicEventCard[] {
  if (!input.startsAt?.trim()) return [];
  const location =
    [input.locationAddress, input.city].map((p) => p?.trim()).filter(Boolean).join(' · ') || null;
  return [
    {
      eventId: input.id,
      title: input.title,
      startsAt: input.startsAt,
      endsAt: input.endsAt ?? null,
      location,
      minPriceCents: input.minPriceCents ?? null,
      hasAvailableOffer: Boolean(input.hasAvailableOffer),
    },
  ];
}

export function formatVenueEventWhen(iso: string | null | undefined): {
  date: string;
  time: string;
  label: string;
} | null {
  if (!iso?.trim()) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const date = d.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const time = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return { date, time, label: `${date} · ${time}` };
}

export function formatOfferSaleWindow(
  saleStartsAt?: string | null,
  saleEndsAt?: string | null,
): string | null {
  const start = saleStartsAt ? new Date(saleStartsAt) : null;
  const end = saleEndsAt ? new Date(saleEndsAt) : null;
  const startOk = start && !Number.isNaN(start.getTime());
  const endOk = end && !Number.isNaN(end.getTime());
  if (!startOk && !endOk) return null;
  const fmt = (d: Date) =>
    d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  if (startOk && endOk) return `Vente du ${fmt(start)} au ${fmt(end)}`;
  if (startOk) return `Vente à partir du ${fmt(start)}`;
  return `Vente jusqu’au ${fmt(end!)}`;
}

export function buildVenueActivityLines(input: {
  offerCount: number;
  hasAvailableOffer: boolean;
  hasEvent: boolean;
  minPriceLabel: string | null;
}): string[] {
  const lines: string[] = [];
  if (input.hasEvent) lines.push('Événement à venir');
  if (input.offerCount > 0) {
    lines.push(
      input.offerCount === 1
        ? '1 offre (billet ou pass)'
        : `${input.offerCount} offres (billets ou pass)`,
    );
  }
  if (input.minPriceLabel) lines.push(input.minPriceLabel);
  if (input.hasAvailableOffer) lines.push('Places encore disponibles');
  return lines;
}

export function venueHasPracticalInfo(input: {
  openingHours?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  website?: string | null;
  accessibility?: string | null;
  parking?: string | null;
  socialCount?: number;
}): boolean {
  return Boolean(
    input.openingHours?.trim() ||
      input.contactPhone?.trim() ||
      input.contactEmail?.trim() ||
      input.website?.trim() ||
      input.accessibility?.trim() ||
      input.parking?.trim() ||
      (input.socialCount ?? 0) > 0,
  );
}

export function isUnpublishedVenueResult(venue: unknown, error: unknown): 'error' | 'missing' | 'ok' {
  if (error) return 'error';
  if (venue == null) return 'missing';
  return 'ok';
}
