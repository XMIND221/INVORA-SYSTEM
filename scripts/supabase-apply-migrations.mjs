/**
 * Applique toutes les migrations Supabase en attente (local + optionnel cloud).
 * Usage:
 *   node scripts/supabase-apply-migrations.mjs           # local uniquement
 *   node scripts/supabase-apply-migrations.mjs --remote  # local puis db push cloud
 *   node scripts/supabase-apply-migrations.mjs --remote-only
 */
import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = new Set(process.argv.slice(2));
const remoteOnly = args.has('--remote-only');
const includeRemote = remoteOnly || args.has('--remote');

const isWin = process.platform === 'win32';

function readEnv(key) {
  const envPath = path.join(root, '.env');
  if (!fs.existsSync(envPath)) return process.env[key] ?? null;
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const k = trimmed.slice(0, eq).trim();
    if (k === key) return trimmed.slice(eq + 1).trim();
  }
  return process.env[key] ?? null;
}

function readProjectRef() {
  const configPath = path.join(root, 'supabase', 'config.toml');
  if (!fs.existsSync(configPath)) return 'njucvyxucacgiztaczkn';
  const match = fs.readFileSync(configPath, 'utf8').match(/^project_id\s*=\s*"([^"]+)"/m);
  return match?.[1] ?? 'njucvyxucacgiztaczkn';
}

function supabase(commandArgs, { allowFail = false, capture = false } = {}) {
  const result = spawnSync('npx', ['supabase', ...commandArgs], {
    cwd: root,
    stdio: capture ? 'pipe' : 'inherit',
    encoding: capture ? 'utf8' : undefined,
    shell: isWin,
    windowsHide: true,
  });

  if (result.status !== 0 && !allowFail) {
    process.exit(result.status ?? 1);
  }

  return result;
}

function run(label, commandArgs, options = {}) {
  console.log(`\n[supabase-migrate] ${label}`);
  return supabase(commandArgs, options);
}

function supabaseRunning() {
  const result = supabase(['status'], { allowFail: true, capture: true });
  if (result.status !== 0) return false;
  const out = `${result.stdout ?? ''}${result.stderr ?? ''}`.toLowerCase();
  return !out.includes('not running') && !out.includes('supabase start is not running');
}

function countMigrationFiles() {
  const dir = path.join(root, 'supabase', 'migrations');
  if (!fs.existsSync(dir)) return 0;
  return fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).length;
}

if (!fs.existsSync(path.join(root, 'node_modules', '.bin', isWin ? 'supabase.cmd' : 'supabase'))) {
  console.error('[supabase-migrate] Supabase CLI introuvable — exécutez npm install à la racine.');
  process.exit(1);
}

const totalMigrations = countMigrationFiles();
console.log(`[supabase-migrate] ${totalMigrations} fichier(s) dans supabase/migrations/`);

if (!remoteOnly) {
  if (!supabaseRunning()) {
    console.log('[supabase-migrate] Supabase local arrêté — démarrage…');
    const start = supabase(['start', '--ignore-health-check'], { allowFail: true, capture: true });
    if (start.status !== 0) {
      const err = `${start.stdout ?? ''}${start.stderr ?? ''}`;
      if (err.toLowerCase().includes('docker')) {
        console.warn(
          '[supabase-migrate] Docker indisponible — migrations locales ignorées. Démarrez Docker puis relancez npm run supabase:migrate',
        );
      } else {
        console.error(err);
        process.exit(start.status ?? 1);
      }
    } else {
      run('migration up (local)', ['migration', 'up']);
      const list = supabase(['migration', 'list'], { allowFail: true, capture: true });
      if (list.stdout) console.log(list.stdout);
    }
  } else {
    run('migration up (local)', ['migration', 'up']);
    const list = supabase(['migration', 'list'], { allowFail: true, capture: true });
    if (list.stdout) console.log(list.stdout);
  }
}

if (includeRemote) {
  const linked = fs.existsSync(path.join(root, 'supabase', '.temp', 'project-ref'));
  const dbPassword = readEnv('SUPABASE_DB_PASSWORD');
  const accessToken = readEnv('SUPABASE_ACCESS_TOKEN');
  const projectRef = readProjectRef();

  if (!linked && accessToken && dbPassword) {
    console.log(`[supabase-migrate] Liaison projet ${projectRef}…`);
    supabase(['login', '--token', accessToken], { allowFail: true, capture: true });
    run('supabase link', ['link', '--project-ref', projectRef, '--password', dbPassword, '--yes']);
  }

  if (linked || fs.existsSync(path.join(root, 'supabase', '.temp', 'project-ref'))) {
    run('db push (cloud)', ['db', 'push', '--linked', '--yes', '--include-all']);
  } else {
    console.error(
      '[supabase-migrate] Cloud: définissez SUPABASE_ACCESS_TOKEN + SUPABASE_DB_PASSWORD dans .env, ou npm run supabase:link',
    );
    process.exit(1);
  }

  const linkedList = supabase(['migration', 'list', '--linked'], { allowFail: true, capture: true });
  if (linkedList.stdout) console.log(linkedList.stdout);
}

console.log('\n[supabase-migrate] OK — migrations appliquées.');
