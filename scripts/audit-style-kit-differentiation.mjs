#!/usr/bin/env node
/**
 * Audit différenciation — 10 Style Kits par catégorie parente.
 * Usage: node scripts/audit-style-kit-differentiation.mjs
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const seed = JSON.parse(readFileSync(join(root, 'supabase/seeds/style-kits-presets.json'), 'utf8'));

let failed = false;

for (const [category, kits] of Object.entries(seed)) {
  const fields = kits.map((k) => ({
    systemId: k.systemId,
    hierarchy: k.layout?.hierarchy,
    ornament: k.ornament?.style,
    displayFont: k.typography?.display,
    contentFlow: k.layout?.contentFlow,
    name: k.name,
  }));

  for (let i = 0; i < fields.length; i++) {
    for (let j = i + 1; j < fields.length; j++) {
      const a = fields[i];
      const b = fields[j];
      const same =
        a.systemId === b.systemId &&
        a.hierarchy === b.hierarchy &&
        a.ornament === b.ornament &&
        a.displayFont === b.displayFont &&
        a.contentFlow === b.contentFlow;
      if (same) {
        console.error(`[FAIL] ${category}: styles ${a.name} vs ${b.name} trop similaires`);
        failed = true;
      }
    }
  }
  console.log(`[OK] ${category}: ${kits.length} kits audited`);
}

if (failed) process.exit(1);
console.log('All categories pass differentiation audit.');
