import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const path = resolve(root, '.env');
if (!existsSync(path)) {
  console.log('NO_ENV_FILE');
  process.exit(1);
}
const e = readFileSync(path, 'utf8');
for (const k of [
  'VITE_SUPABASE_URL',
  'VITE_SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
  'TEST_USER_EMAIL',
  'TEST_USER_PASSWORD',
]) {
  const m = e.match(new RegExp(`^${k}=(.*)$`, 'm'));
  const v = m ? m[1].trim() : '';
  console.log(`${k}: ${!v ? 'MISSING' : `${v.length} chars`}`);
}
