/**
 * Tests statiques PayTech crédits — HMAC + idempotence SQL (grep).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import assert from 'node:assert/strict';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

const migration = read('supabase/migrations/20250623000001_paytech_credit_wallet.sql');
const webhook = read('supabase/functions/payments-paytech-webhook/index.ts');
const provider = read('supabase/functions/_shared/credit-payments/paytech-provider.ts');

assert.match(migration, /credit_packs/, 'credit_packs table');
assert.match(migration, /credit_wallets/, 'credit_wallets table');
assert.match(migration, /payment_transactions/, 'payment_transactions table');
assert.match(migration, /payment_webhooks/, 'payment_webhooks table');
assert.match(migration, /UNIQUE \(provider_id, provider_event_id\)/, 'webhook idempotence');
assert.match(migration, /process_paytech_credit_webhook/, 'webhook RPC');
assert.match(migration, /INSERT INTO public.credit_packs/, 'seed packs');

assert.match(webhook, /verifyPayTechIpn/, 'IPN verification');
assert.match(webhook, /allowPayTechWebhookSkipVerify/, 'prod skip-verify fail-closed');
assert.match(webhook, /process_paytech_credit_webhook/, 'RPC call');
assert.match(provider, /allowPayTechWebhookSkipVerify/, 'skip helper');
assert.match(provider, /if \(env === 'prod'\) return false/, 'prod never skips HMAC');
assert.match(provider, /hmacSha256Hex/, 'HMAC helper');
assert.match(provider, /payment\/request-payment/, 'PayTech API endpoint');

assert.doesNotMatch(provider, /9e35cbfb99b07772/, 'no hardcoded API key');
assert.doesNotMatch(provider, /2a9796dc32f55e59/, 'no hardcoded API secret');

console.log('paytech-credit tests: OK');
