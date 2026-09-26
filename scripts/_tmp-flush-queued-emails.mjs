/**
 * Flush queued invitation emails via Resend, then finalize the queue.
 * Logs statuses only — no full addresses or bodies.
 */
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function readEnvFile(file, key) {
  const p = path.join(root, file);
  if (!fs.existsSync(p)) return '';
  for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq <= 0) continue;
    if (t.slice(0, eq).trim() === key) return t.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
  }
  return '';
}

function maskEmail(v) {
  const s = String(v ?? '');
  if (!s.includes('@')) return '(empty)';
  const [u, d] = s.split('@');
  return `${(u ?? '').slice(0, 2)}***@${d}`;
}

function dbQueryFile(rel) {
  const r = spawnSync(
    'npx',
    ['supabase', 'db', 'query', '--linked', '--output', 'json', '-f', rel],
    { cwd: root, encoding: 'utf8', shell: true },
  );
  const text = `${r.stdout ?? ''}\n${r.stderr ?? ''}`;
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end < start) {
    throw new Error(`db query failed: ${text.slice(0, 500)}`);
  }
  return JSON.parse(text.slice(start, end + 1));
}

const resendKey = readEnvFile('supabase/functions/.env', 'RESEND_API_KEY');
const resendFrom =
  readEnvFile('supabase/functions/.env', 'RESEND_FROM_EMAIL') || 'INVORA <onboarding@resend.dev>';
if (!resendKey) {
  console.error('RESEND_API_KEY missing');
  process.exit(1);
}

const fromDomain = (resendFrom.match(/@([^>]+)/)?.[1] ?? resendFrom).trim();
console.log('from_domain', fromDomain);

const payload = dbQueryFile('scripts/_tmp-queued-emails.sql');

const rows = payload.rows ?? [];
console.log('to_send', rows.length);

for (const row of rows) {
  const to = String(row.email ?? '').trim();
  console.log('sending', maskEmail(to));
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: resendFrom,
      to: [to],
      subject: String(row.subject ?? 'INVORA'),
      text: String(row.body ?? ''),
    }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error('resend_fail', res.status, json.message ?? json.name ?? 'error');
    const err = String(json.message ?? `resend_http_${res.status}`).replace(/'/g, "''");
    const errSql = path.join(root, 'scripts/_tmp-finalize.sql');
    fs.writeFileSync(
      errSql,
      `select public.finalize_notification_dispatch('${row.id}'::uuid, false, 'resend', null, '${err}');\n`,
    );
    dbQueryFile('scripts/_tmp-finalize.sql');
    continue;
  }
  const mid = String(json.id ?? `resend-${row.id}`).replace(/'/g, "''");
  fs.writeFileSync(
    path.join(root, 'scripts/_tmp-finalize.sql'),
    `select public.finalize_notification_dispatch('${row.id}'::uuid, true, 'resend', '${mid}', null);\n`,
  );
  dbQueryFile('scripts/_tmp-finalize.sql');
  console.log('resend_ok', maskEmail(to));
}
