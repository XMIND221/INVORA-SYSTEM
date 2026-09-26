import { supabase } from '@/lib/supabase';
import type { GeoPoint } from '@/lib/geo-distance';
import { isValidGeoPoint } from '@/lib/geo-distance';
import { isVenueDiscoveryUuid } from '@/lib/venue-discovery-key';
import {
  normalizeExplorerFilters,
  toListPublishedVenuesRpcParams,
  type ExplorerSearchFilters,
  type NormalizedExplorerFilters,
} from '@/lib/explorer-filters';
import {
  mapPublishedVenueRow,
  type PublishedVenueMapped,
} from '@/lib/explorer-venue-map';

export { mapPublishedVenueRow } from '@/lib/explorer-venue-map';

/** Miroir list_published_venues / get_published_venue (Phase 1 + 5.1 + profil public Phase 8). */
export type PublishedVenue = PublishedVenueMapped;

export function publishedVenuePoint(venue: PublishedVenue): GeoPoint | null {
  const p = { lat: venue.locationLat ?? NaN, lng: venue.locationLng ?? NaN };
  return isValidGeoPoint(p) ? p : null;
}

/**
 * Ancien appel Explorer — conservé pour compatibilité UI (Phase 5.3 migrera).
 * Ne pad pas avec preview.
 */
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
  return ((data ?? []) as Record<string, unknown>[]).map(mapPublishedVenueRow);
}

export class ExplorerSearchValidationError extends Error {
  readonly reason: string;

  constructor(reason: string) {
    super(`Filtres Explorer invalides: ${reason}`);
    this.name = 'ExplorerSearchValidationError';
    this.reason = reason;
  }
}

/**
 * Recherche avancée Explorer (Phase 5.2) — RPC Phase 5.1 sans padding preview.
 * @throws ExplorerSearchValidationError si filtres incohérents (ex. min > max)
 */
export async function searchPublishedVenues(
  input: ExplorerSearchFilters = {},
): Promise<PublishedVenue[]> {
  const normalized = normalizeExplorerFilters(input);
  if (!normalized.ok) {
    throw new ExplorerSearchValidationError(normalized.reason);
  }
  return searchPublishedVenuesNormalized(normalized.filters);
}

export async function searchPublishedVenuesNormalized(
  filters: NormalizedExplorerFilters,
): Promise<PublishedVenue[]> {
  const rpcParams = toListPublishedVenuesRpcParams(filters);
  const { data, error } = await supabase.rpc('list_published_venues', rpcParams);
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map(mapPublishedVenueRow);
}

/** Détail public d’un établissement (sécurité = même filtre que la liste). */
export async function getPublishedVenue(eventKey: string): Promise<PublishedVenue | null> {
  const resolvedId = await resolvePublishedVenueId(eventKey);
  if (!resolvedId) return null;

  const { data, error } = await supabase.rpc('get_published_venue', {
    p_event_id: resolvedId,
  });
  if (error) throw error;
  const rows = (data ?? []) as Record<string, unknown>[];
  if (rows.length === 0) return null;
  return mapPublishedVenueRow(rows[0]!);
}

/** LIEU-XXXXXX / slug / UUID → UUID événement. Null si introuvable. */
export async function resolvePublishedVenueId(eventKey: string): Promise<string | null> {
  const key = eventKey.trim();
  if (!key) return null;
  if (isVenueDiscoveryUuid(key)) return key;

  const { data, error } = await supabase.rpc('get_event_by_slug_or_id', { p_key: key });
  if (error) return null;
  if (!data || typeof data !== 'object') return null;
  const event = (data as { event?: { id?: string } }).event;
  const id = event?.id?.trim();
  return id || null;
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
