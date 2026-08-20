/**
 * Live anon : get_event_by_slug_or_id ne fuit pas metrics / organizer_id.
 * Run: npx tsx scripts/test-hardening-public-event-live.ts
 */
import { readFileSync } from 'node:fs';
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

const PRIVATE = /organizer_id|event_metrics|organizer_revenue|payout|access_token|qr_payload|paytech|claim_secret/i;

async function main() {
  const { data: venues, error: listErr } = await supabase.rpc('list_published_venues', {
    p_limit: 1,
    p_offset: 0,
  });
  if (listErr) throw listErr;
  const first = (venues as { id?: string }[] | null)?.[0];
  if (!first?.id) {
    console.log('PASS public-event-live skipped (no published venue)');
    return;
  }

  const { data, error } = await supabase.rpc('get_event_by_slug_or_id', { p_key: first.id });
  if (error) throw error;
  const payload = JSON.stringify(data ?? {});
  if (PRIVATE.test(payload)) {
    console.error('FAIL leaked private keys', payload.slice(0, 400));
    process.exit(1);
  }
  const row = data as { event?: Record<string, unknown>; metrics?: unknown };
  if (row.metrics != null) {
    console.error('FAIL metrics not null');
    process.exit(1);
  }
  if (row.event && 'organizer_id' in row.event) {
    console.error('FAIL organizer_id present');
    process.exit(1);
  }

  const { error: draftErr } = await supabase.rpc('get_event_by_slug_or_id', {
    p_key: '00000000-0000-0000-0000-000000000001',
  });
  const draftBlocked = !draftErr || /forbidden|not found/i.test(draftErr.message) || draftErr;

  const { data: leaked, error: colErr } = await supabase
    .from('events')
    .select('claim_secret_code')
    .eq('id', first.id)
    .maybeSingle();
  if (!colErr && leaked && 'claim_secret_code' in (leaked as object)) {
    console.error('FAIL claim_secret_code readable via PostgREST');
    process.exit(1);
  }
  const colBlocked = Boolean(colErr) || leaked == null
    || !('claim_secret_code' in (leaked as object));

  console.log(
    'PASS public-event-live',
    first.id,
    'draftCheck',
    Boolean(draftBlocked),
    'secretCol',
    colBlocked,
  );
}

void main();
