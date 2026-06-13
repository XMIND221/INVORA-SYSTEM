import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** PNG 1×1 #080808 — valide pour dev/build ; remplacer par assets brand avant store. */
const DARK_PIXEL_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
mkdirSync(root, { recursive: true });

for (const name of ['icon.png', 'splash.png', 'adaptive-icon.png']) {
  writeFileSync(join(root, name), DARK_PIXEL_PNG);
  console.log(`Wrote ${name}`);
}
