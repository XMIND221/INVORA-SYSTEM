import { supabase } from '@/lib/supabase';
import type { GeoPoint } from '@/lib/geo-distance';
import { isValidGeoPoint } from '@/lib/geo-distance';

/** Miroir list_published_venues / get_published_venue (Phase 1 + lat/lng). */
export type PublishedVenue = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  coverUrl: string | null;
  locationAddress: string | null;
  city: string | null;
  establishmentType: string | null;
  startsAt: string | null;
  /** Nullable — absents si non renseignés côté établissement. */
  locationLat: number | null;
  locationLng: number | null;
};

export function publishedVenuePoint(venue: PublishedVenue): GeoPoint | null {
  const p = { lat: venue.locationLat ?? NaN, lng: venue.locationLng ?? NaN };
  return isValidGeoPoint(p) ? p : null;
}

function readCoord(row: Record<string, unknown>, ...keys: string[]): number | null {
  for (const key of keys) {
    const v = row[key];
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    if (typeof v === 'string' && v.trim() && Number.isFinite(Number(v))) return Number(v);
  }
  return null;
}

function mapRow(row: Record<string, unknown>): PublishedVenue {
  return {
    id: String(row.id),
    slug: String(row.slug ?? ''),
    title: String(row.title ?? ''),
    description: (row.description as string | null) ?? null,
    coverUrl: (row.cover_url as string | null) ?? null,
    locationAddress: (row.location_address as string | null) ?? null,
    city: (row.city as string | null) ?? null,
    establishmentType: (row.establishment_type as string | null) ?? null,
    startsAt: (row.starts_at as string | null) ?? null,
    locationLat: readCoord(row, 'location_lat', 'locationLat'),
    locationLng: readCoord(row, 'location_lng', 'locationLng'),
  };
}

export async function listPublishedVenues(params?: {
  search?: string;
  establishmentType?: string;
  city?: string;
  limit?: number;
  offset?: number;
}): Promise<PublishedVenue[]> {
  const { data, error } = await supabase.rpc('list_published_venues', {
    p_search: params?.search ?? null,
    p_establishment_type: params?.establishmentType ?? null,
    p_city: params?.city ?? null,
    p_limit: params?.limit ?? 30,
    p_offset: params?.offset ?? 0,
  });

  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map(mapRow);
}

/** Détail public d’un établissement (sécurité = même filtre que la liste). */
export async function getPublishedVenue(eventId: string): Promise<PublishedVenue | null> {
  const { data, error } = await supabase.rpc('get_published_venue', {
    p_event_id: eventId,
  });
  if (error) throw error;
  const rows = (data ?? []) as Record<string, unknown>[];
  if (rows.length === 0) return null;
  return mapRow(rows[0]!);
}

/** Offre publique d'un établissement — miroir exact de list_public_ticket_types. */
export type PublicOffer = {
  id: string;
  eventId: string;
  code: string;
  name: string;
  description: string | null;
  priceFcfa: number;
  quantity: number | null;
  soldCount: number;
  remaining: number | null;
  productKind: 'billet' | 'pass';
  validFrom: string | null;
  validUntil: string | null;
  entriesAllowed: number | null;
  conditions: string | null;
  saleStartsAt: string | null;
  saleEndsAt: string | null;
};

function mapPublicOfferRow(row: Record<string, unknown>): PublicOffer {
  const quantity = row.quantity != null ? Number(row.quantity) : null;
  const soldCount = Number(row.soldCount ?? 0);
  return {
    id: String(row.id),
    eventId: String(row.eventId),
    code: String(row.code ?? 'custom'),
    name: String(row.name ?? ''),
    description: (row.description as string | null) ?? null,
    priceFcfa: Number(row.priceFcfa ?? 0),
    quantity,
    soldCount,
    remaining: quantity != null ? Math.max(0, quantity - soldCount) : null,
    productKind: row.productKind === 'pass' ? 'pass' : 'billet',
    validFrom: (row.validFrom as string | null) ?? null,
    validUntil: (row.validUntil as string | null) ?? null,
    entriesAllowed: row.entriesAllowed != null ? Number(row.entriesAllowed) : null,
    conditions: (row.conditions as string | null) ?? null,
    saleStartsAt: (row.saleStartsAt as string | null) ?? null,
    saleEndsAt: (row.saleEndsAt as string | null) ?? null,
  };
}

export async function listPublicTicketTypesForVenue(eventId: string): Promise<PublicOffer[]> {
  const { data, error } = await supabase.rpc('list_public_ticket_types', { p_event_key: eventId });
  if (error) throw error;

  const payload = data as { types?: Record<string, unknown>[] } | null;
  return (payload?.types ?? []).map(mapPublicOfferRow);
}
