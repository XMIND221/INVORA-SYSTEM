/**
 * Vérifie create_experience + publish_experience sur Supabase distant.
 * Usage: node scripts/verify-create-experience-rpc.mjs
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
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
const email = env.TEST_USER_EMAIL ?? 'organisateur@invora.test';
const password = env.TEST_USER_PASSWORD ?? 'InvoraTest2026!';

if (!url || !anonKey || !serviceKey) {
  console.error('Manque VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY ou SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const admin = createClient(url, serviceKey, { auth: { persistSession: false } });

const { data: signIn, error: signErr } = await admin.auth.signInWithPassword({ email, password });
if (signErr) {
  console.error('Sign-in failed:', signErr.message);
  console.error('Créez un user: npm run auth:create-test-user');
  process.exit(2);
}

const userClient = createClient(url, anonKey, { auth: { persistSession: false } });
await userClient.auth.setSession({
  access_token: signIn.session.access_token,
  refresh_token: signIn.session.refresh_token,
});

const title = `RPC Verify ${Date.now()}`;
const { data: eventId, error: createErr } = await userClient.rpc('create_experience', {
  p_title: title,
  p_universe: 'inviter',
  p_visibility: 'private',
  p_description: 'verify script',
  p_location: 'Dakar, Sénégal',
  p_starts_at: null,
  p_ends_at: null,
  p_cover_url: null,
  p_capacity: null,
  p_creative_category: 'conference',
  p_location_lat: 14.7167,
  p_location_lng: -17.4677,
  p_location_place_id: 'verify',
  p_location_address: 'Dakar, Sénégal',
  p_selected_variant: 'corporate_blue',
  p_access_types: {
    guest: [{ code: 'standard', label: 'Standard', enabled: true }],
    team: [{ code: 'organizer', label: 'Organisateur', enabled: true }],
  },
});

if (createErr) {
  console.error('FAIL create_experience:', createErr.message, createErr.code ?? '');
  process.exit(1);
}

if (!eventId) {
  console.error('FAIL create_experience: empty id');
  process.exit(1);
}

const { error: pubErr } = await userClient.rpc('publish_experience', { p_event_id: eventId });
if (pubErr) {
  console.error('FAIL publish_experience:', pubErr.message);
  process.exit(1);
}

const { data: row, error: selErr } = await userClient
  .from('events')
  .select('id, slug, title, status')
  .eq('id', eventId)
  .single();

if (selErr) {
  console.error('FAIL select event:', selErr.message);
  process.exit(1);
}

await admin.from('events').delete().eq('id', eventId);

console.log('OK create_experience + publish_experience');
console.log('  id:', eventId);
console.log('  slug:', row.slug);
console.log('  status:', row.status);
