/**
 * Upsert KEY=value in an env file. Never prints values.
 * Usage: node scripts/upsert-env-key.mjs <file> KEY=value [KEY=value...]
 */
import fs from 'fs';
import path from 'path';

const file = process.argv[2];
const pairs = process.argv.slice(3);
if (!file || pairs.length === 0) {
  console.error('usage: node scripts/upsert-env-key.mjs <file> KEY=value');
  process.exit(1);
}

const abs = path.resolve(file);
let text = fs.existsSync(abs) ? fs.readFileSync(abs, 'utf8') : '';
if (text && !text.endsWith('\n')) text += '\n';

for (const pair of pairs) {
  const eq = pair.indexOf('=');
  if (eq < 1) continue;
  const key = pair.slice(0, eq).trim();
  const value = pair.slice(eq + 1);
  const re = new RegExp(`^${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}=.*$`, 'm');
  if (re.test(text)) text = text.replace(re, `${key}=${value}`);
  else text += `${key}=${value}\n`;
  console.log(`[env] upsert ${key} → ${path.basename(abs)}`);
}

fs.mkdirSync(path.dirname(abs), { recursive: true });
fs.writeFileSync(abs, text, 'utf8');
