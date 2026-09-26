import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function load(path) {
  const out = {};
  if (!existsSync(path)) return out;
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i < 1) continue;
    out[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, '');
  }
  return out;
}

const env = { ...load(resolve(root, '.env')), ...load(resolve(root, 'apps/mobile/.env')) };
const url = env.VITE_SUPABASE_URL || env.EXPO_PUBLIC_SUPABASE_URL;
const anon = env.VITE_SUPABASE_ANON_KEY || env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

const email = process.argv[2] || 'test.orga@invora.dev';
const password = process.argv[3] || 'InvoraTest2026!';

if (!url || !anon) {
  console.log('STATUS=missing_env');
  process.exit(1);
}

const sb = createClient(url, anon, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data, error } = await sb.auth.signUp({
  email,
  password,
  options: {
    data: { full_name: 'Test Organisateur', primary_role: 'organisateur' },
  },
});

if (error) {
  if (/already|registered|exists/i.test(error.message)) {
    const signed = await sb.auth.signInWithPassword({ email, password });
    if (signed.error) {
      console.log('STATUS=exists_wrong_password');
      console.log('MSG=' + signed.error.message);
      process.exit(2);
    }
    console.log('STATUS=exists_ok');
    console.log('EMAIL=' + email);
    console.log('PASSWORD=' + password);
    console.log('USER_ID=' + signed.data.user.id);
    process.exit(0);
  }
  console.log('STATUS=fail');
  console.log('MSG=' + error.message);
  process.exit(1);
}

console.log('STATUS=created');
console.log('EMAIL=' + email);
console.log('PASSWORD=' + password);
console.log('USER_ID=' + (data.user?.id ?? ''));
console.log('CONFIRMED=' + Boolean(data.user?.email_confirmed_at));
console.log('SESSION=' + Boolean(data.session));
