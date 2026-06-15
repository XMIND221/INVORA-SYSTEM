/**
 * Crée un utilisateur de test via l'API Admin Supabase (email déjà confirmé).
 *
 * Prérequis dans .env :
 *   VITE_SUPABASE_URL=https://xxx.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY=eyJ...
 *
 * Usage:
 *   node scripts/create-test-user.mjs
 *   node scripts/create-test-user.mjs test@invora.dev MonMotDePasse123 organisateur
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

const email = process.argv[2] ?? 'organisateur@invora.test';
const password = process.argv[3] ?? 'InvoraTest2026!';
const role = process.argv[4] ?? 'organisateur';

if (!url || !serviceKey) {
  console.error('Manquant dans .env : VITE_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY');
  console.error('Dashboard → Settings → API → service_role (secret)');
  process.exit(1);
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data: existing } = await admin.auth.admin.listUsers({ perPage: 1000 });
const found = existing?.users?.find((u) => u.email?.toLowerCase() === email.toLowerCase());

if (found) {
  const { data: updated, error: updErr } = await admin.auth.admin.updateUserById(found.id, {
    password,
    email_confirm: true,
    user_metadata: { full_name: 'Test Organisateur', primary_role: role },
  });
  if (updErr) {
    console.error('Mise à jour utilisateur existant:', updErr.message);
    process.exit(1);
  }
  console.log('Utilisateur existant mis à jour (email confirmé, mot de passe réinitialisé).');
  console.log('  id:', updated.user.id);
  console.log('  email:', email);
  console.log('  password:', password);
  console.log('  role:', role);
  console.log('\nConnexion: /auth');
  process.exit(0);
}

const { data, error } = await admin.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
  user_metadata: {
    full_name: 'Test Organisateur',
    primary_role: role,
  },
});

if (error) {
  console.error('Erreur createUser:', error.message);
  console.error('  code:', error.code ?? '(none)');
  console.error('  status:', error.status ?? '(none)');
  process.exit(1);
}

console.log('Utilisateur de test créé.');
console.log('  id:', data.user.id);
console.log('  email:', email);
console.log('  password:', password);
console.log('  role:', role);
console.log('  email_confirm: true (pas de mail de confirmation requis)');
console.log('\nConnexion sur l’app: /auth');
