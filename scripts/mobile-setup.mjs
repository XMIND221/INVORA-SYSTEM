/**
 * Installation Expo mobile — toujours depuis apps/mobile (pas la racine Web).
 */
import { spawnSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mobileDir = path.join(root, 'apps', 'mobile');

function run(label, cwd, command, args) {
  console.log(`\n[mobile-setup] ${label}`);
  const result = spawnSync(command, args, {
    cwd,
    stdio: 'inherit',
    shell: command === process.execPath ? false : true,
  });
  if (result.status !== 0) {
    console.error(`[mobile-setup] Echec: ${label}`);
    process.exit(result.status ?? 1);
  }
}

const npmCmd = 'npm';
const npxCmd = 'npx';

console.log('[mobile-setup] Dossier mobile:', mobileDir);

run(
  'sync-mobile-env',
  root,
  process.execPath,
  [path.join(root, 'scripts', 'sync-mobile-env.mjs')],
);

run('npm install', mobileDir, npmCmd, ['install', '--legacy-peer-deps']);
run('fonts phase 13B', mobileDir, npmCmd, [
  'install',
  '@expo-google-fonts/inter@0.4.1',
  '@expo-google-fonts/playfair-display@0.4.1',
  'expo-linear-gradient@15.0.7',
  '--legacy-peer-deps',
]);
run('premium UI deps (expo-blur)', mobileDir, npxCmd, ['expo', 'install', 'expo-blur']);
run('expo install --fix', mobileDir, npxCmd, ['expo', 'install', '--fix']);

run(
  'supabase migrations (local)',
  root,
  process.execPath,
  [path.join(root, 'scripts', 'supabase-apply-migrations.mjs')],
);

console.log('\n[mobile-setup] OK — demarrage: npm run mobile:lan ou 2-DEMARRER-EXPO.cmd');
