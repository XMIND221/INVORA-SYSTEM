import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (name === 'node_modules' || name === '.git') continue;
      walk(p, acc);
    } else if (/\.(ts|tsx|mjs)$/.test(name)) acc.push(p);
  }
  return acc;
}

const defs = new Set();
for (const f of readdirSync(join(root, 'supabase/migrations')).filter((x) => x.endsWith('.sql'))) {
  const c = readFileSync(join(root, 'supabase/migrations', f), 'utf8');
  for (const m of c.matchAll(/CREATE OR REPLACE FUNCTION public\.(\w+)/g)) defs.add(m[1]);
}

const scanDirs = ['apps/mobile', 'src', 'scripts', 'supabase/functions'].map((d) => join(root, d));
const called = new Set();
const rpcPattern = /\)\s*\(\s*['"]([a-z][a-z0-9_]*)['"]/g;
const rpcPattern2 = /\.rpc\s*\(\s*['"]([a-z][a-z0-9_]*)['"]/g;
const rpcPattern3 = /rpcCall(?:<[^>]*>)?\s*\(\s*['"]([a-z][a-z0-9_]*)['"]/g;

for (const dir of scanDirs) {
  for (const file of walk(dir)) {
    if (file.includes('supabase\\migrations') || file.includes('supabase/migrations')) continue;
    const rel = relative(root, file);
    if (rel.startsWith('supabase\\migrations') || rel.startsWith('supabase/migrations')) continue;
    const c = readFileSync(file, 'utf8');
    for (const re of [rpcPattern, rpcPattern2, rpcPattern3]) {
      re.lastIndex = 0;
      for (const m of c.matchAll(re)) called.add(m[1]);
    }
  }
}

const internalOnly = new Set([
  'handle_new_user',
  'set_updated_at',
  'is_event_organizer',
  'has_event_role',
  'seed_event_access_types',
  'sync_ticket_type_pricing',
  'trg_notify_access_used',
  'trg_notify_scanner_security',
  'trg_notify_payment_confirmed',
  'sync_user_roles_from_profile',
  'sync_universal_pass_from_invitation',
  'sync_universal_pass_from_ticket',
  'ensure_event_pass_zones',
  'ensure_event_teams',
  'log_event_audit',
  'freeze_finance_settlement',
  'complete_ticket_payment',
  'create_ticket_checkout',
  'expire_scanner_temp_sessions',
]);

const unused = [...defs].filter((d) => !called.has(d) && !d.startsWith('trg_')).sort();
const unusedClient = unused.filter((d) => !internalOnly.has(d));

console.log('RPC_DEFINED', defs.size);
console.log('RPC_CALLED', called.size);
console.log('RPC_NEVER_CALLED', unused.length);
console.log('RPC_NEVER_CALLED_EXCL_TRIGGERS_INTERNAL', unusedClient.length);
console.log('---');
for (const u of unusedClient) console.log(u);
