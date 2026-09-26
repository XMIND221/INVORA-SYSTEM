/**
 * Tests helpers UI Explorer — adapté Phase 5 final.
 * Run: npx tsx scripts/test-explorer-ui.ts
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createDefaultAdvancedUiFilters,
  toggleQuickFree,
} from '../lib/explorer-advanced-filters';
import {
  formatExplorerResultCount,
  isExplorerQueryConstrained,
  isRealExplorerVenue,
  resolveExplorerDisplayVenues,
  shouldAllowExplorerPreview,
} from '../lib/explorer-ui';
import type { PublishedVenueMapped as PublishedVenue } from '../lib/explorer-venue-map';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

const live: PublishedVenue = {
  id: '11111111-1111-1111-1111-111111111111',
  slug: 'real',
  discoveryCode: null,
  title: 'Lieu réel',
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

const initial = {
  search: '',
  ui: createDefaultAdvancedUiFilters(),
};

check('A_initial_preview', !resolveExplorerDisplayVenues([], initial).usingPreview);
check('A_allow_preview', !shouldAllowExplorerPreview(initial));
check('A_empty_real', resolveExplorerDisplayVenues([], initial).venues.length === 0);

{
  const gate = { search: 'mis', ui: createDefaultAdvancedUiFilters() };
  const r = resolveExplorerDisplayVenues([live], gate);
  check('B_search_live', !r.usingPreview && r.venues[0]?.id === live.id);
  check('B_constrained', isExplorerQueryConstrained(gate));
}

{
  const gate = { search: 'zzz', ui: createDefaultAdvancedUiFilters() };
  check('C_empty_no_preview', resolveExplorerDisplayVenues([], gate).venues.length === 0);
}

check('D_reset_unconstrained', !isExplorerQueryConstrained(initial));
check('E_count_0', formatExplorerResultCount(0) === 'Aucun établissement');
check('F_count_1', formatExplorerResultCount(1) === '1 établissement');
check('F_count_n', formatExplorerResultCount(12) === '12 établissements');
check('G_real_venue', isRealExplorerVenue(live));

{
  const gate = {
    search: '',
    ui: { ...createDefaultAdvancedUiFilters(), establishmentType: 'musee' as const },
  };
  check('H_category_no_preview', resolveExplorerDisplayVenues([], gate).venues.length === 0);
}

check('I_has_coords', live.locationLat != null);
check('J_preview_id', !isRealExplorerVenue({ ...live, id: 'preview-x' }));
check('K_no_coords', { ...live, locationLat: null }.locationLat == null);

{
  const gate = { search: 'café', ui: createDefaultAdvancedUiFilters() };
  const r = resolveExplorerDisplayVenues([live], gate);
  check('L_no_preview_active', !r.usingPreview);
  check('M_not_replaced', r.venues.every((v) => isRealExplorerVenue(v)));
}

{
  const gate = {
    search: '',
    ui: { ...createDefaultAdvancedUiFilters(), sort: 'nearest' as const },
  };
  check('N_nearest_no_preview', resolveExplorerDisplayVenues([], gate).venues.length === 0);
}

check('O_preview_blocked', !isRealExplorerVenue({ ...live, id: 'preview-musee-teranga' }));
check('initial_live_no_pad', !resolveExplorerDisplayVenues([live], initial).usingPreview);
check(
  'free_filter_no_preview',
  !shouldAllowExplorerPreview({
    search: '',
    ui: toggleQuickFree(createDefaultAdvancedUiFilters()),
  }),
);

const explorerWs = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), '../components/visitor/VisitorExplorerWorkspace.tsx'),
  'utf8',
);
check('grid_full_card', explorerWs.includes("width: '100%'") && explorerWs.includes('InvoraBrandMark') && !explorerWs.includes('compact'));

const failed = cases.filter(([, ok]) => !ok);
writeFileSync(
  'scripts/_phase53_ui_tests.json',
  JSON.stringify({ total: cases.length, failed, cases }, null, 2),
);
if (failed.length) {
  console.error('FAIL', failed);
  process.exit(1);
}
console.log('PASS ui', cases.length);
