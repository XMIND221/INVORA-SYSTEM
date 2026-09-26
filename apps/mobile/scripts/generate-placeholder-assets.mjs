import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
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

/** Chrome pack absent (ZIP Téléchargements) — alias temporaires, pas un redessin. */
const ACCESS_CHROME_TYPES = [
  'invite',
  'famille',
  'vip',
  'vvip',
  'participant',
  'presse',
  'photographe',
  'videaste',
  'staff',
  'organisation',
  'scanner',
  'securite',
  'benevole',
  'technique',
  'sponsor',
  'partenaire',
  'conferencier',
  'formateur',
  'jury',
  'autorite',
];

function copyIfMissing(src, dest) {
  if (!existsSync(src)) return false;
  if (existsSync(dest) && statSync(dest).size >= MIN_REAL_ASSET_BYTES) return false;
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(src, dest);
  console.log(`Alias ${dest.slice(root.length + 1)} ← ${src.slice(root.length + 1)}`);
  return true;
}

const brandDir = join(root, 'brand');
const completSrc = join(brandDir, 'invora-logo-complet-blanc.png');
const lockupSrc = join(brandDir, 'invora-logo-lockup-card.png');
const symboleSrc = join(brandDir, 'invora-symbole-card.png');

copyIfMissing(symboleSrc, join(brandDir, 'invora-logo-lockup-chrome-vvip.png'));
for (const type of ACCESS_CHROME_TYPES) {
  const dir = join(brandDir, 'access', type);
  copyIfMissing(completSrc, join(dir, 'invora-logo-complet-chrome.png'));
  copyIfMissing(symboleSrc, join(dir, 'invora-symbole-chrome.png'));
}

const venueSocialDir = join(root, 'venue-social');
copyIfMissing(
  join(root, 'mother-cards', 'prestige-prive', 'soiree-vip', 'bg.jpg'),
  join(venueSocialDir, 'rooftop-1.jpg'),
);
copyIfMissing(
  join(root, 'mother-cards', 'prestige-prive', 'club-prive', 'bg.jpg'),
  join(venueSocialDir, 'rooftop-2.jpg'),
);

const fill = spawnSync(process.execPath, [join(dirname(fileURLToPath(import.meta.url)), 'fill-missing-metro-assets.mjs')], {
  cwd: join(dirname(fileURLToPath(import.meta.url)), '..'),
  stdio: 'inherit',
});
if (fill.status) process.exit(fill.status);
