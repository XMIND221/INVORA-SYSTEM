import { writeFileSync } from 'node:fs';
import { isComeWithMeParam } from '../lib/visitor-come';
import { buildComeWithMeMessage, buildVisitorDiscoveryUrl } from '../lib/visitor-share-messages';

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
check('msg_come', msg.includes('come=1') && msg.includes('Viens avec moi'));
check('msg_no_secret', !/qr|accessToken|secureLink|TKT-/i.test(msg));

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
