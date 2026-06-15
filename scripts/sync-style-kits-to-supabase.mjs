#!/usr/bin/env node
/**
 * Sync Style Kit catalog → Supabase seed artifacts.
 * Run from repo root: node scripts/sync-style-kits-to-supabase.mjs
 */
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');

const result = spawnSync(
  'npx',
  ['tsx', 'apps/mobile/scripts/export-style-kits-seed.ts'],
  { cwd: repoRoot, stdio: 'inherit', shell: true },
);

if (result.status !== 0) {
  console.error('sync-style-kits-to-supabase: export failed');
  process.exit(result.status ?? 1);
}

console.log('Style kits synced → supabase/seeds/style-kits-presets.{json,sql}');
