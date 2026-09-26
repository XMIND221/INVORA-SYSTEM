import { writeFileSync } from 'node:fs';
import {
  assertPublicShareMessage,
  buildComeWithMeMessage,
  buildEventShareMessage,
  buildVenueShareMessage,
  formatVisitorShareDate,
  COME_WITH_ME_AFTER_SHARE,
  COME_WITH_ME_NEEDS_APP,
} from '../lib/visitor-share-messages';

// Avoid importing public-links (env/RN). Mirror path builder for URL shape checks.
function fakeUrl(eventId: string, come?: boolean) {
  const path = `/explorer/etablissement/${encodeURIComponent(eventId)}`;
  const base = `https://app.example${path}`;
  return come ? `${base}?come=1` : base;
}

const cases: [string, boolean][] = [];

// Patch builders rely on env — test message content structure via direct string checks
// by re-implementing expected patterns against build* which uses env.appUrl or invora://

const venueMsg = buildVenueShareMessage({
  eventId: 'ev-1',
  title: 'Café des Arts',
  address: 'Plateau',
  city: 'Dakar',
});
cases.push(['venue has title', venueMsg.includes('Café des Arts')]);
cases.push(['venue has discover', venueMsg.includes('Découvrir sur INVORA')]);
cases.push(['venue has path', venueMsg.includes('/explorer/etablissement/ev-1')]);

const eventMsg = buildEventShareMessage({
  eventId: 'ev-2',
  title: 'Concert X',
  location: 'Dakar',
  startsAt: '2026-08-22T20:00:00.000Z',
});
cases.push(['event emoji', eventMsg.includes('🎟️')]);
cases.push(['event place', eventMsg.includes('📍')]);
cases.push(['event date', eventMsg.includes('📅')]);
cases.push(['event no qr', !/qr|accessCode|secureLink/i.test(eventMsg)]);

const come = buildComeWithMeMessage({
  eventId: 'ev-3',
  title: 'Soirée VIP',
  location: 'Almadies',
  dateLabel: 'sam. 22 août',
});
cases.push(['come title', come.includes('Un ami t’invite à Soirée VIP')]);
cases.push(['come come=1', come.includes('come=1')]);
cases.push(['come no token', !come.includes('ticket/') && !come.includes('/invite/')]);
cases.push(['come no qr', !/qrCode|QR/i.test(come)]);
cases.push(['come after share', COME_WITH_ME_AFTER_SHARE.includes('QR reste privé')]);
cases.push(['come needs app', COME_WITH_ME_NEEDS_APP.includes('INVORA')]);

const comeNamed = buildComeWithMeMessage({
  eventId: 'ev-3',
  title: 'Soirée VIP',
  fromName: 'Awa Diop',
});
cases.push(['come from=', comeNamed.includes('from=Awa%20Diop')]);
cases.push(['come named', comeNamed.includes('Awa Diop t’invite à Soirée VIP')]);
cases.push(['come not quelquun', !/Quelqu.?un vous invite/i.test(comeNamed)]);

const secret = 'SECRET-TOKEN-XYZ9';
cases.push([
  'assert blocks secret',
  !assertPublicShareMessage(`hello ${secret}`, [secret]),
]);
cases.push(['assert allows clean', assertPublicShareMessage(eventMsg, [secret])]);

const walletSecrets = [
  'TKT-ACCESS-9X',
  'https://example.test/ticket/pubtok_abc',
  'QR-PAYLOAD-XYZ',
];
cases.push([
  'wallet public share blocks pass secrets',
  assertPublicShareMessage(eventMsg, walletSecrets),
]);
cases.push([
  'wallet leak message blocked',
  !assertPublicShareMessage(
    `Concert X\nhttps://example.test/ticket/pubtok_abc\nRéf: TKT-ACCESS-9X`,
    walletSecrets,
  ),
]);

cases.push(['format date', !!formatVisitorShareDate('2026-08-22T20:00:00.000Z')]);
cases.push(['format null', formatVisitorShareDate(null) === null]);

// unused fakeUrl keeps intent documented
void fakeUrl;

const failed = cases.filter(([, ok]) => !ok);
writeFileSync('scripts/_phase4_share_tests.json', JSON.stringify({ cases, failed }, null, 2));
if (failed.length) {
  console.error('FAIL', failed);
  process.exit(1);
}
console.log('PASS', cases.length);
