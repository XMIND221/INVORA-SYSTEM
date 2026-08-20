import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** PNG 1×1 #080808 — fallback dev uniquement si aucun asset brand n’est présent. */
const DARK_PIXEL_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

const MIN_REAL_ASSET_BYTES = 2_000;

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
mkdirSync(root, { recursive: true });

for (const name of ['icon.png', 'splash.png', 'adaptive-icon.png']) {
  const path = join(root, name);
  if (existsSync(path) && statSync(path).size >= MIN_REAL_ASSET_BYTES) {
    console.log(`Keep ${name} (brand asset)`);
    continue;
  }
  writeFileSync(path, DARK_PIXEL_PNG);
  console.log(`Wrote placeholder ${name}`);
}
