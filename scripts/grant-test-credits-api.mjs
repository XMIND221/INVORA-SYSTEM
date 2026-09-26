/**
 * Ajoute des crédits via Management API (SQL) — pas besoin de service_role.
 *
 * Usage:
 *   node scripts/grant-test-credits-api.mjs
 *   node scripts/grant-test-credits-api.mjs test.orga@invora.dev 500
 */

import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const REF = 'njucvyxucacgiztaczkn';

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

const env = loadEnv();
const token = env.SUPABASE_ACCESS_TOKEN;
const email = (process.argv[2] ?? 'test.orga@invora.dev').toLowerCase();
const delta = Math.max(1, Math.floor(Number(process.argv[3] ?? 500)));

if (!token) {
  console.error('SUPABASE_ACCESS_TOKEN manquant dans .env');
  process.exit(1);
}

async function runSql(query) {
  const res = await fetch(`https://api.supabase.com/v1/projects/${REF}/database/query`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query }),
  });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  if (!res.ok) {
    throw new Error(typeof data === 'string' ? data : JSON.stringify(data));
  }
  return data;
}

const findSql = `
select id::text as id, email
from auth.users
where lower(email) = lower('${email.replace(/'/g, "''")}')
limit 1;
`;

const found = await runSql(findSql);
const row = Array.isArray(found) ? found[0] : null;
if (!row?.id) {
  const nearby = await runSql(`
    select email
    from auth.users
    where email ilike '%invora%' or email ilike '%test%'
    order by created_at desc
    limit 20;
  `);
  console.error(`Utilisateur introuvable: ${email}`);
  console.error('Comptes proches:', nearby);
  process.exit(1);
}

const userId = row.id;
const grantSql = `
do $$
declare
  v_user uuid := '${userId}'::uuid;
  v_delta integer := ${delta};
  v_current integer;
  v_next integer;
begin
  insert into public.credit_wallets (user_id, balance)
  values (v_user, 0)
  on conflict (user_id) do nothing;

  select balance into v_current
  from public.credit_wallets
  where user_id = v_user
  for update;

  v_next := coalesce(v_current, 0) + v_delta;

  update public.credit_wallets
  set balance = v_next, updated_at = now()
  where user_id = v_user;

  insert into public.credit_transactions
    (user_id, tx_type, credits, balance_after, reference_type, metadata)
  values
    (v_user, 'adjustment', v_delta, v_next, 'admin_adjustment',
     jsonb_build_object('reason', 'grant-test-credits-api', 'source', 'cli'));
end $$;

select balance
from public.credit_wallets
where user_id = '${userId}'::uuid;
`;

const result = await runSql(grantSql);
const balance = Array.isArray(result) ? result[0]?.balance : result;
console.log(`OK — ${email}`);
console.log(`  user_id: ${userId}`);
console.log(`  ajout:   +${delta}`);
console.log(`  solde:   ${balance}`);
