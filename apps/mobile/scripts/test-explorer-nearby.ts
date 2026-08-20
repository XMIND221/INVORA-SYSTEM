/**
 * Tests Phase 11 — À proximité Explorer.
 * Run: npx tsx scripts/test-explorer-nearby.ts
 */
import { writeFileSync } from 'node:fs';
import {
  advancedUiToSearchFilters,
  createDefaultAdvancedUiFilters,
  isAdvancedUiConstrained,
  toggleQuickFree,
  toggleQuickNearby,
  toggleQuickToday,
} from '../lib/explorer-advanced-filters';
import {
  buildNearbyRailFilters,
  classifyNearbyGps,
  formatDistanceA11y,
  formatVenueDistanceLabel,
  isNearbyGpsReady,
  isNearbyMainMode,
  nearbyEmptyTitle,
  nearbyGpsPrompt,
  nearbyVenueA11y,
  nextNearbyRadius,
  shouldClientResortNearest,
  shouldShowNearbyRail,
} from '../lib/explorer-nearby';
import { toListPublishedVenuesRpcParams } from '../lib/explorer-filters';
import { formatDistanceLabel } from '../lib/geo-distance';
import {
  resolveExplorerDisplayVenues,
  shouldAllowExplorerPreview,
} from '../lib/explorer-ui';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

const dakar = { lat: 14.6937, lng: -17.4441 };
const venuePoint = { lat: 14.7, lng: -17.45 };

check('gps_ready', classifyNearbyGps({ status: 'granted', coords: dakar }) === 'ready');
check('gps_denied', classifyNearbyGps({ status: 'denied', coords: null }) === 'denied');
check('gps_no_coords', classifyNearbyGps({ status: 'granted', coords: null }) === 'unavailable');
check('gps_unknown', classifyNearbyGps({ status: 'unknown', coords: null }) === 'unknown');
check('gps_ready_flag', isNearbyGpsReady('ready') && !isNearbyGpsReady('denied'));

const defaultUi = createDefaultAdvancedUiFilters();
check(
  'rail_default_gps',
  shouldShowNearbyRail('ready', defaultUi, ''),
);
check(
  'rail_hidden_denied',
  !shouldShowNearbyRail('denied', defaultUi, ''),
);
check(
  'rail_hidden_search',
  !shouldShowNearbyRail('ready', defaultUi, 'musée'),
);
check(
  'rail_hidden_nearby_main',
  !shouldShowNearbyRail('ready', { ...defaultUi, locationPreset: 'nearby' }, ''),
);
check('main_nearby', isNearbyMainMode({ ...defaultUi, locationPreset: 'nearby' }));

const r1 = buildNearbyRailFilters(1, dakar);
check('radius_1', r1.radiusKm === 1 && r1.sort === 'nearest' && r1.latitude === dakar.lat);
const r5 = buildNearbyRailFilters(5, dakar);
check('radius_5', r5.radiusKm === 5);
const r10 = buildNearbyRailFilters(10, dakar);
check('radius_10', r10.radiusKm === 10);
const r25 = buildNearbyRailFilters(25, dakar);
check('radius_25', r25.radiusKm === 25);
check('radius_no_gps', buildNearbyRailFilters(5, null).radiusKm == null);
check('next_1', nextNearbyRadius(1) === 5);
check('next_25', nextNearbyRadius(25) === null);

const rpc = toListPublishedVenuesRpcParams({
  search: null,
  establishmentType: null,
  city: null,
  startAt: null,
  endAt: null,
  minPriceCents: null,
  maxPriceCents: null,
  availableOnly: false,
  latitude: dakar.lat,
  longitude: dakar.lng,
  radiusKm: 5,
  sort: 'nearest',
  limit: 8,
  offset: 0,
});
check('rpc_nearest', rpc.p_sort === 'nearest' && rpc.p_radius_km === 5 && rpc.p_lat === dakar.lat);

check('dist_m', formatDistanceLabel(350) === '350 m');
check('dist_km', formatVenueDistanceLabel({ distanceKm: 1.2, origin: dakar }) === '1,2 km');
check('dist_4_8', formatVenueDistanceLabel({ distanceKm: 4.8, origin: dakar }) === '4,8 km');
check('dist_unknown_no_origin', formatVenueDistanceLabel({ distanceKm: 1.2 }) === null);
check('dist_unknown_null', formatVenueDistanceLabel({ origin: dakar, distanceKm: null }) === null);
check(
  'dist_no_venue_coords',
  formatVenueDistanceLabel({ origin: dakar, venuePoint: null, distanceKm: null }) === null,
);
check(
  'dist_haversine',
  formatVenueDistanceLabel({ origin: dakar, venuePoint }) != null,
);
check('a11y_m', formatDistanceA11y('350 m') === 'à 350 mètres');
check('a11y_km', formatDistanceA11y('1,2 km') === 'à 1,2 kilomètres');
check('a11y_title', nearbyVenueA11y('Musée', '350 m').includes('350 mètres'));

check(
  'no_client_sort_server',
  !shouldClientResortNearest({
    sort: 'nearest',
    hasOrigin: true,
    venues: [{ distanceKm: 1.1 }, { distanceKm: 2.4 }],
  }),
);
check(
  'client_sort_missing',
  shouldClientResortNearest({
    sort: 'nearest',
    hasOrigin: true,
    venues: [{ distanceKm: null }, { distanceKm: 2 }],
  }),
);
check(
  'no_sort_without_gps',
  !shouldClientResortNearest({ sort: 'nearest', hasOrigin: false, venues: [{ distanceKm: 1 }] }),
);

check('empty_copy', nearbyEmptyTitle().includes('rayon'));
check(
  'denied_copy',
  nearbyGpsPrompt('denied').title.includes('position'),
);

const emptyNearby = resolveExplorerDisplayVenues([], {
  search: '',
  ui: { ...defaultUi, locationPreset: 'nearby' },
});
check('empty_no_preview', !emptyNearby.usingPreview && emptyNearby.venues.length === 0);

const searchGate = { search: 'musée', ui: defaultUi };
check('compat_search', isAdvancedUiConstrained(defaultUi, 'musée'));
check('compat_search_no_preview', !shouldAllowExplorerPreview(searchGate));

const catUi = { ...defaultUi, establishmentType: 'musee' as const };
check('compat_cat', isAdvancedUiConstrained(catUi, ''));
check('compat_cat_no_preview', resolveExplorerDisplayVenues([], { search: '', ui: catUi }).venues.length === 0);

const priceUi = toggleQuickFree(defaultUi);
const priceFilters = advancedUiToSearchFilters(priceUi, '', dakar);
check('compat_price', priceFilters.maxPriceCents === 0);

const availUi = { ...defaultUi, availableOnly: true };
check('compat_avail', advancedUiToSearchFilters(availUi, '', null).availableOnly === true);

const dateUi = toggleQuickToday(defaultUi);
check('compat_date', isAdvancedUiConstrained(dateUi, ''));

const pageFilters = advancedUiToSearchFilters(defaultUi, '', null);
check('pagination_limit', pageFilters.limit === 30 && pageFilters.offset === 0);

const nearbyUi = toggleQuickNearby(defaultUi);
const nearbyFilters = advancedUiToSearchFilters(nearbyUi, '', dakar);
check('nearby_sort', nearbyFilters.sort === 'recent' || nearbyFilters.radiusKm === 5);
check('nearby_radius_gps', nearbyFilters.radiusKm === 5 && nearbyFilters.latitude === dakar.lat);

const resetUi = createDefaultAdvancedUiFilters();
check('reset_unconstrained', !isAdvancedUiConstrained(resetUi, ''));

const failed = cases.filter(([, ok]) => !ok);
writeFileSync(
  'scripts/_phase11_explorer_nearby_tests.json',
  JSON.stringify({ cases, failed }, null, 2),
);
if (failed.length) {
  console.error('FAIL', failed);
  process.exit(1);
}
console.log('PASS', cases.length);
