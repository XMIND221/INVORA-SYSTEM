/**
 * Colle React, le moteur et les PNG dans un seul HTML.
 * La WebView Expo ne charge pas les fichiers voisins (vendor/, intro/).
 * Les remplacements passent par une fonction : le JS de React contient des
 * séquences $ que String.replace interpréterait.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets/intro/opening');
const html = fs.readFileSync(path.join(dir, 'invora-intro.html'), 'utf8');
const react = fs.readFileSync(path.join(dir, 'vendor/react.production.min.js'), 'utf8');
const reactDom = fs.readFileSync(path.join(dir, 'vendor/react-dom.production.min.js'), 'utf8');
let compiled = fs.readFileSync(path.join(dir, 'invora-intro.compiled.js'), 'utf8');

const pngs = {
  'intro/invora-symbole.png': fs.readFileSync(path.join(dir, 'intro/invora-symbole.png')),
  'intro/invora-mot.png': fs.readFileSync(path.join(dir, 'intro/invora-mot.png')),
  'intro/invora-slogan.png': fs.readFileSync(path.join(dir, 'intro/invora-slogan.png')),
};

function dataUri(buf) {
  return `data:image/png;base64,${buf.toString('base64')}`;
}

function shield(js) {
  return js.replace(/<\/script/gi, () => '<\\/script');
}

function swap(source, needle, value) {
  if (!source.includes(needle)) {
    throw new Error(`missing ${needle}`);
  }
  return source.replace(needle, () => value);
}

for (const [rel, buf] of Object.entries(pngs)) {
  compiled = compiled.split(rel).join(dataUri(buf));
}

let out = html;
out = swap(out, '<script src="vendor/react.production.min.js"></script>', `<script>${shield(react)}</script>`);
out = swap(out, '<script src="vendor/react-dom.production.min.js"></script>', `<script>${shield(reactDom)}</script>`);
out = swap(out, '<script src="invora-intro.compiled.js"></script>', `<script>${shield(compiled)}</script>`);

for (const [rel, buf] of Object.entries(pngs)) {
  out = out.split(rel).join(dataUri(buf));
}

if (out.includes('src="vendor/') || out.includes('src="invora-intro.compiled.js"') || out.includes('intro/invora-symbole.png')) {
  throw new Error('external references remain');
}
if (!out.includes(react.slice(0, 80)) || !out.includes(reactDom.slice(0, 80))) {
  throw new Error('react source was rewritten');
}

const dest = path.join(dir, 'invora-intro.inline.html');
fs.writeFileSync(dest, out);
console.log(`wrote ${dest} (${out.length} bytes)`);
