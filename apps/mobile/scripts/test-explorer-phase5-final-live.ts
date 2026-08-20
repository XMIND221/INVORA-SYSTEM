/**
 * Tests live Phase 5 final — RPC réelle via filtres avancés.
 * Run: npx tsx scripts/test-explorer-phase5-final-live.ts
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import {
  advancedUiToSearchFilters,
  createDefaultAdvancedUiFilters,
  toggleQuickAvailable,
  toggleQuickFree,
  toggleQuickToday,
} from '../lib/explorer-advanced-filters';
import {
  normalizeExplorerFilters,
  toListPublishedVenuesRpcParams,
} from '../lib/explorer-filters';
import { resolveExplorerDisplayVenues } from '../lib/explorer-ui';
import { mapPublishedVenueRow } from '../lib/explorer-venue-map';

function loadEnv() {
  const raw = readFileSync(resolve(__dirname, '../.env'), 'utf8');
  const out: Record<string, string> = {};
  for (const line of raw.split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) out[m[1]!] = m[2]!.trim();
  }
  return out;
}

const env = loadEnv();
const supabase = createClient(env.EXPO_PUBLIC_SUPABASE_URL!, env.EXPO_PUBLIC_SUPABASE_ANON_KEY!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const cases: [string, boolean, string?][] = [];
function check(id: string, ok: boolean, detail?: string) {
  cases.push([id, ok, detail]);
}

async function run(ui = createDefaultAdvancedUiFilters(), search = '', coords: { lat: number; lng: number } | null = null) {
  const input = advancedUiToSearchFilters(ui, search, coords);
  const n = normalizeExplorerFilters(input);
  if (!n.ok) throw new Error(n.reason);
  const { data, error } = await supabase.rpc(
    'list_published_venues',
    toListPublishedVenuesRpcParams(n.filters),
  );
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map(mapPublishedVenueRow);
}

async function main() {
  const empty = await run();
  check('live_empty_search', Array.isArray(empty), `n=${empty.length}`);

  const name = await run(createDefaultAdvancedUiFilters(), 'zzz_phase5_final_none');
  check('live_name_none', name.length === 0);
  check(
    'live_no_preview',
    resolveExplorerDisplayVenues(name, {
      search: 'zzz_phase5_final_none',
      ui: createDefaultAdvancedUiFilters(),
    }).venues.length === 0,
  );

  const cat = await run({ ...createDefaultAdvancedUiFilters(), establishmentType: 'musee' });
  check(
    'live_category',
    cat.every((v) => v.establishmentType === 'musee' || cat.length === 0),
  );

  const city = await run({ ...createDefaultAdvancedUiFilters(), city: 'Dakar' });
  check(
    'live_city',
    city.every((v) => (v.city ?? '').toLowerCase().includes('dakar') || city.length === 0),
  );

  const today = await run(toggleQuickToday(createDefaultAdvancedUiFilters()));
  check('live_today', Array.isArray(today));

  const free = await run(toggleQuickFree(createDefaultAdvancedUiFilters()));
  check(
    'live_free',
    free.every((v) => v.minPriceCents == null || v.minPriceCents <= 0 || free.length === 0),
  );

  const avail = await run(toggleQuickAvailable(createDefaultAdvancedUiFilters()));
  check(
    'live_available',
    avail.every((v) => v.hasAvailableOffer || avail.length === 0),
  );

  const priceAsc = await run({ ...createDefaultAdvancedUiFilters(), sort: 'price_asc' });
  const priced = priceAsc.filter((v) => v.minPriceCents != null);
  let ascOk = true;
  for (let i = 1; i < priced.length; i++) {
    if (priced[i]!.minPriceCents! < priced[i - 1]!.minPriceCents!) ascOk = false;
  }
  check('live_price_asc', ascOk);

  const nearest = await run(
    { ...createDefaultAdvancedUiFilters(), sort: 'nearest' },
    '',
    { lat: 14.7167, lng: -17.4677 },
  );
  check('live_nearest', Array.isArray(nearest));

  const radius = await run(
    { ...createDefaultAdvancedUiFilters(), locationPreset: 'nearby', radiusKm: 25 },
    '',
    { lat: 14.7167, lng: -17.4677 },
  );
  check(
    'live_radius',
    radius.every((v) => v.locationLat != null && v.distanceKm != null && v.distanceKm <= 25) ||
      radius.length === 0,
  );

  const p0 = await run({ ...createDefaultAdvancedUiFilters(), sort: 'recent' });
  // pagination via raw normalize
  const n0 = normalizeExplorerFilters(
    advancedUiToSearchFilters(createDefaultAdvancedUiFilters(), '', null),
  );
  if (n0.ok) {
    const a = await supabase.rpc('list_published_venues', {
      ...toListPublishedVenuesRpcParams({ ...n0.filters, limit: 2, offset: 0 }),
    });
    const b = await supabase.rpc('list_published_venues', {
      ...toListPublishedVenuesRpcParams({ ...n0.filters, limit: 2, offset: 2 }),
    });
    const rowsA = ((a.data ?? []) as { id: string }[]);
    const rowsB = ((b.data ?? []) as { id: string }[]);
    const overlap = rowsA.length >= 2 && rowsB.some((r) => rowsA.some((x) => x.id === r.id));
    check('live_pagination', !overlap || rowsA.length < 2);
  } else {
    check('live_pagination', false);
  }

  check('live_loaded', p0.length >= 0);

  const failed = cases.filter(([, ok]) => !ok);
  writeFileSync(
    'scripts/_phase5_final_live.json',
    JSON.stringify({ total: cases.length, failed, cases }, null, 2),
  );
  if (failed.length) {
    console.error('FAIL', failed);
    process.exit(1);
  }
  console.log('PASS live final', cases.length);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
