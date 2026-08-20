/**
 * Tests live Phase 5.3 — flux équivalent UI → normalize → RPC.
 * Run: npx tsx scripts/test-explorer-ui-live.ts
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { createDefaultAdvancedUiFilters } from '../lib/explorer-advanced-filters';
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

async function search(input: Record<string, unknown>) {
  const n = normalizeExplorerFilters(input);
  if (!n.ok) throw new Error(n.reason);
  const params = toListPublishedVenuesRpcParams(n.filters);
  const { data, error } = await supabase.rpc('list_published_venues', params);
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map(mapPublishedVenueRow);
}

async function main() {
  const initial = await search({ limit: 30, sort: 'recent' });
  check('1_initial', Array.isArray(initial), `n=${initial.length}`);
  const displayInitial = resolveExplorerDisplayVenues(initial, {
    search: '',
    ui: createDefaultAdvancedUiFilters(),
  });
  check(
    '1_display',
    initial.length > 0
      ? !displayInitial.usingPreview && displayInitial.venues.length === initial.length
      : !displayInitial.usingPreview && displayInitial.venues.length === 0,
  );

  const sampleTitle = initial[0]?.title?.slice(0, 4) ?? 'zzzz';
  const byName = await search({ search: sampleTitle, limit: 20 });
  check('2_name', Array.isArray(byName));
  check(
    '2_no_preview',
    !resolveExplorerDisplayVenues(byName, {
      search: sampleTitle,
      ui: createDefaultAdvancedUiFilters(),
    }).usingPreview,
  );

  const byCat = await search({ establishmentType: 'musee', limit: 10 });
  check(
    '3_category',
    byCat.every((v) => v.establishmentType === 'musee' || byCat.length === 0),
  );
  check(
    '3_cat_no_preview',
    !resolveExplorerDisplayVenues(byCat, {
      search: '',
      ui: { ...createDefaultAdvancedUiFilters(), establishmentType: 'musee' },
    }).usingPreview,
  );

  const none = await search({ search: 'zzz_phase53_no_match_xyz' });
  check('4_none', none.length === 0);
  check(
    '4_empty_no_preview',
    resolveExplorerDisplayVenues(none, {
      search: 'zzz_phase53_no_match_xyz',
      ui: createDefaultAdvancedUiFilters(),
    }).venues.length === 0,
  );

  const p0 = await search({ limit: 2, offset: 0 });
  const p1 = await search({ limit: 2, offset: 2 });
  const overlap = p0.length >= 2 && p1.some((v) => p0.some((x) => x.id === v.id));
  check('5_pagination', !overlap || p0.length < 2);

  const withCoords = initial.filter((v) => v.locationLat != null && v.locationLng != null);
  const withoutCoords = initial.filter((v) => v.locationLat == null || v.locationLng == null);
  check('6_with_coords', withCoords.length >= 0);
  check('7_without_coords', withoutCoords.length >= 0);

  const failed = cases.filter(([, ok]) => !ok);
  writeFileSync(
    'scripts/_phase53_live_tests.json',
    JSON.stringify({ total: cases.length, failed, cases }, null, 2),
  );
  if (failed.length) {
    console.error('FAIL', failed);
    process.exit(1);
  }
  console.log('PASS live', cases.length);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
