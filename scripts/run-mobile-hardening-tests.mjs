import { spawnSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mobile = path.join(root, 'apps', 'mobile');
const scripts = [
  'scripts/test-auth-gate.ts',
  'scripts/test-visitor-come.ts',
  'scripts/test-explorer-gallery.ts',
  'scripts/test-explorer-ui.ts',
  'scripts/test-visitor-share.ts',
  'scripts/test-invite-entry.ts',
  'scripts/test-claim-ref.ts',
  'scripts/test-signup-tutorial.ts',
];

for (const rel of scripts) {
  const result = spawnSync('npx', ['tsx', rel], {
    cwd: mobile,
    stdio: 'inherit',
    shell: true,
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}
