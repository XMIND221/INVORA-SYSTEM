/**
 * Liste les demandes pro + profils liés (debug admin).
 * Usage: node scripts/list-pro-applications.mjs
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const envPath = resolve(root, '.env');
const env = { ...process.env };
if (existsSync(envPath)) {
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
}

const PROJECT_REF = 'njucvyxucacgiztaczkn';
const url = env.VITE_SUPABASE_URL;
const accessToken = env.SUPABASE_ACCESS_TOKEN;

const keysRes = await fetch(`https://api.supabase.com/v1/projects/${PROJECT_REF}/api-keys`, {
  headers: { Authorization: `Bearer ${accessToken}` },
});
const keys = await keysRes.json();
const serviceKey = keys.find((k) => k.name === 'service_role')?.api_key;
const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data: apps, error } = await admin
  .from('professional_applications')
  .select(
    'id, status, establishment_name, establishment_public_name, city, establishment_type, organizer_id, created_at, updated_at',
  )
  .order('created_at', { ascending: false });

if (error) {
  console.error('apps error', error.message);
  process.exit(1);
}

console.log('applications count', apps?.length ?? 0);
for (const a of apps ?? []) {
  const { data: profile } = await admin
    .from('profiles')
    .select('email, full_name, primary_role')
    .eq('id', a.organizer_id)
    .maybeSingle();
  console.log({
    id: a.id,
    status: a.status,
    name: a.establishment_public_name || a.establishment_name,
    city: a.city,
    type: a.establishment_type,
    email: profile?.email ?? null,
    organizer: a.organizer_id,
    created_at: a.created_at,
  });
}

const testEmails = [
  'organisateur@invora.test',
  'invoratest@1.com',
  'test@invora.dev',
  'mamadoundiaye08@gmail.com',
];
for (const email of testEmails) {
  const { data: p } = await admin
    .from('profiles')
    .select('id, email, primary_role')
    .eq('email', email)
    .maybeSingle();
  if (!p) {
    console.log('no profile', email);
    continue;
  }
  const mine = (apps ?? []).filter((a) => a.organizer_id === p.id);
  console.log('lookup', email, 'apps', mine.length, mine.map((m) => m.status));
}
