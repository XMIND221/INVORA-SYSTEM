/**
 * Clé publique établissement (code LIEU / slug / UUID).
 * Run: npx tsx apps/mobile/scripts/test-venue-discovery-key.ts
 */
import { buildVenueShareMessage, buildVisitorDiscoveryUrl } from '../lib/visitor-share-messages';
import {
  isVenueDiscoveryUuid,
  isVenueLieuCode,
  normalizeVenueLieuCode,
  venueDiscoveryHandle,
  venueDiscoveryKey,
} from '../lib/venue-discovery-key';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

const id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const lieu = 'LIEU-DKR7K2';

check('uuid_detect', isVenueDiscoveryUuid(id));
check('slug_not_uuid', !isVenueDiscoveryUuid('musee-teranga'));
check('lieu_detect', isVenueLieuCode(lieu));
check('lieu_normalize', normalizeVenueLieuCode('lieu-dkr7k2') === 'LIEU-DKR7K2');
check(
  'key_prefers_lieu',
  venueDiscoveryKey({ eventId: id, slug: 'musee-teranga', discoveryCode: lieu }) === lieu,
);
check('key_prefers_slug', venueDiscoveryKey(id, 'musee-teranga') === 'musee-teranga');
check('key_fallback_uuid', venueDiscoveryKey(id) === id);
check('handle_lieu', venueDiscoveryHandle({ eventId: id, discoveryCode: lieu }) === lieu);
check('handle_slug', venueDiscoveryHandle(id, 'musee-teranga') === 'musee-teranga');
check('handle_uuid_short', venueDiscoveryHandle(id) === 'AAAAAAAA');
check(
  'share_url_lieu',
  buildVisitorDiscoveryUrl(id, { discoveryCode: lieu }).includes('/explorer/etablissement/LIEU-DKR7K2'),
);
check(
  'share_url_slug',
  buildVisitorDiscoveryUrl(id, { slug: 'musee-teranga' }).includes('/explorer/etablissement/musee-teranga'),
);
check(
  'share_url_uuid',
  buildVisitorDiscoveryUrl(id).includes(`/explorer/etablissement/${encodeURIComponent(id)}`),
);
check(
  'share_msg_lieu',
  buildVenueShareMessage({
    eventId: id,
    title: 'Lieu',
    discoveryCode: lieu,
  }).includes('Code : LIEU-DKR7K2'),
);

const failed = cases.filter(([, ok]) => !ok);
for (const [testId, ok] of cases) {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${testId}`);
}
if (failed.length) {
  console.error(`\n${failed.length} failed`);
  process.exit(1);
}
console.log(`\n${cases.length} passed`);
