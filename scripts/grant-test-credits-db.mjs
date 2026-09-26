import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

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
const password = env.SUPABASE_DB_PASSWORD;
const emails = [
  (process.argv[2] ?? 'test.orga@invora.dev').toLowerCase(),
  'organisateur@invora.test',
  'invoratest@1.com',
  'doumomo96@gmail.com',
];
const uniqueEmails = [...new Set(emails)];
const delta = Math.max(1, Math.floor(Number(process.argv[3] ?? 500)));

if (!password) {
  console.error('SUPABASE_DB_PASSWORD manquant dans .env');
  process.exit(1);
}

const ref = 'njucvyxucacgiztaczkn';
const connectionString = `postgresql://postgres:${encodeURIComponent(password)}@db.${ref}.supabase.co:5432/postgres`;

const client = new pg.Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
});

await client.connect();

try {
  for (const email of uniqueEmails) {
    const { rows: users } = await client.query(
      `select id, email from auth.users where lower(email) = lower($1) limit 1`,
      [email],
    );
    if (!users.length) {
      console.log(`SKIP — introuvable: ${email}`);
      continue;
    }
    const userId = users[0].id;

    await client.query('begin');
    await client.query(
      `insert into public.credit_wallets (user_id, balance)
       values ($1, 0)
       on conflict (user_id) do nothing`,
      [userId],
    );
    const { rows: wallets } = await client.query(
      `select balance from public.credit_wallets where user_id = $1 for update`,
      [userId],
    );
    const current = Number(wallets[0]?.balance ?? 0);
    const next = current + delta;
    await client.query(
      `update public.credit_wallets
       set balance = $2, updated_at = now()
       where user_id = $1`,
      [userId, next],
    );
    await client.query(
      `insert into public.credit_transactions
         (user_id, tx_type, credits, balance_after, reference_type, metadata)
       values
         ($1, 'adjustment', $2, $3, 'admin_adjustment',
          jsonb_build_object('reason', 'grant-test-credits', 'source', 'cli-db'))`,
      [userId, delta, next],
    );
    await client.query('commit');
    console.log(`OK — ${email} | ${current} + ${delta} => ${next}`);
  }
} catch (err) {
  try {
    await client.query('rollback');
  } catch {
    /* ignore */
  }
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
} finally {
  await client.end();
}
