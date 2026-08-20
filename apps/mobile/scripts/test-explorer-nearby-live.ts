/**
 * Tests live Phase 11 — list_published_venues nearest + rayon (RPC Phase 5.1).
 * Run: npx tsx scripts/test-explorer-nearby-live.ts
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { createDefaultAdvancedUiFilters } from '../lib/explorer-advanced-filters';
import { buildNearbyRailFilters } from '../lib/explorer-nearby';
import { toListPublishedVenuesRpcParams, normalizeExplorerFilters } from '../lib/explorer-filters';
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

const dakar = { lat: 14.6937, lng: -17.4441 };

async function run(radius: 1 | 5 | 10 | 25) {
  const input = buildNearbyRailFilters(radius, dakar);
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
  const rows = await run(25);
  check('live_nearest_ok', Array.isArray(rows), `n=${rows.length}`);
  check(
    'live_no_private',
    rows.every((v) => !('organizer_id' in v) && !('accessToken' in v) && !('qrPayload' in v)),
  );
  check(
    'live_distance_or_none',
    rows.every((v) => v.distanceKm == null || (Number.isFinite(v.distanceKm) && v.distanceKm >= 0)),
  );
  if (rows.length >= 2 && rows.every((v) => v.distanceKm != null)) {
    const ordered = rows.every((v, i) => i === 0 || (v.distanceKm ?? 0) >= (rows[i - 1]!.distanceKm ?? 0));
    check('live_sorted_nearest', ordered);
  } else {
    check('live_sorted_nearest', true, 'skip-partial');
  }

  const tight = await run(1);
  check('live_radius_1', Array.isArray(tight));

  const unconstrained = createDefaultAdvancedUiFilters();
  check('live_default_not_nearby', unconstrained.locationPreset === 'none');

  const failed = cases.filter(([, ok]) => !ok);
  writeFileSync(
    resolve(__dirname, '_phase11_explorer_nearby_live.json'),
    JSON.stringify({ cases, failed }, null, 2),
  );
  if (failed.length) {
    console.error('FAIL', failed);
    process.exit(1);
  }
  console.log('PASS', cases.length);
}

void main();
