import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const guard = readFileSync(
  join(root, 'supabase/functions/_shared/legacy-guard.ts'),
  'utf8',
);
assert.ok(guard.includes('DISABLE_LEGACY_FUNCTIONS'), 'legacy guard env var');
assert.ok(guard.includes('SUPABASE_ENV'), 'legacy guard production env');
assert.ok(guard.includes('410'), 'legacy guard returns 410');

for (const fn of ['validate-scan', 'payment-simulate-confirm']) {
  const src = readFileSync(join(root, `supabase/functions/${fn}/index.ts`), 'utf8');
  assert.ok(src.includes('legacyFunctionDisabled'), `${fn} must use legacy guard`);
  assert.ok(src.includes('legacyDisabledResponse'), `${fn} must return disabled response`);
}

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
assert.ok(pkg.scripts['supabase:functions:deploy:prod'], 'prod deploy script required');
const prodDeploy = pkg.scripts['supabase:functions:deploy:prod'];
assert.ok(!prodDeploy.includes('validate-scan'), 'prod deploy must omit validate-scan');
assert.ok(!prodDeploy.includes('payment-simulate-confirm'), 'prod deploy must omit simulate');
assert.ok(!prodDeploy.includes('process-ticket-purchase'), 'prod deploy must omit duplicate purchase');

console.log('phase-legacy-functions-guard-test: OK');
