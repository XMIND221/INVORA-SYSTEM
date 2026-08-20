import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const importBase = path.join(
  __dirname,
  '..',
  '_import',
  'evenement-entreprise-foire',
  'invora-visual-suite-main',
  'src',
  'kits',
);
const destBase = path.join(__dirname, '..', 'lib', 'kits');

function adaptKitTemplate(source) {
  let s = source.replace(/inset:\s*0/g, 'top: 0, left: 0, right: 0, bottom: 0');

  if (!s.includes("InvoraKitProps as KitProps")) {
    s = s.replace(
      /import type \{ KitProps \} from "\.\.\/\.\.\/types";/,
      "import type { InvoraKitProps as KitProps } from '../../meta';",
    );
  }

  if (!s.includes('useKitTemplateFont')) {
    s = s.replace(
      /import type \{ InvoraKitProps as KitProps \} from '\.\.\/\.\.\/meta';/,
      "import type { InvoraKitProps as KitProps } from '../../meta';\nimport { useKitTemplateFont } from '../../kit-template-text';",
    );
    s = s.replace(
      /export default function KitTemplate\(p: KitProps\) \{\s*\n\s*const c = p\.palette;/,
      'export default function KitTemplate(p: KitProps) {\n  const { title: t, meta: m, lineHeight: lh } = useKitTemplateFont();\n  const c = p.palette;',
    );
    s = s.replace(/fontSize:\s*(\d+(?:\.\d+)?)/g, (match, n) => {
      const num = parseFloat(n);
      return num >= 36 ? `fontSize: t(${n})` : `fontSize: m(${n})`;
    });
    s = s.replace(/lineHeight:\s*(\d+(?:\.\d+)?)/g, (match, n) => {
      const num = parseFloat(n);
      return num >= 40 ? `lineHeight: lh(t(${n}))` : `lineHeight: lh(m(${n}))`;
    });
  }

  return s;
}

for (const cat of ['entreprise', 'foire']) {
  const srcCat = path.join(importBase, cat);
  if (!fs.existsSync(srcCat)) {
    console.error(`ERROR: ${cat} kits missing — run from apps/mobile after extracting the zip to _import/evenement-entreprise-foire/`);
    console.error(`  Expected: ${srcCat}`);
    process.exitCode = 1;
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
    const raw = fs.readFileSync(path.join(srcCat, name, 'KitTemplate.tsx'), 'utf8');
    fs.writeFileSync(path.join(destDir, 'KitTemplate.tsx'), adaptKitTemplate(raw));
  }
}

console.log('Copied entreprise + foire kits (Lovable visual suite)');
