/**
 * Met à jour le mot de passe de admin@invora.sn (sans supprimer le user).
 * Usage: node scripts/fix-admin-password.mjs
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

const EMAIL = 'admin@invora.sn';
const PASSWORD = 'Invora#SuperAdmin2026';
const PROJECT_REF = 'njucvyxucacgiztaczkn';
const url = env.VITE_SUPABASE_URL;
const accessToken = env.SUPABASE_ACCESS_TOKEN;
const anonKey = env.VITE_SUPABASE_ANON_KEY;

if (!url || !accessToken || !anonKey) {
  console.error('Missing VITE_SUPABASE_URL, SUPABASE_ACCESS_TOKEN or VITE_SUPABASE_ANON_KEY');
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

const { data: list, error: listErr } = await admin.auth.admin.listUsers({ perPage: 1000 });
if (listErr) {
  console.error('listUsers failed', listErr.message);
  process.exit(1);
}

const existing = list?.users?.find((u) => u.email?.toLowerCase() === EMAIL);

if (!existing) {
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
  await admin
    .from('profiles')
    .update({
      primary_role: 'admin',
      active_role: 'admin',
      account_status: 'active',
      full_name: 'INVORA Super Admin',
    })
    .eq('id', created.user.id);
  console.log('CREATED', created.user.id);
} else {
  const { error: updErr } = await admin.auth.admin.updateUserById(existing.id, {
    password: PASSWORD,
    email_confirm: true,
  });
  if (updErr) {
    console.error('updatePassword failed', updErr.message);
    process.exit(1);
  }
  const { error: profileErr } = await admin
    .from('profiles')
    .update({
      primary_role: 'admin',
      active_role: 'admin',
      account_status: 'active',
      full_name: 'INVORA Super Admin',
    })
    .eq('id', existing.id);
  if (profileErr) {
    console.error('profile update failed', profileErr.message);
  }
  console.log('UPDATED', existing.id);
}

const anon = createClient(url, anonKey, { auth: { persistSession: false } });
const { error: loginErr } = await anon.auth.signInWithPassword({
  email: EMAIL,
  password: PASSWORD,
});
if (loginErr) {
  console.error('LOGIN_FAIL', loginErr.message);
  process.exit(1);
}
console.log('LOGIN_OK', EMAIL);
