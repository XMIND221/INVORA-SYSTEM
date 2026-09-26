import { readFileSync, existsSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const env = {};
if (existsSync('.env')) {
  for (const line of readFileSync('.env', 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i < 1) continue;
    env[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, '');
  }
}

const c = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
  auth: { persistSession: false },
});
const { error: loginErr } = await c.auth.signInWithPassword({
  email: 'admin@invora.sn',
  password: 'Invora#SuperAdmin2026',
});
if (loginErr) {
  console.error('LOGIN_FAIL', loginErr.message);
  process.exit(1);
}

const calls = [
  ['get_referral_admin_overview', {}],
  ['list_referral_admin_applications', { p_status: null, p_search: null }],
  ['list_referral_admin_partners', { p_search: null }],
  ['list_referral_admin_withdrawals', { p_status: null }],
  ['list_referral_admin_commissions', { p_partner_id: null }],
];

for (const [name, args] of calls) {
  const { data, error } = await c.rpc(name, args);
  if (error) {
    console.log(name, 'FAIL', error.message);
    process.exitCode = 1;
  } else {
    console.log(name, 'OK', Array.isArray(data) ? data.length : typeof data);
  }
}
