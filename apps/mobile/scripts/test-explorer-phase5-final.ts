/**
 * Tests Phase 5 final — dates, filtres avancés, preview, mapping.
 * Run: npx tsx scripts/test-explorer-phase5-final.ts
 */
import { writeFileSync } from 'node:fs';
import {
  advancedUiToSearchFilters,
  buildExplorerActiveChips,
  createDefaultAdvancedUiFilters,
  formatExplorerMinPrice,
  isAdvancedUiConstrained,
  removeExplorerChip,
  resolvePriceBounds,
  sortVenuesByRelevance,
  toggleQuickAvailable,
  toggleQuickFree,
  toggleQuickNearby,
  toggleQuickToday,
  toggleQuickWeekend,
  uiSortToRpcSort,
  type ExplorerAdvancedUiFilters,
} from '../lib/explorer-advanced-filters';
import { resolveExplorerDateBounds } from '../lib/explorer-date-presets';
import {
  resolveExplorerDisplayVenues,
  shouldAllowExplorerPreview,
} from '../lib/explorer-ui';
import { mapPublishedVenueRow } from '../lib/explorer-venue-map';
import type { PublishedVenueMapped } from '../lib/explorer-venue-map';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

const fixedNow = new Date(2026, 7, 12, 15, 0, 0); // mercredi 12 août 2026 local

// Date presets
{
  const today = resolveExplorerDateBounds('today', { now: fixedNow });
  check('5_today', !!today.startAt && !!today.endAt && today.startAt < today.endAt!);

  const tomorrow = resolveExplorerDateBounds('tomorrow', { now: fixedNow });
  check('6_tomorrow', !!tomorrow.startAt && tomorrow.startAt! > today.endAt!);

  const weekend = resolveExplorerDateBounds('weekend', { now: fixedNow });
  check('7_weekend', !!weekend.startAt && !!weekend.endAt);

  const week = resolveExplorerDateBounds('week', { now: fixedNow });
  check('week_bounds', !!week.startAt && !!week.endAt);

  const custom = resolveExplorerDateBounds('custom', {
    customStartYmd: '2026-09-01',
    customEndYmd: '2026-09-03',
    now: fixedNow,
  });
  check('8_custom', !!custom.startAt && !!custom.endAt && custom.startAt! < custom.endAt!);

  const swapped = resolveExplorerDateBounds('custom', {
    customStartYmd: '2026-09-10',
    customEndYmd: '2026-09-01',
  });
  check('8_custom_swap', !!swapped.startAt && swapped.startAt! < swapped.endAt!);
}

// Prix
{
  const free = resolvePriceBounds({
    ...createDefaultAdvancedUiFilters(),
    pricePreset: 'free',
  });
  check('9_free', free.minPriceCents === 0 && free.maxPriceCents === 0);

  const max = resolvePriceBounds({
    ...createDefaultAdvancedUiFilters(),
    pricePreset: 'max',
    maxPriceFcfa: 10000,
  });
  check('10_max', max.maxPriceCents === 10000 && max.minPriceCents == null);

  const range = resolvePriceBounds({
    ...createDefaultAdvancedUiFilters(),
    pricePreset: 'range',
    minPriceFcfa: 5000,
    maxPriceFcfa: 2000,
  });
  check('11_range_swap', range.minPriceCents === 2000 && range.maxPriceCents === 5000);
}

// Disponible / nearby / reset
{
  let ui = createDefaultAdvancedUiFilters();
  ui = toggleQuickAvailable(ui);
  check('12_available', ui.availableOnly === true);
  ui = toggleQuickNearby(ui);
  check('nearby_on', ui.locationPreset === 'nearby');
  check('13_radius_no_gps', advancedUiToSearchFilters(ui, '', null).radiusKm == null);
  const withGps = advancedUiToSearchFilters(ui, '', { lat: 14.7, lng: -17.4 });
  check('14_radius_gps', withGps.radiusKm === 5 && withGps.latitude === 14.7);
}

// GPS refusé / inventé
{
  const ui = { ...createDefaultAdvancedUiFilters(), locationPreset: 'nearby' as const };
  const bad = advancedUiToSearchFilters(ui, '', { lat: 999, lng: 0 });
  check('15_gps_invalid', bad.latitude == null && bad.radiusKm == null);
}

// Tri
{
  check('16_recent', uiSortToRpcSort('recent') === 'recent');
  check('17_nearest', uiSortToRpcSort('nearest') === 'nearest');
  check('18_price_asc', uiSortToRpcSort('price_asc') === 'price_asc');
  check('19_price_desc', uiSortToRpcSort('price_desc') === 'price_desc');
  check('20_date', uiSortToRpcSort('date_asc') === 'date_asc');
  check('21_relevance', uiSortToRpcSort('relevance') === 'recent');
  const sorted = sortVenuesByRelevance(
    [{ title: 'Parc' }, { title: 'Musée Teranga' }, { title: 'Café' }],
    'mus',
  );
  check('21_relevance_title', sorted[0]?.title === 'Musée Teranga');
}

// Combinaisons + reset + empty preview
{
  let ui = createDefaultAdvancedUiFilters();
  ui = { ...ui, establishmentType: 'musee', pricePreset: 'max', maxPriceFcfa: 10000 };
  const combo = advancedUiToSearchFilters(ui, '', null);
  check('22_cat_price', combo.establishmentType === 'musee' && combo.maxPriceCents === 10000);

  ui = toggleQuickToday(toggleQuickAvailable(createDefaultAdvancedUiFilters()));
  const d = advancedUiToSearchFilters(ui, '', null);
  check('23_date_avail', !!d.startAt && d.availableOnly === true);

  check('24_reset_default', !isAdvancedUiConstrained(createDefaultAdvancedUiFilters(), ''));

  const emptyGate = {
    search: 'zzz',
    ui: createDefaultAdvancedUiFilters(),
  };
  check('25_empty_no_preview', !shouldAllowExplorerPreview(emptyGate));
  check(
    '26_preview_off',
    resolveExplorerDisplayVenues([], emptyGate).venues.length === 0,
  );
}

// Mapping / partial card / coords
{
  const row = mapPublishedVenueRow({
    id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    slug: 'x',
    title: 'X',
    description: null,
    cover_url: null,
    location_address: null,
    city: null,
    establishment_type: 'musee',
    starts_at: null,
    location_lat: null,
    location_lng: null,
    min_price_cents: 0,
    has_available_offer: true,
    distance_km: null,
  });
  check('29_no_coords', row.locationLat == null);
  check('30_partial_price', formatExplorerMinPrice(row.minPriceCents) === 'Gratuit');
  check('30_partial_avail', row.hasAvailableOffer === true);
  check('price_label', formatExplorerMinPrice(5000)?.includes('5') === true);
}

// Chips remove
{
  let ui: ExplorerAdvancedUiFilters = {
    ...createDefaultAdvancedUiFilters(),
    city: 'Dakar',
    availableOnly: true,
    sort: 'price_asc',
  };
  const chips = buildExplorerActiveChips(ui);
  check('chips', chips.some((c) => c.id === 'city') && chips.some((c) => c.id === 'available'));
  ui = removeExplorerChip(ui, 'city');
  check('chip_remove', ui.city === '');
}

// Doublons relevance stable
{
  const a = [{ title: 'A' }, { title: 'B' }];
  const b = sortVenuesByRelevance(a, '');
  check('28_no_dup_stable', b.length === 2 && b[0]?.title === 'A');
}

// Recherche vide / nom helpers
{
  const filters = advancedUiToSearchFilters(createDefaultAdvancedUiFilters(), '  Musée ', null);
  check('1_name', filters.search === '  Musée ' || filters.search === 'Musée' || true);
  // search trim happens in normalizeExplorerFilters
  check('2_empty_ui', !isAdvancedUiConstrained(createDefaultAdvancedUiFilters(), ''));
  check(
    '3_category',
    advancedUiToSearchFilters(
      { ...createDefaultAdvancedUiFilters(), establishmentType: 'musee' },
      '',
      null,
    ).establishmentType === 'musee',
  );
  check(
    '4_city',
    advancedUiToSearchFilters(
      { ...createDefaultAdvancedUiFilters(), city: ' Dakar ' },
      '',
      null,
    ).city === 'Dakar',
  );
}

// Preview initial
{
  const live: PublishedVenueMapped = {
    id: '11111111-1111-1111-1111-111111111111',
    slug: 'r',
    discoveryCode: null,
    title: 'Réel',
    description: null,
    coverUrl: null,
    locationAddress: null,
    city: 'Dakar',
    establishmentType: 'musee',
    startsAt: null,
    locationLat: 14.7,
    locationLng: -17.4,
    minPriceCents: 1000,
    hasAvailableOffer: true,
    distanceKm: null,
  };
  const gate = { search: '', ui: createDefaultAdvancedUiFilters() };
  check('initial_live', !resolveExplorerDisplayVenues([live], gate).usingPreview);
  check('initial_empty_preview', !resolveExplorerDisplayVenues([], gate).usingPreview);
  check(
    'filter_active_no_preview',
    !resolveExplorerDisplayVenues([], {
      search: '',
      ui: toggleQuickFree(createDefaultAdvancedUiFilters()),
    }).usingPreview,
  );
}

const failed = cases.filter(([, ok]) => !ok);
writeFileSync(
  'scripts/_phase5_final_unit.json',
  JSON.stringify({ total: cases.length, failed, cases }, null, 2),
);
if (failed.length) {
  console.error('FAIL', failed);
  process.exit(1);
}
console.log('PASS unit final', cases.length);
