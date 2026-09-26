import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isComeWithMeParam } from '../lib/visitor-come';
import {
  buildComeWithMeMessage,
  buildVisitorDiscoveryUrl,
  resolvePublicShareBase,
} from '../lib/visitor-share-messages';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

check('come_1', isComeWithMeParam('1'));
check('come_true', isComeWithMeParam('true'));
check('come_arr', isComeWithMeParam(['1']));
check('come_empty', !isComeWithMeParam(''));
check('come_0', !isComeWithMeParam('0'));
check('come_undef', !isComeWithMeParam(undefined));

const url = buildVisitorDiscoveryUrl('evt-public', { comeWithMe: true });
check('url_has_come', url.includes('come=1'));
check('url_no_token', !/access_token|qr|secureLink|unique_code/i.test(url));

const msg = buildComeWithMeMessage({
  eventId: 'evt-public',
  title: 'Soirée',
  location: 'Dakar',
});
check('msg_come', msg.includes('come=1') && msg.includes('t’invite à'));
check('msg_no_secret', !/qr|accessToken|secureLink|TKT-/i.test(msg));
check('msg_explorer_path', msg.includes('/explorer/etablissement/evt-public'));
check(
  'share_skips_lan',
  resolvePublicShareBase(
    'http://192.168.1.24:8080',
    'https://my-invitation-pass-main.vercel.app',
  ) === 'https://my-invitation-pass-main.vercel.app',
);
check(
  'share_keeps_https_app',
  resolvePublicShareBase(
    'https://my-invitation-pass-main.vercel.app',
    'https://other.example',
  ) === 'https://my-invitation-pass-main.vercel.app',
);
check('share_rejects_lan_only', resolvePublicShareBase('http://192.168.1.24:8080', '') === '');

const named = buildComeWithMeMessage({
  eventId: 'evt-public',
  title: 'Soirée',
  location: 'Dakar',
  fromName: 'Awa Diop',
});
check('msg_from', named.includes('from=Awa%20Diop'));
check('msg_named', named.includes('Awa Diop t’invite à Soirée'));

const ticketingSrc = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), '../../../src/pages/lovable/PublicTicketingPage.tsx'),
  'utf8',
);
check('web_no_quelquun', !/Quelqu.?un vous invite/i.test(ticketingSrc));
check('web_open_cta', ticketingSrc.includes('Ouvrir dans INVORA'));

const vitrineSrc = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), '../components/visitor/PublicVenueOffersWorkspace.tsx'),
  'utf8',
);
check('app_no_quelquun', !/Quelqu.?un vous invite/i.test(vitrineSrc));

const routesSrc = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), '../../../src/integration/lovable/routes.tsx'),
  'utf8',
);
check(
  'web_alias',
  routesSrc.includes('/explorer/etablissement/:eventId') &&
    routesSrc.includes('ExplorerVenuePublicRedirect'),
);

const failed = cases.filter(([, ok]) => !ok);
writeFileSync(
  'scripts/_hardening_come.json',
  JSON.stringify({ total: cases.length, failed, cases }, null, 2),
);
if (failed.length) {
  console.error('FAIL', failed);
  process.exit(1);
}
console.log('PASS come', cases.length);
