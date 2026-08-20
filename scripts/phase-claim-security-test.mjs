import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const v1Migration = readFileSync(
  join(root, 'supabase/migrations/20250624000001_secret_whatsapp_claim_v1.sql'),
  'utf8',
);

assert.ok(v1Migration.includes('claim_inviter_guest_access'), 'V1 claim RPC required');
assert.ok(v1Migration.includes('verify_event_claim_secret'), 'secret verification RPC required');
assert.ok(v1Migration.includes('credit_consumed'), 'credit consumed flag required');
assert.ok(v1Migration.includes('card_downloaded_at'), 'download tracking required');
assert.ok(
  v1Migration.includes('GRANT EXECUTE ON FUNCTION public.claim_inviter_guest_access'),
  'anon must call claim RPC',
);
const claimFn = v1Migration.split('CREATE OR REPLACE FUNCTION public.claim_inviter_guest_access')[1]?.split('$$;')[0] ?? '';
assert.ok(!claimFn.includes('auth.uid()'), 'V1 guest claim must not require auth');

const mobileService = readFileSync(
  join(root, 'apps/mobile/services/guest-claim.service.ts'),
  'utf8',
);
assert.ok(mobileService.includes('claimInviterGuestAccess'), 'mobile service must use V1 claim');
assert.ok(mobileService.includes('verifyEventClaimSecret'), 'mobile service must verify secret');
assert.ok(!mobileService.includes('challengeId'), 'mobile service must not use OTP challenge');
assert.ok(!mobileService.includes('sendOtp'), 'mobile service must not use OTP');

const webService = readFileSync(join(root, 'src/services/guest-claim.service.ts'), 'utf8');
assert.ok(webService.includes('claimInviterGuestAccess'), 'web service must use V1 claim');
assert.ok(!webService.includes('signInWithOtp'), 'web service must not use OTP');

const officialFlow = readFileSync(
  join(root, 'apps/mobile/lib/inviter-official-card-flow.ts'),
  'utf8',
);
assert.ok(officialFlow.includes('claimSecret'), 'distribution message must include secret');
assert.ok(!officialFlow.includes('OTP SMS'), 'distribution copy must not mention OTP SMS');

console.log('Claim V1 static tests: OK');
