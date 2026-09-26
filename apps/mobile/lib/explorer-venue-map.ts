/**
 * Mapping rows list_published_venues → PublishedVenue (pur, sans Supabase).
 */

import { parseVenueFlags, type VenueOperatingFlags } from '@/lib/venue-readiness-playbook';

export type PublishedVenueMapped = {
  id: string;
  slug: string;
  discoveryCode: string | null;
  title: string;
  description: string | null;
  coverUrl: string | null;
  locationAddress: string | null;
  city: string | null;
  establishmentType: string | null;
  startsAt: string | null;
  endsAt?: string | null;
  locationLat: number | null;
  locationLng: number | null;
  minPriceCents: number | null;
  hasAvailableOffer: boolean;
  distanceKm: number | null;
  /** Champs profil public (get_published_venue Phase 8) — absents de la liste. */
  openingHours?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  website?: string | null;
  socialLinks?: Record<string, string> | null;
  galleryUrls?: string[];
  about?: string | null;
  history?: string | null;
  accessibility?: string | null;
  parking?: string | null;
  logoUrl?: string | null;
  afterPurchaseInvora?: string | null;
  onSiteOnly?: string | null;
  venueFlags?: VenueOperatingFlags | null;
};

function readCoord(row: Record<string, unknown>, ...keys: string[]): number | null {
  for (const key of keys) {
    const v = row[key];
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    if (typeof v === 'string' && v.trim() && Number.isFinite(Number(v))) return Number(v);
  }
  return null;
}

function readIntOrNull(value: unknown): number | null {
  if (value == null) return null;
  if (typeof value === 'number' && Number.isFinite(value)) return Math.trunc(value);
  if (typeof value === 'string' && value.trim() && Number.isFinite(Number(value))) {
    return Math.trunc(Number(value));
  }
  return null;
}

function readDistanceKm(value: unknown): number | null {
  if (value == null) return null;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() && Number.isFinite(Number(value))) {
    return Number(value);
  }
  return null;
}

function readOptionalText(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const t = value.trim();
  return t || null;
}

function readTextArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .map((v) => v.trim());
}

function readSocialLinks(value: unknown): Record<string, string> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const out: Record<string, string> = {};
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    if (typeof raw === 'string' && raw.trim()) out[key] = raw.trim();
  }
  return Object.keys(out).length ? out : null;
}

export function mapPublishedVenueRow(row: Record<string, unknown>): PublishedVenueMapped {
  return {
    id: String(row.id),
    slug: String(row.slug ?? ''),
    discoveryCode: readOptionalText(row.venue_discovery_code ?? row.venueDiscoveryCode),
    title: String(row.title ?? ''),
    description: (row.description as string | null) ?? null,
    coverUrl: (row.cover_url as string | null) ?? null,
    locationAddress: (row.location_address as string | null) ?? null,
    city: (row.city as string | null) ?? null,
    establishmentType: (row.establishment_type as string | null) ?? null,
    startsAt: (row.starts_at as string | null) ?? null,
    endsAt: (row.ends_at as string | null) ?? (row.endsAt as string | null) ?? null,
    locationLat: readCoord(row, 'location_lat', 'locationLat'),
    locationLng: readCoord(row, 'location_lng', 'locationLng'),
    minPriceCents: readIntOrNull(row.min_price_cents ?? row.minPriceCents),
    hasAvailableOffer: Boolean(row.has_available_offer ?? row.hasAvailableOffer ?? false),
    distanceKm: readDistanceKm(row.distance_km ?? row.distanceKm),
    openingHours: readOptionalText(row.opening_hours ?? row.openingHours),
    contactPhone: readOptionalText(row.contact_phone ?? row.contactPhone),
    contactEmail: readOptionalText(row.contact_email ?? row.contactEmail),
    website: readOptionalText(row.website),
    socialLinks: readSocialLinks(row.social_links ?? row.socialLinks),
    galleryUrls: readTextArray(row.gallery_urls ?? row.galleryUrls),
    about: readOptionalText(row.about),
    history: readOptionalText(row.history),
    accessibility: readOptionalText(row.accessibility),
    parking: readOptionalText(row.parking),
    logoUrl: readOptionalText(row.logo_url ?? row.logoUrl),
    afterPurchaseInvora: readOptionalText(row.after_purchase_invora ?? row.afterPurchaseInvora),
    onSiteOnly: readOptionalText(row.on_site_only ?? row.onSiteOnly),
    venueFlags: (() => {
      const raw = row.venue_flags ?? row.venueFlags;
      const parsed = parseVenueFlags(raw);
      return Object.keys(parsed).length ? parsed : null;
    })(),
  };
}
