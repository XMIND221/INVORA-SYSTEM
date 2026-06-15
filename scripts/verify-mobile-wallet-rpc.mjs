/**
 * Vérifie RPC wallet + events pour le compte mobile (invoratest@1.com).
 * Usage: node scripts/verify-mobile-wallet-rpc.mjs
 */
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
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

const env = { ...loadEnv(), ...process.env };
const url = env.VITE_SUPABASE_URL;
const anonKey = env.VITE_SUPABASE_ANON_KEY;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
const email = process.argv[2] ?? env.TEST_USER_EMAIL ?? 'invoratest@1.com';
const password = process.argv[3] ?? env.TEST_USER_PASSWORD ?? 'InvoraTest2026!';

const report = {
  date: new Date().toISOString(),
  project: url,
  testUser: email,
  checks: [],
};

function add(name, ok, detail) {
  report.checks.push({ name, ok, detail });
  const mark = ok ? 'OK' : 'FAIL';
  console.log(`[${mark}] ${name}`);
  if (detail) console.log(`       ${detail}`);
}

if (!url || !anonKey) {
  console.error('Manque VITE_SUPABASE_URL ou VITE_SUPABASE_ANON_KEY dans .env');
  process.exit(1);
}

const anonProbe = createClient(url, anonKey, { auth: { persistSession: false } });
const { error: rpcProbeErr } = await anonProbe.rpc('list_user_wallet_accesses', {
  p_user_id: '00000000-0000-0000-0000-000000000000',
});
if (rpcProbeErr?.code === 'PGRST202' || rpcProbeErr?.code === '42883') {
  add('RPC list_user_wallet_accesses existe (cloud)', false, `${rpcProbeErr.code}: ${rpcProbeErr.message}`);
  report.walletRpcMissing = {
    code: rpcProbeErr.code,
    message: rpcProbeErr.message,
    details: rpcProbeErr.details,
    hint: rpcProbeErr.hint,
  };
} else if (rpcProbeErr) {
  add(
    'RPC list_user_wallet_accesses existe (cloud)',
    true,
    `callable (${rpcProbeErr.code}: ${rpcProbeErr.message})`,
  );
} else {
  add('RPC list_user_wallet_accesses existe (cloud)', true, 'callable');
}

const admin = serviceKey
  ? createClient(url, serviceKey, { auth: { persistSession: false } })
  : null;

// 1. RPC exists (via pg_catalog via service role query, or try rpc call unauthenticated)
if (admin) {
  const { data: rpcRows, error: rpcErr } = await admin.rpc('list_user_wallet_accesses', {
    p_user_id: '00000000-0000-0000-0000-000000000000',
  });
  if (rpcErr?.code === '42883') {
    add('RPC list_user_wallet_accesses existe', false, rpcErr.message);
  } else {
    add(
      'RPC list_user_wallet_accesses existe',
      true,
      rpcErr ? `callable (${rpcErr.code}: ${rpcErr.message})` : `callable (${(rpcRows ?? []).length} rows dummy user)`,
    );
  }

  const { error: viewErr } = await admin.from('events').select('id').limit(1);
  add('Table events accessible (service)', !viewErr, viewErr?.message ?? 'OK');

  const { data: users } = await admin.auth.admin.listUsers({ perPage: 1000 });
  const found = users?.users?.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  add('Utilisateur test existe', !!found, found ? `id=${found.id}` : `${email} introuvable`);
} else {
  add('SUPABASE_SERVICE_ROLE_KEY', false, 'Absent — vérif RPC limitée');
}

// 2. Sign in as test user (anon + session)
const client = createClient(url, anonKey, { auth: { persistSession: false } });
const { data: signIn, error: signErr } = await client.auth.signInWithPassword({ email, password });

if (signErr) {
  add(`Connexion ${email}`, false, signErr.message);
  report.signInError = signErr.message;
} else {
  add(`Connexion ${email}`, true, `userId=${signIn.user.id}`);
  await client.auth.setSession({
    access_token: signIn.session.access_token,
    refresh_token: signIn.session.refresh_token,
  });

  const userId = signIn.user.id;

  const { data: walletData, error: walletErr } = await client.rpc('list_user_wallet_accesses', {
    p_user_id: userId,
  });

  if (walletErr) {
    add('RPC list_user_wallet_accesses (auth)', false, `${walletErr.code}: ${walletErr.message}`);
    report.walletError = {
      code: walletErr.code,
      message: walletErr.message,
      details: walletErr.details,
      hint: walletErr.hint,
    };
  } else {
    add(
      'RPC list_user_wallet_accesses (auth)',
      true,
      `${(walletData ?? []).length} accès`,
    );
    report.walletCount = (walletData ?? []).length;
  }

  const { data: eventsData, error: eventsErr } = await client
    .from('events')
    .select('id, title, organizer_id')
    .eq('organizer_id', userId);

  if (eventsErr) {
    add('SELECT events (RLS organisateur)', false, `${eventsErr.code}: ${eventsErr.message}`);
    report.eventsError = {
      code: eventsErr.code,
      message: eventsErr.message,
      details: eventsErr.details,
      hint: eventsErr.hint,
    };
  } else {
    add('SELECT events (RLS organisateur)', true, `${(eventsData ?? []).length} expériences`);
    report.eventsCount = (eventsData ?? []).length;
  }

  const { data: profile, error: profileErr } = await client
    .from('profiles')
    .select('id, email, primary_role')
    .eq('id', userId)
    .maybeSingle();
  add('SELECT profiles (RLS)', !profileErr, profileErr?.message ?? JSON.stringify(profile));
}

const outPath = resolve(root, 'docs', 'MOBILE_WALLET_FIX_REPORT.json');
writeFileSync(outPath, JSON.stringify(report, null, 2), 'utf8');
console.log(`\nRapport JSON: ${outPath}`);

const allOk = report.checks.every((c) => c.ok);
process.exit(allOk ? 0 : 3);
