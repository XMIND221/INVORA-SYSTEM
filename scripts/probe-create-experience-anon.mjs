/**
 * Probe create_experience (16 params) via anon key — no service role required.
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

function loadEnv() {
  const path = resolve(root, '.env');
  const out = {};
  if (!existsSync(path)) return out;
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i < 1) continue;
    out[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, '');
  }
  return out;
}

const env = { ...process.env, ...loadEnv() };
const url = env.VITE_SUPABASE_URL;
const anonKey = env.VITE_SUPABASE_ANON_KEY;
const email = env.TEST_USER_EMAIL ?? 'organisateur@invora.test';
const password = env.TEST_USER_PASSWORD ?? 'InvoraTest2026!';

if (!url || !anonKey) {
  console.error('MISSING VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY');
  process.exit(1);
}

const client = createClient(url, anonKey, { auth: { persistSession: false } });

const { error: signErr } = await client.auth.signInWithPassword({ email, password });
if (signErr) {
  console.error('SIGNIN_FAIL:', signErr.message);
  process.exit(2);
}

const title = `Probe ${Date.now()}`;
const { data: eventId, error: createErr } = await client.rpc('create_experience', {
  p_title: title,
  p_universe: 'inviter',
  p_visibility: 'private',
  p_description: 'probe',
  p_location: 'Dakar',
  p_starts_at: null,
  p_ends_at: null,
  p_cover_url: null,
  p_capacity: null,
  p_creative_category: 'conference',
  p_location_lat: 14.7167,
  p_location_lng: -17.4677,
  p_location_place_id: 'probe',
  p_location_address: 'Dakar',
  p_selected_variant: 'corporate_blue',
  p_access_types: {
    guest: [{ code: 'standard', label: 'Standard', enabled: true }],
  },
});

if (createErr) {
  console.error('RPC_FAIL:', createErr.code ?? '', createErr.message);
  process.exit(3);
}

const { error: pubErr } = await client.rpc('publish_experience', { p_event_id: eventId });
if (pubErr) {
  console.error('PUBLISH_FAIL:', pubErr.message);
  process.exit(4);
}

const { error: delErr } = await client.from('events').delete().eq('id', eventId);
if (delErr) console.warn('CLEANUP_WARN:', delErr.message);

console.log('OK create_experience + publish_experience (16 params)');
console.log('  eventId:', eventId);
