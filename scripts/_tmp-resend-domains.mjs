/**
 * List verified Resend domains (names only).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let key = '';
for (const line of fs.readFileSync(path.join(root, 'supabase/functions/.env'), 'utf8').split('\n')) {
  const t = line.trim();
  if (t.startsWith('RESEND_API_KEY=')) key = t.slice('RESEND_API_KEY='.length).trim();
}
const res = await fetch('https://api.resend.com/domains', {
  headers: { Authorization: `Bearer ${key}` },
});
const json = await res.json();
const list = Array.isArray(json) ? json : json.data ?? [];
console.log(
  'domains',
  list.map((d) => ({ name: d.name, status: d.status })),
);
