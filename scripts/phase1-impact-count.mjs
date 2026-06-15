import { readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const mobile = join(root, 'apps/mobile');

const components = [
  'components/experience-hub/ExperienceDashboardNav.tsx',
  'components/create/CompactCategoryCard.tsx',
  'components/ExperienceCardPremium.tsx',
  'components/EventCard.tsx',
  'components/WalletCardPremium.tsx',
  'components/AccessCard.tsx',
  'components/create/CategoryGridCard.tsx',
  'components/create/PremiumVariantCard.tsx',
  'components/creative/SupportPreviewCard.tsx',
  'components/public/PublicHero.tsx',
  'components/public/PublicHowItWorks.tsx',
  'components/public/PublicSocialProof.tsx',
  'components/public/PublicActionGrid.tsx',
  'components/public/PublicQuickLookup.tsx',
  'components/public/PublicPassView.tsx',
  'components/wallet/WalletDashboard.tsx',
  'components/ux/TierTable.tsx',
  'components/ux/StatusBanner.tsx',
  'components/ux/QuickActionGrid.tsx',
  'components/ScannerResult.tsx',
  'components/ScannerResultSheet.tsx',
];

const hooks = [
  'hooks/usePublishExperience.ts',
  'hooks/usePartnerDashboard.ts',
  'hooks/useInviterQuote.ts',
  'hooks/useVendreQuote.ts',
  'hooks/useWalletAnalytics.ts',
];

const services = ['services/public-access.service.ts'];

const libs = ['lib/event-next-action.ts'];

const routes = [
  'app/(tabs)/evenements/create/access.tsx',
  'app/(tabs)/evenements/create/config.tsx',
  'app/(tabs)/evenements/create/recap.tsx',
  'app/auth/login.tsx',
  'app/auth/register.tsx',
  'app/(tabs)/parametres.tsx',
  'app/(tabs)/partenaires.tsx',
  'app/(tabs)/evenements/inviter.tsx',
  'app/(tabs)/evenements/vendre.tsx',
];

const web = ['src/integration/lovable/finance-mock.ts'];

function countLines(relPaths, base) {
  let total = 0;
  let files = 0;
  const missing = [];
  for (const rel of relPaths) {
    const p = join(base, rel);
    if (!existsSync(p)) {
      missing.push(rel);
      continue;
    }
    const lines = readFileSync(p, 'utf8').split('\n').length;
    total += lines;
    files += 1;
  }
  return { total, files, missing };
}

const c = countLines(components, mobile);
const h = countLines(hooks, mobile);
const s = countLines(services, mobile);
const l = countLines(libs, mobile);
const r = countLines(routes, mobile);
const w = countLines(web, root);

const hubAction = existsSync(join(mobile, 'lib/event-hub-action.ts'))
  ? readFileSync(join(mobile, 'lib/event-hub-action.ts'), 'utf8').split('\n').length
  : 0;

console.log(JSON.stringify({
  components: c,
  hooks: h,
  services: s,
  libs_merge: { ...l, hubAction_kept_approx: hubAction },
  routes: r,
  web: w,
  total_lines:
    c.total + h.total + s.total + l.total + r.total + w.total,
  total_files: c.files + h.files + s.files + l.files + r.files + w.files,
}, null, 2));
