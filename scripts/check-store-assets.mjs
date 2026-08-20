import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const assetsDir = join(root, 'apps/mobile/assets');
const required = ['icon.png', 'splash.png', 'adaptive-icon.png'];

if (process.env.SKIP_STORE_ASSETS_CHECK === 'true') {
  console.log('check-store-assets: skipped');
  process.exit(0);
}

let ok = true;
for (const name of required) {
  const path = join(assetsDir, name);
  if (!existsSync(path)) {
    console.warn(`check-store-assets: missing ${name} (run postinstall placeholder or add brand assets)`);
    ok = false;
    continue;
  }
  const buf = readFileSync(path);
  if (buf.length < 200) {
    console.warn(`check-store-assets: ${name} looks like placeholder (${buf.length} bytes)`);
  }
}

if (!ok) {
  console.warn('check-store-assets: WARN — add PNG assets before App Store submit');
} else {
  console.log('check-store-assets: OK');
}
