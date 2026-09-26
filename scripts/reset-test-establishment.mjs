/**
 * Désactive l’établissement du compte test — jamais le compte Auth lui-même
 * (pas de suppression, suspension user, ni ajustement de crédits).
 *
 * Usage: node scripts/reset-test-establishment.mjs
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const TEST_EMAIL = 'invoratest@1.com';
const PROJECT_REF = 'njucvyxucacgiztaczkn';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function loadEnv() {
  const envPath = resolve(root, '.env');
  const env = { ...process.env };
  if (!existsSync(envPath)) return env;
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i < 1) continue;
    env[t.slice(0, i).trim()] = t
      .slice(i + 1)
      .trim()
      .replace(/^["']|["']$/g, '');
  }
  return env;
}

const env = loadEnv();
const url = env.VITE_SUPABASE_URL;
if (!url) {
  console.error('Manquant : VITE_SUPABASE_URL');
  process.exit(1);
}

async function serviceRoleKey() {
  if (env.SUPABASE_SERVICE_ROLE_KEY) return env.SUPABASE_SERVICE_ROLE_KEY;
  const accessToken = env.SUPABASE_ACCESS_TOKEN;
  if (!accessToken) {
    console.error('Manquant : SUPABASE_SERVICE_ROLE_KEY ou SUPABASE_ACCESS_TOKEN');
    process.exit(1);
  }
  const keysRes = await fetch(`https://api.supabase.com/v1/projects/${PROJECT_REF}/api-keys`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const keys = await keysRes.json();
  const key = Array.isArray(keys) ? keys.find((k) => k.name === 'service_role')?.api_key : null;
  if (!key) {
    console.error('service_role introuvable via Management API');
    process.exit(1);
  }
  return key;
}

const admin = createClient(url, await serviceRoleKey(), {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data: profile, error: profileError } = await admin
  .from('profiles')
  .select('id, email, primary_role')
  .eq('email', TEST_EMAIL)
  .maybeSingle();

if (profileError) {
  console.error('profile error', profileError.message);
  process.exit(1);
}
if (!profile?.id) {
  console.error(`Compte ${TEST_EMAIL} introuvable — rien n’a été modifié.`);
  process.exit(1);
}

const organizerId = profile.id;
console.log('compte conservé', { email: profile.email, id: organizerId, role: profile.primary_role });

const { data: apps, error: appsError } = await admin
  .from('professional_applications')
  .select('id, status, establishment_name, venue_event_id')
  .eq('organizer_id', organizerId);

if (appsError) {
  console.error('apps error', appsError.message);
  process.exit(1);
}

const { data: venues, error: venuesError } = await admin
  .from('events')
  .select('id, title, status, visibility, is_professional_venue')
  .eq('organizer_id', organizerId)
  .eq('is_professional_venue', true);

if (venuesError) {
  console.error('venues error', venuesError.message);
  process.exit(1);
}

const venueIds = [...new Set([
  ...(venues ?? []).map((v) => v.id),
  ...(apps ?? []).map((a) => a.venue_event_id).filter(Boolean),
])];

if (venueIds.length > 0) {
  const { error: unpublishError } = await admin
    .from('events')
    .update({ visibility: 'private', status: 'draft' })
    .in('id', venueIds)
    .eq('is_professional_venue', true);
  if (unpublishError) {
    console.error('unpublish error', unpublishError.message);
    process.exit(1);
  }

  const { error: offersError } = await admin
    .from('ticket_types')
    .update({ is_active: false, ticketing_status: 'draft' })
    .in('event_id', venueIds);
  if (offersError) {
    console.error('offers error', offersError.message);
    process.exit(1);
  }
}

const { error: subError } = await admin
  .from('organizer_subscriptions')
  .update({ status: 'inactive', updated_at: new Date().toISOString() })
  .eq('organizer_id', organizerId)
  .eq('status', 'active');
if (subError) {
  console.error('subscription error', subError.message);
  process.exit(1);
}

if ((apps ?? []).length > 0) {
  const { error: deleteError } = await admin
    .from('professional_applications')
    .delete()
    .eq('organizer_id', organizerId);
  if (deleteError) {
    console.error('delete application error', deleteError.message);
    process.exit(1);
  }
}

const { data: leftover } = await admin
  .from('professional_applications')
  .select('id')
  .eq('organizer_id', organizerId);

const { data: stillPublic } = venueIds.length
  ? await admin
      .from('events')
      .select('id, status, visibility')
      .in('id', venueIds)
  : { data: [] };

console.log(
  JSON.stringify(
    {
      ok: true,
      userKept: TEST_EMAIL,
      applicationsRemoved: (apps ?? []).map((a) => ({
        id: a.id,
        status: a.status,
        name: a.establishment_name,
      })),
      venuesUnpublished: stillPublic ?? [],
      leftoverApplications: leftover?.length ?? 0,
      creditsUntouched: true,
      authUntouched: true,
    },
    null,
    2,
  ),
);
