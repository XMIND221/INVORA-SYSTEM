import { writeFileSync } from 'node:fs';
import { isExistingAccountSignup, mapAuthPasswordError } from '../lib/auth-otp-errors';

const cases: [string, boolean][] = [];

cases.push([
  'rate limit',
  mapAuthPasswordError('email rate limit exceeded').includes('Trop de tentatives'),
]);
cases.push([
  'not confirmed',
  mapAuthPasswordError('Email not confirmed').includes('aucun mail'),
]);
cases.push([
  'already registered',
  mapAuthPasswordError('User already registered').includes('connectez-vous'),
]);
cases.push([
  'bad credentials',
  mapAuthPasswordError('Invalid login credentials').includes('incorrect'),
]);
cases.push(['existing no identities', isExistingAccountSignup({ hasSession: false, identityCount: 0 })]);
cases.push(['new pending confirm', !isExistingAccountSignup({ hasSession: false, identityCount: 1 })]);
cases.push(['has session', !isExistingAccountSignup({ hasSession: true, identityCount: 0 })]);

const failed = cases.filter(([, ok]) => !ok);
writeFileSync('scripts/_auth_password_errors.json', JSON.stringify({ cases, failed }, null, 2));
if (failed.length) {
  console.error('FAIL', failed);
  process.exit(1);
}
console.log('PASS', cases.length);
