import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const importBase = path.join(
  __dirname,
  '..',
  '..',
  '..',
  '_import',
  'conference-seminaire',
  'visionary-invites-main',
  'src',
  'kits',
);
const destBase = path.join(__dirname, '..', 'lib', 'kits');

for (const cat of ['conference', 'seminaire']) {
  const srcCat = path.join(importBase, cat);
  if (!fs.existsSync(srcCat)) {
    console.warn(`Skip ${cat}: source not found at ${srcCat}`);
    continue;
  }
  for (const name of fs.readdirSync(srcCat)) {
    const srcDir = path.join(srcCat, name);
    if (!fs.statSync(srcDir).isDirectory()) continue;
    const destDir = path.join(destBase, cat, name);
    fs.mkdirSync(destDir, { recursive: true });
    fs.copyFileSync(path.join(srcDir, 'kit.meta.json'), path.join(destDir, 'kit.meta.json'));
    const legacyTemplate = path.join(destDir, 'KitTemplate.tsx');
    if (fs.existsSync(legacyTemplate)) fs.unlinkSync(legacyTemplate);
  }
}

console.log('Copied conference + seminaire kit.meta.json (render via renderKitLayout)');
