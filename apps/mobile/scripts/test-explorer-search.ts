/**
 * Tests unitaires Phase 5.2 — normalisation filtres + mapping RPC.
 * Run: npx tsx scripts/test-explorer-search.ts
 */
import { writeFileSync } from 'node:fs';
import {
  createDefaultExplorerFilters,
  explorerSearchQueryKey,
  mergeSessionGpsIntoFilters,
  normalizeExplorerFilters,
  resetExplorerFilters,
  toListPublishedVenuesRpcParams,
  type ExplorerSearchFilters,
} from '../lib/explorer-filters';
import { mapPublishedVenueRow } from '../lib/explorer-venue-map';

const cases: [string, boolean][] = [];

function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

// A. filtres vides
{
  const r = normalizeExplorerFilters({});
  check('A_empty_ok', r.ok);
  if (r.ok) {
    check('A_empty_sort_recent', r.filters.sort === 'recent');
    check('A_empty_offset_0', r.filters.offset === 0);
    check('A_empty_search_null', r.filters.search === null);
  }
}

// B. trim search
{
  const r = normalizeExplorerFilters({ search: '  Café  ' });
  check('B_trim', r.ok && r.filters.search === 'Café');
  const empty = normalizeExplorerFilters({ search: '   ' });
  check('B_blank_null', empty.ok && empty.filters.search === null);
}

// C. catégorie
{
  const r = normalizeExplorerFilters({ establishmentType: 'restaurant' });
  check('C_category', r.ok && r.filters.establishmentType === 'restaurant');
  const blank = normalizeExplorerFilters({ establishmentType: '' });
  check('C_category_blank', blank.ok && blank.filters.establishmentType === null);
}

// D. ville
{
  const r = normalizeExplorerFilters({ city: ' Dakar ' });
  check('D_city', r.ok && r.filters.city === 'Dakar');
}

// E. date
{
  const r = normalizeExplorerFilters({
    startAt: '2026-08-01T00:00:00.000Z',
    endAt: '2026-08-31T23:59:59.000Z',
  });
  check('E_dates', r.ok && !!r.filters.startAt && !!r.filters.endAt);
  const bad = normalizeExplorerFilters({ startAt: 'not-a-date' });
  check('E_invalid_date_omitted', bad.ok && bad.filters.startAt === null);
}

// F / G / H. prix
{
  const min = normalizeExplorerFilters({ minPriceCents: 1000 });
  check('F_price_min', min.ok && min.filters.minPriceCents === 1000);
  const max = normalizeExplorerFilters({ maxPriceCents: 5000 });
  check('G_price_max', max.ok && max.filters.maxPriceCents === 5000);
  const bad = normalizeExplorerFilters({ minPriceCents: 5000, maxPriceCents: 1000 });
  check('H_min_gt_max', !bad.ok && bad.reason === 'min_price_gt_max');
  const neg = normalizeExplorerFilters({ minPriceCents: -1 });
  check('H_negative_blocked', !neg.ok);
}

// I. disponibilité
{
  const r = normalizeExplorerFilters({ availableOnly: true });
  check('I_available', r.ok && r.filters.availableOnly === true);
}

// J / K. GPS
{
  const ok = normalizeExplorerFilters({
    latitude: 14.7167,
    longitude: -17.4677,
    radiusKm: 10,
  });
  check(
    'J_gps_valid',
    ok.ok &&
      ok.filters.latitude === 14.7167 &&
      ok.filters.longitude === -17.4677 &&
      ok.filters.radiusKm === 10,
  );
  const absent = normalizeExplorerFilters({ radiusKm: 10 });
  check(
    'K_gps_absent_radius_off',
    absent.ok &&
      absent.filters.latitude === null &&
      absent.filters.radiusKm === null,
  );
  const invalidLat = normalizeExplorerFilters({
    latitude: 200,
    longitude: 0,
    radiusKm: 5,
  });
  check(
    'K_gps_invalid',
    invalidLat.ok &&
      invalidLat.filters.latitude === null &&
      invalidLat.filters.radiusKm === null,
  );
}

// L / M. rayon
{
  const valid = normalizeExplorerFilters({
    latitude: 14.7,
    longitude: -17.4,
    radiusKm: 2.5,
  });
  check('L_radius_valid', valid.ok && valid.filters.radiusKm === 2.5);
  const invalid = normalizeExplorerFilters({
    latitude: 14.7,
    longitude: -17.4,
    radiusKm: 0,
  });
  check('M_radius_invalid', invalid.ok && invalid.filters.radiusKm === null);
  const negR = normalizeExplorerFilters({
    latitude: 14.7,
    longitude: -17.4,
    radiusKm: -3,
  });
  check('M_radius_negative', negR.ok && negR.filters.radiusKm === null);
}

// N–R. tri
for (const sort of [
  'recent',
  'nearest',
  'price_asc',
  'price_desc',
  'date_asc',
] as const) {
  const r = normalizeExplorerFilters({ sort });
  check(`N-R_sort_${sort}`, r.ok && r.filters.sort === sort);
}
{
  const bad = normalizeExplorerFilters({ sort: 'popularity' });
  check('N_sort_invalid_fallback', bad.ok && bad.filters.sort === 'recent');
}

// S. pagination
{
  const r = normalizeExplorerFilters({ limit: 500, offset: -2 });
  check('S_limit_cap', r.ok && r.filters.limit === 60);
  check('S_offset_floor', r.ok && r.filters.offset === 0);
  const page = normalizeExplorerFilters({ limit: 20, offset: 40 });
  check('S_pagination', page.ok && page.filters.limit === 20 && page.filters.offset === 40);
}

// T. reset
{
  const d = resetExplorerFilters();
  const def = createDefaultExplorerFilters();
  check(
    'T_reset',
    d.sort === 'recent' &&
      d.search === null &&
      d.availableOnly === false &&
      d.offset === 0 &&
      JSON.stringify(d) === JSON.stringify(def),
  );
}

// U / V. mapping RPC → TS
{
  const mapped = mapPublishedVenueRow({
    id: '11111111-1111-1111-1111-111111111111',
    slug: 'cafe',
    title: 'Café',
    description: null,
    cover_url: null,
    location_address: 'Plateau',
    city: 'Dakar',
    establishment_type: 'restaurant',
    starts_at: '2026-09-01T20:00:00+00:00',
    location_lat: 14.7,
    location_lng: -17.4,
    min_price_cents: 2500,
    has_available_offer: true,
    distance_km: 1.25,
  });
  check('U_map_id', mapped.id.startsWith('1111'));
  check('U_map_city', mapped.city === 'Dakar');
  check('V_minPriceCents', mapped.minPriceCents === 2500);
  check('V_hasAvailableOffer', mapped.hasAvailableOffer === true);
  check('V_distanceKm', mapped.distanceKm === 1.25);
}

// Params inutiles / invalides non envoyés
{
  const r = normalizeExplorerFilters({
    search: '  ',
    establishmentType: '',
    city: null,
    startAt: 'nope',
    radiusKm: -1,
    latitude: 999,
    longitude: 999,
    sort: 'hack',
  } as ExplorerSearchFilters);
  check('params_ok', r.ok);
  if (r.ok) {
    const rpc = toListPublishedVenuesRpcParams(r.filters);
    check('no_empty_search', rpc.p_search === null);
    check('no_empty_type', rpc.p_establishment_type === null);
    check('no_invalid_date', rpc.p_start_at === null);
    check('no_invalid_gps', rpc.p_lat === null && rpc.p_lng === null);
    check('no_invalid_radius', rpc.p_radius_km === null);
    check('sort_safe', rpc.p_sort === 'recent');
  }
}

// Query key stabilité
{
  const a = normalizeExplorerFilters({ search: 'x', sort: 'recent', limit: 30 });
  const b = normalizeExplorerFilters({ search: 'x', sort: 'recent', limit: 30, offset: 99 });
  check(
    'query_key_ignores_offset',
    a.ok &&
      b.ok &&
      JSON.stringify(explorerSearchQueryKey(a.filters)) ===
        JSON.stringify(explorerSearchQueryKey(b.filters)),
  );
}

// merge session GPS
{
  const merged = mergeSessionGpsIntoFilters(
    { sort: 'nearest', radiusKm: 5 },
    { lat: 14.7, lng: -17.4 },
  );
  check('merge_gps_nearest', merged.latitude === 14.7 && merged.longitude === -17.4);
  const noNeed = mergeSessionGpsIntoFilters({ sort: 'recent' }, { lat: 14.7, lng: -17.4 });
  check('merge_gps_skip_recent', noNeed.latitude == null);
  const keep = mergeSessionGpsIntoFilters(
    { sort: 'nearest', latitude: 1, longitude: 2 },
    { lat: 14.7, lng: -17.4 },
  );
  check('merge_gps_keep_explicit', keep.latitude === 1 && keep.longitude === 2);
}

const failed = cases.filter(([, ok]) => !ok);
writeFileSync(
  'scripts/_phase52_unit_tests.json',
  JSON.stringify({ total: cases.length, failed, cases }, null, 2),
);
if (failed.length) {
  console.error('FAIL', failed);
  process.exit(1);
}
console.log('PASS unit', cases.length);
