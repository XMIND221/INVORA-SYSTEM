/**
 * Ajoute des crédits au portefeuille d’un compte test (service role).
 *
 * Usage:
 *   node scripts/grant-test-credits.mjs
 *   node scripts/grant-test-credits.mjs test.orga@invora.dev 500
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
const url = env.VITE_SUPABASE_URL ?? env.EXPO_PUBLIC_SUPABASE_URL;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;

const email = (process.argv[2] ?? 'test.orga@invora.dev').toLowerCase();
const delta = Math.max(1, Math.floor(Number(process.argv[3] ?? 500)));

if (!url || !serviceKey) {
  console.error('Manquant : VITE_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY dans .env');
  process.exit(1);
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data: listed, error: listErr } = await admin.auth.admin.listUsers({ perPage: 1000 });
if (listErr) {
  console.error('listUsers:', listErr.message);
  process.exit(1);
}

const user = listed?.users?.find((u) => u.email?.toLowerCase() === email);
if (!user) {
  console.error(`Utilisateur introuvable: ${email}`);
  const hints = (listed?.users ?? [])
    .filter((u) => u.email?.includes('invora') || u.email?.includes('test'))
    .map((u) => u.email)
    .slice(0, 15);
  if (hints.length) console.error('Comptes proches:', hints.join(', '));
  process.exit(1);
}

const { data: walletRow, error: walletReadErr } = await admin
  .from('credit_wallets')
  .select('balance')
  .eq('user_id', user.id)
  .maybeSingle();

if (walletReadErr) {
  console.error('lecture wallet:', walletReadErr.message);
  process.exit(1);
}

const current = Number(walletRow?.balance ?? 0);
const next = current + delta;

const { error: upsertErr } = await admin.from('credit_wallets').upsert(
  {
    user_id: user.id,
    balance: next,
    updated_at: new Date().toISOString(),
  },
  { onConflict: 'user_id' },
);

if (upsertErr) {
  console.error('upsert wallet:', upsertErr.message);
  process.exit(1);
}

const { error: txErr } = await admin.from('credit_transactions').insert({
  user_id: user.id,
  tx_type: 'adjustment',
  credits: delta,
  balance_after: next,
  reference_type: 'admin_adjustment',
  metadata: { reason: 'grant-test-credits.mjs', source: 'cli' },
});

if (txErr) {
  console.warn('wallet OK mais ledger:', txErr.message);
}

console.log(`OK — ${email}`);
console.log(`  user_id: ${user.id}`);
console.log(`  avant:   ${current}`);
console.log(`  ajout:   +${delta}`);
console.log(`  après:   ${next}`);
