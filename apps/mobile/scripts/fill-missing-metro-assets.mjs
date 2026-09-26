/**
 * Scan every static asset require in apps/mobile and alias missing files
 * from existing on-disk assets. Temporary — not official ZIP packs.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const mobileRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const assetsRoot = join(mobileRoot, 'assets');
const SKIP_DIR = new Set(['node_modules', '_import', 'dist', '.git', '.tmp-expo-export-fav']);

const REQUIRE_RE = /require\(\s*['"]([^'"]+\.(?:png|jpe?g|webp|gif|html|mp4|svg))['"]\s*\)/g;
const JSON_ASSET_RE = /["']\.\/assets\/[^"']+\.(?:png|jpe?g|webp|gif|html)["']/g;

function walk(dir, out = []) {
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIR.has(name.name) || name.name.startsWith('.')) continue;
    const full = join(dir, name.name);
    if (name.isDirectory()) walk(full, out);
    else if (/\.(ts|tsx|js|jsx|json)$/.test(name.name)) out.push(full);
  }
  return out;
}

function resolveRequire(spec, fromFile) {
  if (spec.startsWith('@/assets/')) return join(assetsRoot, spec.slice('@/assets/'.length));
  if (spec.startsWith('../assets/') || spec.startsWith('./assets/') || spec.startsWith('../../assets/')) {
    return join(dirname(fromFile), spec);
  }
  if (spec.startsWith('./assets/')) return join(mobileRoot, spec.slice(2));
  return null;
}

function collectExisting(dir, exts, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    if (name.name.startsWith('.') || SKIP_DIR.has(name.name)) continue;
    const full = join(dir, name.name);
    if (name.isDirectory()) collectExisting(full, exts, out);
    else if (exts.has(extname(name.name).toLowerCase()) && statSync(full).size >= 2000) out.push(full);
  }
  return out;
}

const pngDonors = collectExisting(assetsRoot, new Set(['.png']));
const jpgDonors = collectExisting(assetsRoot, new Set(['.jpg', '.jpeg']));
const htmlDonors = collectExisting(assetsRoot, new Set(['.html']));

function pickDonor(dest, donors) {
  if (!donors.length) return null;
  const key = dest.replace(/\\/g, '/');
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return donors[hash % donors.length];
}

const STUB_HTML = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>INVORA</title>
<style>html,body{margin:0;height:100%;background:#161826;color:#FAD5C0;font-family:system-ui}</style>
</head>
<body>
<invora-splash id="s"></invora-splash>
<script>
setTimeout(function(){
  try{if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage('done');}catch(e){}
},800);
</script>
</body>
</html>
`;

const required = new Map();

for (const file of walk(mobileRoot)) {
  const text = readFileSync(file, 'utf8');
  REQUIRE_RE.lastIndex = 0;
  let m;
  while ((m = REQUIRE_RE.exec(text))) {
    const spec = m[1];
    if (spec.startsWith('http') || spec.includes('node_modules')) continue;
    if (spec.endsWith('.mp4')) continue;
    const abs = resolveRequire(spec, file);
    if (!abs) continue;
    required.set(abs, spec);
  }
  if (file.endsWith('app.json') || file.endsWith('app.config.js')) {
    JSON_ASSET_RE.lastIndex = 0;
    let j;
    while ((j = JSON_ASSET_RE.exec(text))) {
      const spec = j[0].slice(1, -1);
      required.set(join(mobileRoot, spec.replace(/^\.\//, '')), spec);
    }
  }
}

const extraKnown = [
  join(assetsRoot, 'intro', 'opening.html'),
  join(assetsRoot, 'intro', 'invora-splash.js'),
  join(assetsRoot, 'landing', 'landing-poster.png'),
  join(assetsRoot, 'icon.png'),
  join(assetsRoot, 'splash.png'),
  join(assetsRoot, 'adaptive-icon.png'),
];
for (const p of extraKnown) required.set(p, relative(assetsRoot, p));

const missing = [];
const present = [];
for (const [abs, spec] of required) {
  if (existsSync(abs) && statSync(abs).size > 0) present.push(spec);
  else missing.push({ abs, spec });
}

console.log(`Required assets: ${required.size}`);
console.log(`Present: ${present.length}`);
console.log(`Missing: ${missing.length}`);

const created = [];
for (const { abs, spec } of missing) {
  mkdirSync(dirname(abs), { recursive: true });
  const ext = extname(abs).toLowerCase();
  if (ext === '.html') {
    const donor = pickDonor(abs, htmlDonors);
    if (donor) copyFileSync(donor, abs);
    else writeFileSync(abs, STUB_HTML, 'utf8');
    created.push(spec);
    continue;
  }
  if (ext === '.js') {
    writeFileSync(abs, '/* stub invora-splash — pack intro absent */\n', 'utf8');
    created.push(spec);
    continue;
  }
  const donors = ext === '.png' || ext === '.webp' || ext === '.gif' ? pngDonors : jpgDonors;
  const donor = pickDonor(abs, donors);
  if (!donor) {
    console.error(`NO DONOR for ${spec}`);
    continue;
  }
  copyFileSync(donor, abs);
  created.push(`${spec} ← ${relative(assetsRoot, donor)}`);
}

for (const line of created) console.log(`ALIAS ${line}`);

const still = [];
for (const [abs, spec] of required) {
  if (!existsSync(abs) || statSync(abs).size === 0) still.push(spec);
}

if (still.length) {
  console.error(`STILL MISSING (${still.length}):`);
  for (const s of still) console.error(`  ${s}`);
  process.exit(1);
}

console.log('OK — 0 asset require manquant');
