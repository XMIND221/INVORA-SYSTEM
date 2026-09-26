import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let key = '';
for (const line of fs.readFileSync(path.join(root, 'supabase/functions/.env'), 'utf8').split('\n')) {
  const t = line.trim();
  if (t.startsWith('RESEND_API_KEY=')) key = t.slice('RESEND_API_KEY='.length).trim().replace(/^["']|["']$/g, '');
}
const headers = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };

const domainsRes = await fetch('https://api.resend.com/domains', { headers });
const domains = await domainsRes.json();
const list = Array.isArray(domains) ? domains : domains.data ?? [];
console.log('account_domains', list.map((d) => ({ name: d.name, status: d.status })));

const apiRes = await fetch('https://api.resend.com/api-keys', { headers });
const keys = await apiRes.json();
const keyList = Array.isArray(keys) ? keys : keys.data ?? [];
console.log(
  'api_keys',
  keyList.map((k) => ({ name: k.name, created: k.created_at })),
);
