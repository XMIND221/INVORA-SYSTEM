/** Probe RPC sans session (anon) — détecte 42883 vs JWT requis */
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const env = {};
const path = resolve(root, '.env');
if (existsSync(path)) {
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i < 1) continue;
    env[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, '');
  }
}

const url = env.VITE_SUPABASE_URL;
const key = env.VITE_SUPABASE_ANON_KEY;
const client = createClient(url, key, { auth: { persistSession: false } });

const rpc = await client.rpc('list_user_wallet_accesses', {
  p_user_id: '00000000-0000-0000-0000-000000000000',
});
console.log('list_user_wallet_accesses (sans JWT):', rpc.error ?? { ok: true, rows: (rpc.data ?? []).length });

const ev = await client.from('events').select('id').limit(1);
console.log('events select (sans JWT):', ev.error ?? { ok: true });
