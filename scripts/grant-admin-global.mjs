/**
 * Force admin.global pour admin@invora.sn (profile + user_roles).
 * Usage: node scripts/grant-admin-global.mjs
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
  console.error('listUsers', listErr.message);
  process.exit(1);
}
const user = list?.users?.find((u) => u.email?.toLowerCase() === EMAIL);
if (!user) {
  console.error('User not found:', EMAIL);
  process.exit(1);
}

const userId = user.id;
console.log('userId', userId);

const { data: before } = await admin
  .from('profiles')
  .select('id, email, primary_role, active_role, account_status')
  .eq('id', userId)
  .maybeSingle();
console.log('profile before', before);

const { error: profileErr } = await admin
  .from('profiles')
  .update({
    primary_role: 'admin',
    active_role: 'admin',
    account_status: 'active',
    full_name: 'INVORA Super Admin',
  })
  .eq('id', userId);
if (profileErr) {
  console.error('profile update', profileErr.message);
  process.exit(1);
}

const { error: roleErr } = await admin.from('user_roles').upsert(
  {
    user_id: userId,
    role: 'admin',
    source: 'primary',
    is_active: true,
  },
  { onConflict: 'user_id,role' },
);
if (roleErr) {
  console.error('user_roles upsert', roleErr.message);
  process.exit(1);
}

const { data: after } = await admin
  .from('profiles')
  .select('id, email, primary_role, active_role, account_status')
  .eq('id', userId)
  .maybeSingle();
console.log('profile after', after);

const { data: roles } = await admin
  .from('user_roles')
  .select('role, source, is_active')
  .eq('user_id', userId);
console.log('user_roles', roles);

const anon = createClient(url, anonKey, { auth: { persistSession: false } });
const { error: loginErr } = await anon.auth.signInWithPassword({
  email: EMAIL,
  password: PASSWORD,
});
if (loginErr) {
  console.error('LOGIN_FAIL', loginErr.message);
  process.exit(1);
}

const { data: perms, error: permErr } = await anon.rpc('get_user_permissions');
if (permErr) {
  console.error('get_user_permissions', permErr.message);
  process.exit(1);
}
const permissions = perms?.permissions ?? perms?.Permissions ?? [];
const listPerms = Array.isArray(permissions)
  ? permissions
  : Array.isArray(perms)
    ? perms
    : [];
console.log('permissions payload keys', perms && typeof perms === 'object' ? Object.keys(perms) : typeof perms);
console.log('has admin.global', JSON.stringify(perms).includes('admin.global'));
console.log('LOGIN_OK + PERMS_CHECKED');
