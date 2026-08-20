import { supabase } from '@/supabase/client';
import type { DiscoveredVenue, VenueSearchFilters } from '@/types/discovery';

function mapVenueRow(row: Record<string, unknown>): DiscoveredVenue {
  return {
    id: String(row.id),
    slug: String(row.slug ?? ''),
    title: String(row.title ?? ''),
    description: (row.description as string | null) ?? null,
    coverUrl: (row.cover_url as string | null) ?? null,
    locationAddress: (row.location_address as string | null) ?? null,
    city: (row.city as string | null) ?? null,
    establishmentType: (row.establishment_type as DiscoveredVenue['establishmentType']) ?? null,
    startsAt: (row.starts_at as string | null) ?? null,
  };
}

/** Découverte visiteur — lieux professionnels réellement publiés (RPC backend uniquement).
 * Mapping minimal rétrocompatible : colonnes Phase 5.1 ignorées volontairement
 * tant que le type DiscoveredVenue web ne les expose pas.
 */
export async function listPublishedVenues(
  filters: VenueSearchFilters = {},
  limit = 30,
  offset = 0,
): Promise<DiscoveredVenue[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, string | number | null>) => ReturnType<typeof supabase.rpc>
  )('list_published_venues', {
    p_search: filters.search?.trim() || null,
    p_establishment_type: filters.establishmentType ?? null,
    p_city: filters.city?.trim() || null,
    p_limit: limit,
    p_offset: offset,
  });

  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map(mapVenueRow);
}

export const discoveryService = {
  listVenues: listPublishedVenues,
};
