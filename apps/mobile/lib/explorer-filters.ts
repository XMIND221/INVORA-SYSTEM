/**
 * Filtres Explorer (Phase 5.2) — types + normalisation pour list_published_venues.
 * Pas de UI ; pas de calcul de stock ; GPS jamais inventé ni persisté ici.
 */

export const EXPLORER_SORT_MODES = [
  'recent',
  'nearest',
  'price_asc',
  'price_desc',
  'date_asc',
] as const;

export type ExplorerSortMode = (typeof EXPLORER_SORT_MODES)[number];

export const EXPLORER_PAGE_SIZE_DEFAULT = 30;
export const EXPLORER_PAGE_SIZE_MAX = 60;
export const EXPLORER_SEARCH_DEBOUNCE_MS = 300;

export type ExplorerSearchFilters = {
  search?: string | null;
  establishmentType?: string | null;
  city?: string | null;
  startAt?: string | null;
  endAt?: string | null;
  minPriceCents?: number | null;
  maxPriceCents?: number | null;
  availableOnly?: boolean | null;
  latitude?: number | null;
  longitude?: number | null;
  radiusKm?: number | null;
  sort?: ExplorerSortMode | string | null;
  limit?: number | null;
  offset?: number | null;
};

/** Filtres prêts pour RPC / query key (valeurs stables). */
export type NormalizedExplorerFilters = {
  search: string | null;
  establishmentType: string | null;
  city: string | null;
  startAt: string | null;
  endAt: string | null;
  minPriceCents: number | null;
  maxPriceCents: number | null;
  availableOnly: boolean;
  latitude: number | null;
  longitude: number | null;
  radiusKm: number | null;
  sort: ExplorerSortMode;
  limit: number;
  offset: number;
};

export type ExplorerFiltersNormalizeOk = {
  ok: true;
  filters: NormalizedExplorerFilters;
};

export type ExplorerFiltersNormalizeErr = {
  ok: false;
  reason: string;
};

export type ExplorerFiltersNormalizeResult =
  | ExplorerFiltersNormalizeOk
  | ExplorerFiltersNormalizeErr;

/** Payload exact list_published_venues (Phase 5.1). */
export type ListPublishedVenuesRpcParams = {
  p_search: string | null;
  p_establishment_type: string | null;
  p_city: string | null;
  p_limit: number;
  p_offset: number;
  p_start_at: string | null;
  p_end_at: string | null;
  p_min_price_cents: number | null;
  p_max_price_cents: number | null;
  p_available_only: boolean;
  p_lat: number | null;
  p_lng: number | null;
  p_radius_km: number | null;
  p_sort: ExplorerSortMode;
};

export function createDefaultExplorerFilters(): NormalizedExplorerFilters {
  return {
    search: null,
    establishmentType: null,
    city: null,
    startAt: null,
    endAt: null,
    minPriceCents: null,
    maxPriceCents: null,
    availableOnly: false,
    latitude: null,
    longitude: null,
    radiusKm: null,
    sort: 'recent',
    limit: EXPLORER_PAGE_SIZE_DEFAULT,
    offset: 0,
  };
}

/** Alias explicite pour reset Phase 5.3. */
export function resetExplorerFilters(): NormalizedExplorerFilters {
  return createDefaultExplorerFilters();
}

export function isExplorerSortMode(value: unknown): value is ExplorerSortMode {
  return (
    typeof value === 'string' &&
    (EXPLORER_SORT_MODES as readonly string[]).includes(value)
  );
}

function trimOrNull(value: unknown): string | null {
  if (value == null) return null;
  if (typeof value !== 'string') return null;
  const t = value.trim();
  return t.length ? t : null;
}

/** ISO TIMESTAMPTZ ; invalide → null (jamais envoyé). */
export function parseExplorerIsoDate(value: unknown): string | null {
  if (value == null || value === '') return null;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return value.toISOString();
  }
  if (typeof value !== 'string') return null;
  const raw = value.trim();
  if (!raw) return null;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

/** Entier ≥ 0 ; négatif / non fini → 'invalid'. */
export function parseExplorerPriceCents(
  value: unknown,
): number | null | 'invalid' {
  if (value == null || value === '') return null;
  if (typeof value !== 'number' || !Number.isFinite(value)) return 'invalid';
  if (value < 0) return 'invalid';
  return Math.trunc(value);
}

export function parseExplorerLimit(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return EXPLORER_PAGE_SIZE_DEFAULT;
  }
  return Math.min(
    EXPLORER_PAGE_SIZE_MAX,
    Math.max(1, Math.trunc(value)),
  );
}

export function parseExplorerOffset(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.trunc(value));
}

/**
 * Normalise les filtres avant RPC.
 * min > max → erreur explicite (pas d’appel incohérent).
 * GPS hors bornes / rayon ≤ 0 → désactivés (null), sans inventer de coords.
 */
export function normalizeExplorerFilters(
  input: ExplorerSearchFilters = {},
): ExplorerFiltersNormalizeResult {
  const search = trimOrNull(input.search);
  const establishmentType = trimOrNull(input.establishmentType);
  const city = trimOrNull(input.city);
  const startAt = parseExplorerIsoDate(input.startAt);
  const endAt = parseExplorerIsoDate(input.endAt);

  const minPriceCents = parseExplorerPriceCents(input.minPriceCents);
  if (minPriceCents === 'invalid') {
    return { ok: false, reason: 'invalid_min_price' };
  }
  const maxPriceCents = parseExplorerPriceCents(input.maxPriceCents);
  if (maxPriceCents === 'invalid') {
    return { ok: false, reason: 'invalid_max_price' };
  }
  if (
    minPriceCents != null &&
    maxPriceCents != null &&
    minPriceCents > maxPriceCents
  ) {
    return { ok: false, reason: 'min_price_gt_max' };
  }

  let latitude: number | null = null;
  let longitude: number | null = null;
  if (
    typeof input.latitude === 'number' &&
    Number.isFinite(input.latitude) &&
    typeof input.longitude === 'number' &&
    Number.isFinite(input.longitude) &&
    input.latitude >= -90 &&
    input.latitude <= 90 &&
    input.longitude >= -180 &&
    input.longitude <= 180
  ) {
    latitude = input.latitude;
    longitude = input.longitude;
  }

  let radiusKm: number | null = null;
  if (
    typeof input.radiusKm === 'number' &&
    Number.isFinite(input.radiusKm) &&
    input.radiusKm > 0
  ) {
    // Rayon sans GPS valide → désactivé (ne pas filtrer avec valeur inventée).
    if (latitude != null && longitude != null) {
      radiusKm = input.radiusKm;
    }
  }

  const sort: ExplorerSortMode = isExplorerSortMode(input.sort)
    ? input.sort
    : 'recent';

  return {
    ok: true,
    filters: {
      search,
      establishmentType,
      city,
      startAt,
      endAt,
      minPriceCents,
      maxPriceCents,
      availableOnly: Boolean(input.availableOnly),
      latitude,
      longitude,
      radiusKm,
      sort,
      limit: parseExplorerLimit(input.limit),
      offset: parseExplorerOffset(input.offset),
    },
  };
}

export function toListPublishedVenuesRpcParams(
  filters: NormalizedExplorerFilters,
): ListPublishedVenuesRpcParams {
  return {
    p_search: filters.search,
    p_establishment_type: filters.establishmentType,
    p_city: filters.city,
    p_limit: filters.limit,
    p_offset: filters.offset,
    p_start_at: filters.startAt,
    p_end_at: filters.endAt,
    p_min_price_cents: filters.minPriceCents,
    p_max_price_cents: filters.maxPriceCents,
    p_available_only: filters.availableOnly,
    p_lat: filters.latitude,
    p_lng: filters.longitude,
    p_radius_km: filters.radiusKm,
    p_sort: filters.sort,
  };
}

/** Query key stable (sans offset — géré par infinite query). */
export function explorerSearchQueryKey(
  filters: NormalizedExplorerFilters,
): readonly unknown[] {
  return [
    'explorer-search',
    filters.search,
    filters.establishmentType,
    filters.city,
    filters.startAt,
    filters.endAt,
    filters.minPriceCents,
    filters.maxPriceCents,
    filters.availableOnly,
    filters.latitude,
    filters.longitude,
    filters.radiusKm,
    filters.sort,
    filters.limit,
  ] as const;
}

/**
 * Fusionne lat/lng session si absents des filtres.
 * N’invente jamais de GPS ; n’écrit rien en stockage.
 */
export function mergeSessionGpsIntoFilters(
  filters: ExplorerSearchFilters,
  coords: { lat: number; lng: number } | null | undefined,
): ExplorerSearchFilters {
  const hasFilterGps =
    typeof filters.latitude === 'number' &&
    Number.isFinite(filters.latitude) &&
    typeof filters.longitude === 'number' &&
    Number.isFinite(filters.longitude);

  if (hasFilterGps || !coords) return filters;
  if (
    !Number.isFinite(coords.lat) ||
    !Number.isFinite(coords.lng) ||
    coords.lat < -90 ||
    coords.lat > 90 ||
    coords.lng < -180 ||
    coords.lng > 180
  ) {
    return filters;
  }

  const needsGps =
    filters.sort === 'nearest' ||
    (typeof filters.radiusKm === 'number' &&
      Number.isFinite(filters.radiusKm) &&
      filters.radiusKm > 0);

  if (!needsGps) return filters;

  return {
    ...filters,
    latitude: coords.lat,
    longitude: coords.lng,
  };
}
