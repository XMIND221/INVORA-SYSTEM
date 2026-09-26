/**
 * Crée ou réinitialise un utilisateur Supabase (sans suppression).
 * Usage: node scripts/fix-user-password.mjs email@domain.com MotDePasse123 [role]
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

const EMAIL = (process.argv[2] ?? 'admin@invora.sn').trim().toLowerCase();
const PASSWORD = process.argv[3] ?? 'Invora#SuperAdmin2026';
const ROLE = process.argv[4] ?? 'admin';
const PROJECT_REF = 'njucvyxucacgiztaczkn';
const url = env.VITE_SUPABASE_URL;
const accessToken = env.SUPABASE_ACCESS_TOKEN;
const anonKey = env.VITE_SUPABASE_ANON_KEY;
const serviceKeyDirect = env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !anonKey) {
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY');
  process.exit(1);
}

async function resolveServiceKey() {
  if (serviceKeyDirect) return serviceKeyDirect;
  if (!accessToken) {
    console.error('Missing SUPABASE_SERVICE_ROLE_KEY or SUPABASE_ACCESS_TOKEN');
    process.exit(1);
  }
  const keysRes = await fetch(`https://api.supabase.com/v1/projects/${PROJECT_REF}/api-keys`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!keysRes.ok) {
    console.error('api-keys failed', keysRes.status, await keysRes.text());
    process.exit(1);
  }
  const keys = await keysRes.json();
  const serviceKey = keys.find((k) => k.name === 'service_role')?.api_key;
  if (!serviceKey) {
    console.error('service_role key not found');
    process.exit(1);
  }
  return serviceKey;
}

const serviceKey = await resolveServiceKey();
const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data: list, error: listErr } = await admin.auth.admin.listUsers({ perPage: 1000 });
if (listErr) {
  console.error('listUsers failed', listErr.message);
  process.exit(1);
}

const existing = list?.users?.find((u) => u.email?.toLowerCase() === EMAIL);
let userId;

if (!existing) {
  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email: EMAIL,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: EMAIL.split('@')[0], primary_role: ROLE },
  });
  if (createErr) {
    console.error('createUser failed', createErr.message);
    process.exit(1);
  }
  userId = created.user.id;
  console.log('CREATED', userId);
} else {
  const { error: updErr } = await admin.auth.admin.updateUserById(existing.id, {
    password: PASSWORD,
    email_confirm: true,
  });
  if (updErr) {
    console.error('updatePassword failed', updErr.message);
    process.exit(1);
  }
  userId = existing.id;
  console.log('UPDATED', userId);
}

const profilePatch = {
  account_status: 'active',
  full_name: ROLE === 'admin' ? 'INVORA Super Admin' : 'Test Organisateur',
};
if (ROLE === 'admin') {
  profilePatch.primary_role = 'admin';
  profilePatch.active_role = 'admin';
} else {
  profilePatch.primary_role = ROLE;
}

const { error: profileErr } = await admin.from('profiles').update(profilePatch).eq('id', userId);
if (profileErr) {
  console.error('profile update failed', profileErr.message);
}

const anon = createClient(url, anonKey, { auth: { persistSession: false } });
const { error: loginErr } = await anon.auth.signInWithPassword({ email: EMAIL, password: PASSWORD });
if (loginErr) {
  console.error('LOGIN_FAIL', loginErr.message);
  process.exit(1);
}
console.log('LOGIN_OK', EMAIL);
