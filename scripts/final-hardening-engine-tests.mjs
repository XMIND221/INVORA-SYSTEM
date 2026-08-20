/**
 * Tests statiques FINAL HARDENING — migration + AuthGate + PayTech + Explorer.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import assert from 'node:assert/strict';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

const migration = read('supabase/migrations/20260826000001_final_hardening.sql');
const authGate = read('apps/mobile/lib/auth-gate.ts');
const explorerUi = read('apps/mobile/lib/explorer-ui.ts');
const gallery = read('apps/mobile/lib/explorer-venue-gallery.ts');
const galleryPolicy = read('apps/mobile/lib/explorer-gallery-policy.ts');
const come = read('apps/mobile/lib/visitor-come.ts');
const ticketWebhook = read('supabase/functions/payments-paytech-ticket-webhook/index.ts');
const creditWebhook = read('supabase/functions/payments-paytech-webhook/index.ts');
const provider = read('supabase/functions/_shared/credit-payments/paytech-provider.ts');
const accueil = read('apps/mobile/components/visitor/VisitorAccueilWorkspace.tsx');
const success = read('apps/mobile/app/billets/achat/success.tsx');

assert.match(migration, /is_ticket_transaction_owner/, 'ticket owner helper');
assert.match(migration, /REVOKE EXECUTE ON FUNCTION public.complete_ticket_payment/, 'complete revoked');
assert.match(migration, /mark_sold_out_after_payment/, 'refund path');
assert.match(migration, /'metrics', NULL/, 'public event no metrics');
assert.match(migration, /is_event_organizer\(p_event_id\)/, 'vendre analytics owner');
assert.match(migration, /payment_status <> 'paid'/, 'public ticket paid only');
assert.match(migration, /status IN \('published', 'live'\)/, 'events published');
assert.match(migration, /event_media_insert_own/, 'storage owner write');
assert.match(migration, /owner_id = COALESCE\(owner_id, v_tx.user_id\)/, 'emit owner_id');
assert.doesNotMatch(migration, /auth\.uid\(\) IS NOT NULL/, 'notif analytics no uid bypass');

assert.match(authGate, /tab === 'explorer'/, 'AuthGate explorer');
assert.match(authGate, /root === 'billets'/, 'AuthGate PayTech return');
assert.match(explorerUi, /isExplorerPreviewEnabled/, 'preview gated');
assert.match(galleryPolicy, /galleryFromCoverUri/, 'neutral gallery helper');
assert.doesNotMatch(gallery, /TYPE_POOLS/, 'no Unsplash pad on real venues');
assert.match(come, /isComeWithMeParam/, 'come=1 consumer');
assert.doesNotMatch(accueil, /EXPLORER_PREVIEW_VENUES/, 'accueil no preview');
assert.match(success, /forbidden/, 'PayTech return deny foreign attempt');
assert.match(ticketWebhook, /allowPayTechWebhookSkipVerify/, 'ticket webhook skip helper');
assert.match(creditWebhook, /allowPayTechWebhookSkipVerify/, 'credit webhook skip helper');
assert.match(provider, /if \(env === 'prod'\) return false/, 'prod never skips');

console.log('final-hardening engine tests: OK');
