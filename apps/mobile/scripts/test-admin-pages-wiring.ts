/**
 * Admin décisions + pages/liens — lecture source, pas de réseau.
 * Run from repo root: npx tsx apps/mobile/scripts/test-admin-pages-wiring.ts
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
function has(rel: string): boolean {
  return existsSync(join(repo, rel));
}

const dashboard = src('src/pages/admin/AdminDashboardPage.tsx');
check('dash_pros', dashboard.includes('professionalApplications') && dashboard.includes('Dossiers pro'));
check('dash_payouts', dashboard.includes('payouts') && dashboard.includes('Retraits'));
check('dash_payments', dashboard.includes('payments') && dashboard.includes('Paiements'));
check('dash_scanner', dashboard.includes('Sièges scanner') && dashboard.includes('OFFICIAL_SCANNER_SEATS'));
check('dash_tarifs', dashboard.includes('Grille officielle'));
check('dash_inviter_rail', dashboard.includes('INVITER') && dashboard.includes('AdminBarChart'));
check('dash_referral_rail', dashboard.includes('Parrainage INV-PAR') && dashboard.includes('referralAdminService'));
check('dash_finance_charts', dashboard.includes('AdminSplitChart') && dashboard.includes('AdminMoneyChart'));

const charts = src('src/components/admin/AdminCharts.tsx');
check('charts_fill_days', charts.includes('fillDailyCounts') && charts.includes('fillDailyMoney'));
check('charts_no_estimate', charts.includes('aucune estimation'));

const layout = src('src/layouts/AdminLayout.tsx');
check('nav_groups', layout.includes("group: 'Décider'") && layout.includes("group: 'Argent'") && layout.includes("group: 'Ops'"));

const financePage = src('src/pages/admin/AdminFinanceOverviewPage.tsx');
check('finance_charts', financePage.includes('AdminMoneyChart') && financePage.includes('AdminSplitChart'));

check('migration_admin_ops', has('supabase/migrations/20261008000001_admin_official_ops.sql'));
const adminOps = src('supabase/migrations/20261008000001_admin_official_ops.sql');
check('migration_series', adminOps.includes("'series'") && adminOps.includes('creditsInWallets'));

const settings = src('src/pages/admin/AdminSettingsPage.tsx');
check('settings_readonly', settings.includes('Grille tarifaire officielle') && settings.includes('Lecture seule'));
check('settings_falcon_2000', settings.includes('OFFICIAL_SCANNER_SEATS'));
check('settings_pack', settings.includes('OFFICIAL_VENDRE_PACK'));
check('settings_no_paytech_editor', !settings.includes('PayTech env') && settings.includes('mode test'));

const tariff = src('src/lib/invora-official-tariff.ts');
check('tariff_pack_free', tariff.includes('monthlyFcfa: 0'));
check('tariff_no_ticket_partner', tariff.includes('partnerTicketFcfa: 0'));
check('tariff_paytech_invora', tariff.includes("paytechBorneBy: 'invora'"));
check('tariff_falcon_2000', tariff.includes('falcon: { fcfa: 2000, credits: 1'));
check('tariff_sec_1000', tariff.includes('fcfa: 1000') && tariff.includes('credits: 1'));

const users = src('src/pages/admin/AdminUsersPage.tsx');
check('users_guard', users.includes('isProtectedAdminAccount') && users.includes('PROTECTED_ACCOUNT_MESSAGE'));
check('users_hide_actions', users.includes('isProtectedAdminAccount') && users.includes('Suspendre'));

const credits = src('src/pages/admin/AdminCreditsPage.tsx');
check('credits_guard', credits.includes('isProtectedAdminAccount') && credits.includes('usePlatformAdminUserDetail'));
check('credits_disable', credits.includes('disabled={busy || isProtected}'));

const protectedAccounts = src('src/lib/admin-protected-accounts.ts');
check('protected_env', protectedAccounts.includes('VITE_ADMIN_PROTECTED_EMAILS'));
check('protected_default_email', protectedAccounts.includes('invoratest@1.com'));

const guard = src('src/components/admin/AdminGuard.tsx');
check('admin_global_gate', guard.includes('admin.global') && guard.includes('isSuperAdmin'));

const referralAdmin = src('src/pages/admin/AdminReferralApplicationsPage.tsx');
check('referral_tabs', referralAdmin.includes('Candidatures') && referralAdmin.includes('Retraits') && referralAdmin.includes('Commissions'));
check('referral_dossier', referralAdmin.includes('Dossier complet') && referralAdmin.includes('Justificatif') && referralAdmin.includes('Reversement'));
check('referral_kpis', referralAdmin.includes('get_referral_admin_overview') || referralAdmin.includes('pendingApplications'));

const mobileAdmin = src('apps/mobile/app/admin/index.tsx');
check(
  'mobile_admin_bridge',
  mobileAdmin.includes('EXPO_PUBLIC_APP_URL') &&
    mobileAdmin.includes('compte/super-admin') &&
    !mobileAdmin.includes('Linking.openURL'),
);

const packBanner = src('apps/mobile/components/professional/ProfessionalPricingBanner.tsx');
check('pack_ui_free', packBanner.includes('Présence gratuite') && packBanner.includes('100 %') && !packBanner.includes('4 %'));
check('pack_ui_no_starter_15k', !/15\s*000/.test(packBanner) && !packBanner.includes('Starter'));

check('migration_falcon', has('supabase/migrations/20260927000001_falcon_scanner_seat_2000_1_credit.sql'));
const migration = src('supabase/migrations/20260927000001_falcon_scanner_seat_2000_1_credit.sql');
check('migration_venue_2000', /THEN 2000 ELSE 1000 END,\s*1;/s.test(migration));
check('migration_event_1000', migration.includes('ELSE 1000'));

const failed = cases.filter(([, ok]) => !ok);
for (const [id, ok] of cases) {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id}`);
}
if (failed.length > 0) {
  console.error(`\n${failed.length} failed`);
  process.exit(1);
}
console.log(`\n${cases.length} passed`);
