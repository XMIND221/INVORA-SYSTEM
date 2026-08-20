/**
 * Tests live Phase 10 — RPC get_event_analytics (anon / session).
 * Run: npx tsx scripts/test-event-analytics-live.ts
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';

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

const UNKNOWN = '00000000-0000-0000-0000-000000000001';

async function main() {
  const { data, error } = await supabase.rpc('get_event_analytics', {
    p_event_id: UNKNOWN,
    p_period: '7d',
  });

  const msg = (error?.message ?? '').toLowerCase();
  const blocked =
    error != null &&
    (msg.includes('auth_required') ||
      msg.includes('forbidden') ||
      msg.includes('permission') ||
      msg.includes('42501') ||
      error.code === '42501' ||
      error.code === 'PGRST301');
  check('anon_blocked', blocked && data == null, error?.message ?? 'no-error');

  const leaked =
    data != null &&
    typeof data === 'object' &&
    JSON.stringify(data).toLowerCase().match(/access_token|qr_payload|buyer_email|paytech/);
  check('anon_no_leak', !leaked, leaked ? 'payload leaked' : 'ok');

  const failed = cases.filter(([, ok]) => !ok);
  writeFileSync(
    resolve(__dirname, '_phase10_event_analytics_live.json'),
    JSON.stringify({ cases, failed }, null, 2),
  );
  if (failed.length) {
    console.error('FAIL', failed);
    process.exit(1);
  }
  console.log('PASS', cases.length);
}

void main();
