/**
 * Tests live Supabase Phase 5.2 — appel réel list_published_venues (anon).
 * Run: npx tsx scripts/test-explorer-search-live.ts
 * Aucun mock.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import {
  normalizeExplorerFilters,
  toListPublishedVenuesRpcParams,
  type ExplorerSearchFilters,
} from '../lib/explorer-filters';
import { mapPublishedVenueRow } from '../lib/explorer-venue-map';

function loadEnv() {
  const envPath = resolve(__dirname, '../.env');
  const raw = readFileSync(envPath, 'utf8');
  const out: Record<string, string> = {};
  for (const line of raw.split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!m) continue;
    out[m[1]!] = m[2]!.trim();
  }
  return out;
}

const env = loadEnv();
const url = env.EXPO_PUBLIC_SUPABASE_URL;
const key = env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key) {
  console.error('Missing Supabase env');
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const cases: [string, boolean, string?][] = [];

function check(id: string, ok: boolean, detail?: string) {
  cases.push([id, ok, detail]);
}

async function search(input: ExplorerSearchFilters) {
  const n = normalizeExplorerFilters(input);
  if (!n.ok) throw new Error(n.reason);
  const params = toListPublishedVenuesRpcParams(n.filters);
  const { data, error } = await supabase.rpc('list_published_venues', params);
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map(mapPublishedVenueRow);
}

async function main() {
  // 1. recherche vide
  const empty = await search({});
  check('1_empty', Array.isArray(empty), `n=${empty.length}`);

  // 2. recherche nom
  const byName = await search({ search: 'zzz_phase52_no_match_xyz' });
  check('2_name_none', byName.length === 0);

  // 3. catégorie
  const byCat = await search({ establishmentType: 'restaurant', limit: 10 });
  check(
    '3_category',
    byCat.every((v) => v.establishmentType === 'restaurant' || byCat.length === 0),
  );

  // 4. ville
  const byCity = await search({ city: 'Dakar', limit: 10 });
  check(
    '4_city',
    byCity.every((v) => (v.city ?? '').toLowerCase().includes('dakar') || byCity.length === 0),
  );

  // 5. prix
  const byPrice = await search({ minPriceCents: 0, maxPriceCents: 5_000_000, limit: 10 });
  check(
    '5_price',
    byPrice.every(
      (v) =>
        v.minPriceCents == null ||
        (v.minPriceCents >= 0 && v.minPriceCents <= 5_000_000) ||
        byPrice.length === 0,
    ),
  );

  // 6. disponibilité
  const avail = await search({ availableOnly: true, limit: 15 });
  check(
    '6_available',
    avail.every((v) => v.hasAvailableOffer === true || avail.length === 0),
  );

  // 7. date
  const byDate = await search({
    startAt: '2020-01-01T00:00:00.000Z',
    endAt: '2035-12-31T23:59:59.000Z',
    limit: 10,
  });
  check('7_date', Array.isArray(byDate));

  // 8. rayon
  const radius = await search({
    latitude: 14.7167,
    longitude: -17.4677,
    radiusKm: 500,
    limit: 10,
  });
  check(
    '8_radius',
    radius.every(
      (v) =>
        v.locationLat != null &&
        v.locationLng != null &&
        v.distanceKm != null &&
        v.distanceKm <= 500,
    ) || radius.length === 0,
  );

  // 9. nearest
  const nearest = await search({
    latitude: 14.7167,
    longitude: -17.4677,
    sort: 'nearest',
    limit: 10,
  });
  const dists = nearest
    .map((v) => v.distanceKm)
    .filter((d): d is number => d != null);
  let nearestOk = true;
  for (let i = 1; i < dists.length; i++) {
    if (dists[i]! < dists[i - 1]!) nearestOk = false;
  }
  check('9_nearest', nearestOk, `n=${nearest.length}`);

  // 10. pagination
  const p0 = await search({ limit: 2, offset: 0, sort: 'recent' });
  const p1 = await search({ limit: 2, offset: 2, sort: 'recent' });
  const overlap =
    p0.length >= 2 &&
    p1.some((v) => p0.some((x) => x.id === v.id));
  check('10_pagination', !overlap || p0.length < 2);

  // colonnes mapping
  if (empty[0]) {
    check('map_has_minPrice', 'minPriceCents' in empty[0]);
    check('map_has_available', 'hasAvailableOffer' in empty[0]);
    check('map_has_distance', 'distanceKm' in empty[0]);
    check('map_distance_null_no_gps', empty[0].distanceKm == null);
  } else {
    check('map_skip_empty_dataset', true, 'no venues in DB');
  }

  // pas de fuite champs privés sur le row mappé
  const sample = empty[0] ?? (await search({ limit: 1 }))[0];
  if (sample) {
    const keys = Object.keys(sample).join(',');
    check(
      'no_private_keys',
      !/payment|wallet|accessCode|qr|secureLink|transaction/i.test(keys),
    );
  }

  const failed = cases.filter(([, ok]) => !ok);
  writeFileSync(
    'scripts/_phase52_live_tests.json',
    JSON.stringify({ total: cases.length, failed, cases }, null, 2),
  );
  if (failed.length) {
    console.error('FAIL live', failed);
    process.exit(1);
  }
  console.log('PASS live', cases.length);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
