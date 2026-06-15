/**
 * Phase 1B — RPC Rationalization audit
 * Inventaire complet + classification Tier A/B/C/D
 */
import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const migrationsDir = join(root, 'supabase/migrations');

const TIER_A_CRITICAL = new Set([
  'create_experience', 'update_experience', 'publish_experience', 'archive_experience',
  'reactivate_experience', 'delete_draft_experience', 'duplicate_experience', 'get_event_by_slug_or_id',
  'validate_pass', 'validate_access_scan', 'validate_access_scan_anon',
  'list_user_wallet_accesses', 'search_user_wallet_accesses', 'claim_access', 'reconcile_user_wallet',
  'get_user_permissions', 'get_navigation_for_role', 'switch_active_role',
  'create_partner_withdrawal_request', 'get_partner_dashboard',
  'calculate_inviter_pricing_quote', 'calculate_vendre_pricing_quote',
  'initiate_vendre_checkout', 'process_payment_webhook', 'confirm_payment_attempt',
  'get_organizer_balance_summary', 'get_organizer_finance_dashboard', 'get_financial_ledger',
  'create_organizer_payout_request', 'invite_team_member', 'get_creative_studio', 'select_creative_variant',
]);

const TIER_C_LEGACY = new Set([
  'upsert_event_design_identity',
  'mark_invitation_opened', // duplicated in inviter + notifications; fire-and-forget pattern
  'calculate_invora_commission', // vendre legacy naming
  'get_finance_report', // superseded partially by get_organizer_finance_dashboard
  'validate_access_scan_temp', // replaced by validate_access_scan_anon
]);

const TRIGGER_FUNCS = new Set([
  'handle_new_user', 'set_updated_at', 'trg_notify_access_used',
  'trg_notify_scanner_security', 'trg_notify_payment_confirmed',
  'profiles_set_active_role_from_primary', 'sync_user_roles_from_profile',
  'deny_financial_ledger_mutation',
]);

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (name === 'node_modules' || name === '.git' || name === 'dist') continue;
      walk(p, acc);
    } else if (/\.(ts|tsx|mjs|sql)$/.test(name)) acc.push(p);
  }
  return acc;
}

// ── 1. Extract RPC definitions (latest migration wins) ──
const rpcDefs = new Map(); // name -> { migration, date, file }
const migrationFiles = readdirSync(migrationsDir)
  .filter((f) => f.endsWith('.sql'))
  .sort();

for (const file of migrationFiles) {
  const content = readFileSync(join(migrationsDir, file), 'utf8');
  const date = file.slice(0, 8).replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3');
  const shortId = file.replace(/^202506010000/, '').replace(/_.*$/, '');
  for (const m of content.matchAll(/CREATE OR REPLACE FUNCTION public\.(\w+)/g)) {
    rpcDefs.set(m[1], { migration: shortId, date, file });
  }
}

const allRpcNames = [...rpcDefs.keys()].sort();
const migrationSql = migrationFiles.map((f) => readFileSync(join(migrationsDir, f), 'utf8')).join('\n');

// ── 2. Scan client references ──
const scanDirs = ['apps/mobile', 'src', 'scripts', 'supabase/functions'].map((d) => join(root, d));
const clientRefs = new Map(); // rpc -> Set<file>
const rpcPatterns = [
  /\.rpc\s*\(\s*['"]([a-z][a-z0-9_]*)['"]/g,
  /rpcCall(?:<[^>]*>)?\s*\(\s*['"]([a-z][a-z0-9_]*)['"]/g,
  /\)\s*\(\s*['"]([a-z][a-z0-9_]*)['"]/g,
  /\/rpc\/([a-z][a-z0-9_]*)/g,
];

function addRef(map, rpc, file) {
  if (!map.has(rpc)) map.set(rpc, new Set());
  map.get(rpc).add(file);
}

for (const dir of scanDirs) {
  for (const file of walk(dir)) {
    const rel = relative(root, file);
    if (rel.includes('audit-rpc')) continue;
    const c = readFileSync(file, 'utf8');
    for (const re of rpcPatterns) {
      re.lastIndex = 0;
      for (const m of c.matchAll(re)) addRef(clientRefs, m[1], rel);
    }
  }
}

// ── 3. SQL internal references (calls between functions, triggers, cron) ──
const sqlRefs = new Map();
const sqlCallPattern = /\b(public\.)?(\w+)\s*\(/g;

for (const file of migrationFiles) {
  const content = readFileSync(join(migrationsDir, file), 'utf8');
  const rel = `supabase/migrations/${file}`;
  // Split by function bodies to avoid self-reference on CREATE line
  const parts = content.split(/CREATE OR REPLACE FUNCTION/);
  for (let i = 1; i < parts.length; i++) {
    const body = parts[i];
    const nameMatch = body.match(/public\.(\w+)/);
    if (!nameMatch) continue;
    const caller = nameMatch[1];
    for (const m of body.matchAll(sqlCallPattern)) {
      const callee = m[2];
      if (callee === caller) continue;
      if (rpcDefs.has(callee)) addRef(sqlRefs, callee, rel);
    }
  }
  // Triggers
  for (const m of content.matchAll(/EXECUTE\s+(?:FUNCTION|PROCEDURE)\s+(?:public\.)?(\w+)/gi)) {
    addRef(sqlRefs, m[1], `${rel}#trigger`);
  }
  for (const m of content.matchAll(/cron\.schedule\s*\([^)]*['"](\w+)['"]/gi)) {
    addRef(sqlRefs, m[1], `${rel}#cron`);
  }
}

// ── 4. Classify ──
function classify(name) {
  const hasClient = (clientRefs.get(name)?.size ?? 0) > 0;
  const hasSql = (sqlRefs.get(name)?.size ?? 0) > 0;
  const isTrigger = TRIGGER_FUNCS.has(name) || name.startsWith('trg_');
  const isLegacy = TIER_C_LEGACY.has(name);
  const isCritical = TIER_A_CRITICAL.has(name);

  if (isLegacy && hasClient) return 'C';
  if (isLegacy && !hasClient && !hasSql) return 'D';
  if (isCritical) return 'A';
  if (hasClient) return 'A';
  if (hasSql || isTrigger) return 'B';
  if (name.startsWith('_')) return 'B'; // internal helpers
  return 'D';
}

const catalog = allRpcNames.map((name) => {
  const def = rpcDefs.get(name);
  const clients = [...(clientRefs.get(name) ?? [])].map((f) => f.replace(/\\/g, '/'));
  const sql = [...(sqlRefs.get(name) ?? [])];
  const tier = classify(name);
  const web = clients.some((f) => f.startsWith('src/'));
  const mobile = clients.some((f) => f.startsWith('apps/mobile/'));
  const edge = clients.some((f) => f.startsWith('supabase/functions/'));
  const scripts = clients.some((f) => f.startsWith('scripts/'));
  const used = clients.length > 0 || sql.length > 0;
  const candidateDelete = tier === 'D';

  return {
    name,
    migration: def.migration,
    date: def.date,
    tier,
    web,
    mobile,
    edge,
    scripts,
    sqlInternal: sql.length > 0,
    trigger: sql.some((s) => s.includes('#trigger')),
    cron: sql.some((s) => s.includes('#cron')),
    used,
    candidateDelete,
    clientFiles: clients,
    sqlFiles: sql,
  };
});

const tiers = { A: 0, B: 0, C: 0, D: 0 };
for (const r of catalog) tiers[r.tier]++;

const tierD = catalog.filter((r) => r.tier === 'D');
const tierC = catalog.filter((r) => r.tier === 'C');

// ── 5. Output JSON ──
const outDir = join(root, 'docs/.rpc-audit');
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'catalog.json'), JSON.stringify(catalog, null, 2));

console.log('=== PHASE 1B RPC AUDIT ===');
console.log(`Total RPC: ${allRpcNames.length}`);
console.log(`Tier A: ${tiers.A} | Tier B: ${tiers.B} | Tier C: ${tiers.C} | Tier D: ${tiers.D}`);
console.log(`Client-called: ${catalog.filter((r) => r.web || r.mobile || r.edge || r.scripts).length}`);
console.log(`SQL-internal only: ${catalog.filter((r) => r.sqlInternal && !r.web && !r.mobile && !r.edge).length}`);
console.log('\n--- Tier D (deletion candidates) ---');
for (const r of tierD) console.log(`  ${r.name} (migration ${r.migration})`);
console.log('\n--- Tier C (legacy / deprecate) ---');
for (const r of tierC) console.log(`  ${r.name} — web:${r.web} mobile:${r.mobile} sql:${r.sqlInternal}`);

// Special audits
const tempScan = catalog.find((r) => r.name === 'validate_access_scan_temp');
const designIdentity = catalog.find((r) => r.name === 'upsert_event_design_identity');
console.log('\n--- SPECIAL: validate_access_scan_temp ---');
console.log(JSON.stringify(tempScan, null, 2));
console.log('\n--- SPECIAL: upsert_event_design_identity ---');
console.log(JSON.stringify(designIdentity, null, 2));

writeFileSync(join(outDir, 'summary.json'), JSON.stringify({ total: allRpcNames.length, tiers, tierD: tierD.map((r) => r.name), tierC: tierC.map((r) => r.name) }, null, 2));
