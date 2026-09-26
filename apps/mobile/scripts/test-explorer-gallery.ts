import { writeFileSync } from 'node:fs';
import { galleryFromCoverUri } from '../lib/explorer-gallery-policy';
import { resolveExplorerDisplayVenues } from '../lib/explorer-ui';
import { createDefaultAdvancedUiFilters } from '../lib/explorer-advanced-filters';
import type { PublishedVenueMapped as PublishedVenue } from '../lib/explorer-venue-map';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

const real: PublishedVenue = {
  id: '11111111-1111-1111-1111-111111111111',
  slug: 'real',
  discoveryCode: null,
  title: 'Lieu réel',
  description: null,
  coverUrl: 'https://cdn.example/cover.jpg',
  locationAddress: null,
  city: 'Dakar',
  establishmentType: 'musee',
  startsAt: null,
  locationLat: 14.7,
  locationLng: -17.4,
  minPriceCents: 1000,
  hasAvailableOffer: true,
  distanceKm: null,
};

const gallery = galleryFromCoverUri(real.coverUrl);
check('real_uses_cover', gallery[0] === 'https://cdn.example/cover.jpg');
check('real_no_unsplash', gallery.every((u) => !u.includes('unsplash.com')));
check('real_no_other_venue', gallery.every((u) => !u.includes('preview-')));

const empty = galleryFromCoverUri(null);
check('empty_neutral', empty.every((u) => u === ''));
check('empty_no_unsplash', empty.every((u) => !u.includes('unsplash.com')));

const gate = { search: '', ui: createDefaultAdvancedUiFilters() };
const emptyCatalog = resolveExplorerDisplayVenues([], gate);
check('catalog_empty_no_fake', !emptyCatalog.usingPreview && emptyCatalog.venues.length === 0);

const failed = cases.filter(([, ok]) => !ok);
writeFileSync(
  'scripts/_hardening_gallery.json',
  JSON.stringify({ total: cases.length, failed, cases }, null, 2),
);
if (failed.length) {
  console.error('FAIL', failed);
  process.exit(1);
}
console.log('PASS gallery', cases.length);
