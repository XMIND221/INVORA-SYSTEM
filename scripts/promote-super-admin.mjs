/**
 * Promeut un compte existant en Super Admin (primary_role + active_role = admin).
 *
 * Usage:
 *   node scripts/promote-super-admin.mjs
 *   node scripts/promote-super-admin.mjs votre@email.com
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
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
const email = (process.argv[2] ?? 'organisateur@invora.test').trim().toLowerCase();

if (!url || !serviceKey) {
  console.error('Manquant: VITE_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY dans .env');
  process.exit(1);
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data: profile, error: findErr } = await admin
  .from('profiles')
  .select('id, email, primary_role, active_role')
  .eq('email', email)
  .maybeSingle();

if (findErr) {
  console.error('Erreur lecture profil:', findErr.message);
  process.exit(1);
}

if (!profile) {
  console.error(`Aucun profil pour ${email}. Créez d'abord le compte (npm run auth:create-test-user).`);
  process.exit(1);
}

const { error: updErr } = await admin
  .from('profiles')
  .update({ primary_role: 'admin', active_role: 'admin', account_status: 'active' })
  .eq('id', profile.id);

if (updErr) {
  console.error('Erreur promotion:', updErr.message);
  process.exit(1);
}

console.log('Super Admin activé.');
console.log('  email:', email);
console.log('  userId:', profile.id);
console.log('  ancien rôle:', profile.primary_role);
console.log('\nConnexion back-office: /admin/login');
