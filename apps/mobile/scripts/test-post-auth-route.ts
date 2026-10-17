import { writeFileSync } from 'node:fs';
import { isInternalAppRoute, resolvePostAuthRoute } from '../lib/post-auth-route';

const cases: [string, boolean][] = [];

cases.push(['tabs ok', isInternalAppRoute('/(tabs)/accueil')]);
cases.push(['relative ok', isInternalAppRoute('/auth/enter')]);
cases.push(['http blocked', !isInternalAppRoute('https://evil.example/phish')]);
cases.push(['protocol relative blocked', !isInternalAppRoute('//evil.example/phish')]);
cases.push(['js blocked', !isInternalAppRoute('javascript:alert(1)')]);
cases.push(['empty blocked', !isInternalAppRoute('')]);
cases.push([
  'resolve ignores host',
  resolvePostAuthRoute({ redirect: 'https://evil.example', defaultHome: '/(tabs)/accueil' }) ===
    '/(tabs)/accueil',
]);
cases.push([
  'resolve keeps internal',
  resolvePostAuthRoute({
    redirect: '/(tabs)/compte/credits',
    defaultHome: '/(tabs)/accueil',
  }) === '/(tabs)/compte/credits',
]);

const failed = cases.filter(([, ok]) => !ok);
writeFileSync('scripts/_post_auth_route.json', JSON.stringify({ cases, failed }, null, 2));
if (failed.length) {
  console.error('FAIL', failed);
  process.exit(1);
}
console.log('PASS', cases.length);
