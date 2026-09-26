/**
 * Recharge test — câblage source, pas de réseau.
 * Run: npx tsx apps/mobile/scripts/test-test-credit-recharge.ts
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

const repo = join(dirname(fileURLToPath(import.meta.url)), '../../..');
function src(rel: string): string {
  return readFileSync(join(repo, rel), 'utf8');
}

const migration = src('supabase/migrations/20261003000001_test_account_credit_recharge.sql');
check('rpc_claim', migration.includes('CREATE OR REPLACE FUNCTION public.claim_test_credits'));
check('flag_column', migration.includes('is_test_account'));
check('allowlist_job', migration.includes('invoratest@1.com'));

const harden = src('supabase/migrations/20261007000001_official_tariff_hardening.sql');
check('harden_no_prod_email', harden.includes('is_invora_test_account') && !harden.includes('doumomo96') && !harden.includes('admin@invora.sn'));
check('harden_qa_domains', harden.includes('@invora.test') && harden.includes('invoratest@1.com'));
check('harden_partner_zero', harden.includes('calculate_partner_commission_vendre') && harden.includes('SELECT 0'));
check('harden_vendre_attr_noop', harden.includes('attribute_partner_vendre_sale') && harden.includes('Plus de ledger billet'));
check('harden_freeze_no_ticket_partner', harden.includes('freeze_finance_settlement') && harden.includes("v_commission_version := 'referral-credits-v1'") && harden.includes('v_partner := 0'));

const jobcorsor = src('supabase/migrations/20261004000001_jobcorsor_test_account.sql');
check('jobcorsor_name', jobcorsor.includes('jobcorsor') && jobcorsor.includes('is_invora_test_account'));
check('jobcorsor_seed', jobcorsor.includes('seed_jobcorsor'));
check('daily_cap', migration.includes('test_credit_daily_cap'));
check('summary_flag', migration.includes("'canClaimTestCredits'"));
check('grant_auth', migration.includes('GRANT EXECUTE ON FUNCTION public.claim_test_credits'));

const panel = src('apps/mobile/components/credits/TestCreditRechargePanel.tsx');
check('presets', panel.includes('50, 150, 500') && panel.includes('claimTestCredits'));
check('hidden_when_off', panel.includes('if (!enabled) return null'));

const workspace = src('apps/mobile/components/credits/CreditWalletWorkspace.tsx');
check('wired', workspace.includes('canClaimTestCredits') && workspace.includes('TestCreditRechargePanel'));

const service = src('apps/mobile/services/credit-purchase.service.ts');
check('map_flag', service.includes('canClaimTestCredits: row.canClaimTestCredits === true'));

const web = src('src/pages/lovable/CreditsPage.tsx');
check('web_claim', web.includes('claimTestCredits') && web.includes('Recharger en test'));

const failed = cases.filter(([, ok]) => !ok);
for (const [id, ok] of cases) {
  console.log(`${ok ? 'OK' : 'FAIL'}  ${id}`);
}
if (failed.length) {
  console.error(`\n${failed.length} échec(s)`);
  process.exit(1);
}
console.log(`\n${cases.length} checks`);

if (!existsSync(join(repo, 'apps/mobile/components/credits/TestCreditRechargePanel.tsx'))) {
  process.exit(1);
}
