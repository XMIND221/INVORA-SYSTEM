/**
 * Suites source (sans I/O live) — moteurs, hardening, wiring, auth, espaces.
 */
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const mobile = join(root, 'apps', 'mobile');

const nodeScripts = [
  'scripts/phase-claim-security-test.mjs',
  'scripts/phase-legacy-functions-guard-test.mjs',
  'scripts/phase1b-security-fixes-test.mjs',
  'scripts/final-hardening-engine-tests.mjs',
  'scripts/phase10-engine-tests.mjs',
  'scripts/phase11a-engine-tests.mjs',
  'scripts/phase11b-engine-tests.mjs',
  'scripts/phase11d-engine-tests.mjs',
  'scripts/phase11e-engine-tests.mjs',
  'scripts/phase11f-engine-tests.mjs',
];

const mobileTs = [
  'scripts/test-auth-gate.ts',
  'scripts/test-invite-entry.ts',
  'scripts/test-guest-claim-errors.ts',
  'scripts/test-scan-qr.ts',
  'scripts/test-pricing-coherence.ts',
  'scripts/test-navigation-spaces.ts',
  'scripts/test-admin-pages-wiring.ts',
  'scripts/test-test-credit-recharge.ts',
  'scripts/test-access-preview-step6.ts',
  'scripts/test-auth-password-errors.ts',
  'scripts/test-claim-ref.ts',
  'scripts/test-web-ticket-checkout-wiring.ts',
  'scripts/test-explorer-ui.ts',
  'scripts/test-explorer-search.ts',
  'scripts/test-explorer-gallery.ts',
  'scripts/test-venue-basket.ts',
  'scripts/test-venue-visitor-pass.ts',
  'scripts/test-organizer-dashboard.ts',
  'scripts/test-organizer-deep-links.ts',
  'scripts/test-visitor-accueil.ts',
  'scripts/test-visitor-come.ts',
  'scripts/test-visitor-passes.ts',
  'scripts/test-invora-opening.ts',
];

const results = [];

function run(cmd, args, cwd) {
  const r = spawnSync(cmd, args, { cwd, stdio: 'pipe', shell: true, encoding: 'utf8' });
  const ok = r.status === 0;
  const tail = `${r.stdout ?? ''}\n${r.stderr ?? ''}`.trim().split('\n').slice(-4).join(' | ');
  results.push({ id: args[args.length - 1], ok, status: r.status, tail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${args[args.length - 1]}${ok ? '' : ` — ${tail.slice(0, 220)}`}`);
}

for (const rel of nodeScripts) {
  run('node', [rel], root);
}
for (const rel of mobileTs) {
  run('npx', ['tsx', rel], mobile);
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.filter((r) => r.ok).length} PASS / ${failed.length} FAIL  (source suites)`);
if (failed.length) process.exit(1);
