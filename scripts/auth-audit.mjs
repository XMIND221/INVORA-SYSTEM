import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const envPath = resolve(root, 'apps/mobile/.env');
const env = Object.fromEntries(
  readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith('#'))
    .map((l) => {
      const i = l.indexOf('=');
      return [l.slice(0, i), l.slice(i + 1)];
    }),
);

const URL = env.EXPO_PUBLIC_SUPABASE_URL;
const KEY = env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

async function call(name, path, body, method = 'POST') {
  const res = await fetch(`${URL}${path}`, {
    method,
    headers: {
      apikey: KEY,
      Authorization: `Bearer ${KEY}`,
      'Content-Type': 'application/json',
    },
    body: body != null ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  console.log(`\n=== ${name} ===`);
  console.log('HTTP', res.status);
  console.log(JSON.stringify(json, null, 2));
  return { status: res.status, json };
}

console.log('URL:', URL);
console.log('KEY prefix:', KEY?.slice(0, 24) + '...');

await call('RPC check_otp_rate_limit', '/rest/v1/rpc/check_otp_rate_limit', {
  p_identifier: 'audit@gmail.com',
  p_channel: 'email',
  p_device_id: 'audit-device',
});

await call('RPC log_otp_attempt', '/rest/v1/rpc/log_otp_attempt', {
  p_identifier: 'audit@gmail.com',
  p_channel: 'email',
  p_attempt_kind: 'send',
  p_device_id: 'audit-device',
  p_success: true,
});

await call('Auth OTP email', '/auth/v1/otp', {
  email: 'invora.audit.test@gmail.com',
  create_user: true,
});

await call('Auth OTP phone SN', '/auth/v1/otp', {
  phone: '+221771234567',
  create_user: true,
});

await call('Auth OTP phone FR', '/auth/v1/otp', {
  phone: '+33612345678',
  create_user: true,
});

await call('Auth signUp', '/auth/v1/signup', {
  email: 'invora.audit.signup@gmail.com',
  password: 'TestAudit123!',
});

await call('Auth signIn password', '/auth/v1/token?grant_type=password', {
  email: 'invora.audit.test@gmail.com',
  password: 'wrongpassword',
});

await call('Auth GET settings', '/auth/v1/settings', null, 'GET');
