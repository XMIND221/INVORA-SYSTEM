/**
 * Recrée admin@invora.sn via Supabase Auth Admin API (service_role).
 * Usage: node scripts/reset-admin-user.mjs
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
    env[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, '');
  }
}

const PROJECT_REF = 'njucvyxucacgiztaczkn';
const EMAIL = 'admin@invora.sn';
const PASSWORD = 'Invora#SuperAdmin2026';
const url = env.VITE_SUPABASE_URL;
const accessToken = env.SUPABASE_ACCESS_TOKEN;

if (!url || !accessToken) {
  console.error('Missing VITE_SUPABASE_URL or SUPABASE_ACCESS_TOKEN');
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

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data: list } = await admin.auth.admin.listUsers({ perPage: 1000 });
const existing = list?.users?.find((u) => u.email?.toLowerCase() === EMAIL);

if (existing) {
  const { error: delErr } = await admin.auth.admin.deleteUser(existing.id);
  if (delErr) {
    console.error('deleteUser failed', delErr.message);
    process.exit(1);
  }
}

const { data: created, error: createErr } = await admin.auth.admin.createUser({
  email: EMAIL,
  password: PASSWORD,
  email_confirm: true,
  user_metadata: { full_name: 'INVORA Super Admin', primary_role: 'admin' },
});
if (createErr) {
  console.error('createUser failed', createErr.message);
  process.exit(1);
}

const userId = created.user.id;
const { error: profileErr } = await admin
  .from('profiles')
  .update({ primary_role: 'admin', active_role: 'admin', account_status: 'active', full_name: 'INVORA Super Admin' })
  .eq('id', userId);
if (profileErr) {
  console.error('profile update failed', profileErr.message);
  process.exit(1);
}

const anon = createClient(url, env.VITE_SUPABASE_ANON_KEY, { auth: { persistSession: false } });
const { error: loginErr } = await anon.auth.signInWithPassword({ email: EMAIL, password: PASSWORD });
if (loginErr) {
  console.error('login test failed', loginErr.message);
  process.exit(1);
}

console.log('OK admin user reset and login verified');
