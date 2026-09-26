/**
 * Diagnostic one-shot — statuses only, emails masked.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function readEnv(key) {
  const envPath = path.join(root, '.env');
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq <= 0) continue;
    if (t.slice(0, eq).trim() === key) return t.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
  }
  return process.env[key] ?? '';
}

function maskEmail(v) {
  const s = String(v ?? '').trim();
  if (!s.includes('@')) return s ? '(set)' : '(empty)';
  const [u, d] = s.split('@');
  return `${(u ?? '').slice(0, 2)}***@${d}`;
}

const url = readEnv('SUPABASE_URL') || readEnv('VITE_SUPABASE_URL');
const key = readEnv('SUPABASE_SERVICE_ROLE_KEY');
if (!url || !key) {
  console.error('missing supabase env');
  process.exit(1);
}

const sb = createClient(url, key);
const since = new Date(Date.now() - 48 * 3600 * 1000).toISOString();

const { data: queue, error: qErr } = await sb
  .from('notification_queue')
  .select('id, channel, status, recipient_email, last_error, provider, created_at, attempt_count')
  .eq('channel', 'email')
  .gte('created_at', since)
  .order('created_at', { ascending: false })
  .limit(25);

if (qErr) {
  console.error('queue', qErr.message);
} else {
  console.log('email_queue', (queue ?? []).length);
  for (const row of queue ?? []) {
    console.log(
      JSON.stringify({
        status: row.status,
        provider: row.provider,
        attempts: row.attempt_count,
        error: row.last_error,
        to: maskEmail(row.recipient_email),
        at: row.created_at,
      }),
    );
  }
}

const { data: tpl, error: tErr } = await sb
  .from('notification_templates')
  .select('slug, channel, is_active')
  .eq('slug', 'invitation_sent');

if (tErr) console.error('tpl', tErr.message);
else console.log('templates', tpl);

const { data: inv, error: iErr } = await sb
  .from('invitations')
  .select('id, guest_email, status, distributed_at, created_at')
  .not('guest_email', 'is', null)
  .gte('created_at', since)
  .order('created_at', { ascending: false })
  .limit(15);

if (iErr) console.error('inv', iErr.message);
else {
  console.log('invitations_with_email', (inv ?? []).length);
  for (const row of inv ?? []) {
    console.log(
      JSON.stringify({
        status: row.status,
        distributed: Boolean(row.distributed_at),
        email: maskEmail(row.guest_email),
        at: row.created_at,
      }),
    );
  }
}
