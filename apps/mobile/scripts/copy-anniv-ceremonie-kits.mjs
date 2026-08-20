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
  'anniv-ceremonie-new',
  'splendeur-v-nementielle-main',
  'src',
  'kits',
);
const destBase = path.join(__dirname, '..', 'lib', 'kits');

function pascal(name) {
  return name.split('_').map((p) => p[0].toUpperCase() + p.slice(1)).join('');
}

for (const cat of ['anniversaire', 'ceremonie_religieuse']) {
  const srcCat = path.join(importBase, cat);
  if (!fs.existsSync(srcCat)) {
    console.warn(`Skip ${cat}: source not found`);
    continue;
  }

  const destCat = path.join(destBase, cat);
  const incoming = fs.readdirSync(srcCat).filter((n) => fs.statSync(path.join(srcCat, n)).isDirectory());

  if (fs.existsSync(destCat)) {
    for (const existing of fs.readdirSync(destCat)) {
      if (!incoming.includes(existing)) {
        fs.rmSync(path.join(destCat, existing), { recursive: true, force: true });
        console.log(`Removed obsolete kit ${cat}/${existing}`);
      }
    }
  }

  for (const name of incoming) {
    const destDir = path.join(destCat, name);
    fs.mkdirSync(destDir, { recursive: true });
    fs.copyFileSync(path.join(srcCat, name, 'kit.meta.json'), path.join(destDir, 'kit.meta.json'));
    const meta = JSON.parse(fs.readFileSync(path.join(destDir, 'kit.meta.json'), 'utf8'));
    const stub = `/** ${meta.label} — rendu via renderKitLayout (${meta.templateId}) */\nexport default function ${pascal(name)}() { return null; }\n`;
    fs.writeFileSync(path.join(destDir, 'KitTemplate.tsx'), stub);
  }
}

console.log('Copied anniversaire + ceremonie_religieuse kits (splendeur-v-nementielle)');
