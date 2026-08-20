/**
 * Tests Phase 9 — dashboard organisateur (helpers).
 * Run: npx tsx scripts/test-organizer-dashboard.ts
 */
import { writeFileSync } from 'node:fs';
import {
  canOpenOrganizerDashboard,
  countEventsByBucket,
  findLeakedPrivateKeys,
  formatOrganizerEventStatus,
  mapOrganizerDashboardSnapshot,
  mergeVenueGalleryUrls,
  MAX_VENUE_GALLERY,
  organizerEventAnalyticsHref,
  organizerManageEventHref,
  organizerPublicProfileHref,
  organizerStatusTone,
  snapshotFromEventBuckets,
} from '../lib/organizer-dashboard';
import { clampCheckoutQuantity } from '../lib/ticket-quantity';
import {
  assertPublicShareMessage,
  buildVenueShareMessage,
} from '../lib/visitor-share-messages';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

// Auth
check('auth_blocked', canOpenOrganizerDashboard(null) === false);
check('auth_blank', canOpenOrganizerDashboard('   ') === false);
check('auth_ok', canOpenOrganizerDashboard('user-1') === true);

// Isolation — snapshot ne doit pas porter de clés privées
const snap = mapOrganizerDashboardSnapshot({
  events_total: 3,
  events_draft: 1,
  events_published: 1,
  events_live: 1,
  events_ended: 0,
  events_upcoming: 1,
  tickets_sold: 12,
  tickets_remaining: 8,
  offers_active: 2,
  venue_event_id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  venue_title: 'Musée',
  venue_status: 'published',
  venue_visibility: 'public',
  venue_cover_url: 'https://cdn.example/c.jpg',
  venue_city: 'Dakar',
  venue_establishment_type: 'musee',
  venue_is_published: true,
});
check('snap_map', snap.eventsTotal === 3 && snap.ticketsSold === 12);
check('snap_clean', findLeakedPrivateKeys(snap as unknown as Record<string, unknown>).length === 0);
check(
  'snap_detects_foreign',
  findLeakedPrivateKeys({ organizer_id: 'b', tickets_sold: 1 }).includes('organizer_id'),
);

// Dashboard empty / one / many
const empty = countEventsByBucket([]);
check('empty_total', empty.total === 0 && empty.draft === 0);

const oneDraft = countEventsByBucket([{ status: 'draft', startsAt: null }]);
check('one_draft', oneDraft.draft === 1 && oneDraft.active === 0);

const many = countEventsByBucket([
  { status: 'draft', startsAt: null },
  { status: 'published', startsAt: '2099-01-01T18:00:00.000Z' },
  { status: 'live', startsAt: '2020-01-01T18:00:00.000Z' },
  { status: 'ended', startsAt: '2020-01-01T18:00:00.000Z' },
  { status: 'archived', startsAt: null },
]);
check('many_total', many.total === 5);
check('many_published', many.published === 1 && many.live === 1);
check('many_ended', many.ended === 2);
check('many_upcoming', many.upcoming === 1);
check('many_active', many.active === 2);

check('label_draft', formatOrganizerEventStatus('draft') === 'Brouillon');
check('label_live', formatOrganizerEventStatus('live') === 'En ligne');
check('label_ended', formatOrganizerEventStatus('ended') === 'Terminé');
check('label_published', formatOrganizerEventStatus('published') === 'Publié');
check('tone_draft', organizerStatusTone('draft') === 'warning');
check('tone_live', organizerStatusTone('live') === 'pro');

const missing = snapshotFromEventBuckets(empty);
check('missing_zeros', missing.ticketsSold === 0 && missing.venueEventId === null);

// Stats
check('zero_sales', snap.ticketsSold !== undefined);
const zeroSales = mapOrganizerDashboardSnapshot({ tickets_sold: 0, tickets_remaining: 10 });
check('zero_sold', zeroSales.ticketsSold === 0 && zeroSales.ticketsRemaining === 10);

// Profil public
check(
  'public_href',
  organizerPublicProfileHref('ev-1') === '/(tabs)/explorer/etablissement/ev-1',
);
check(
  'manage_venue',
  organizerManageEventHref({ id: 'v1', isProfessionalVenue: true }) ===
    '/(tabs)/compte/professionnel/etablissement',
);
check(
  'manage_event',
  organizerManageEventHref({ id: 'e1', isProfessionalVenue: false }) === '/(tabs)/evenements/e1',
);
check(
  'analytics_href',
  organizerEventAnalyticsHref('e1') ===
    '/(tabs)/compte/professionnel/etablissement/analytics/e1',
);

const publicMsg = buildVenueShareMessage({ eventId: 'ev-1', title: 'Musée' });
check('public_no_secret', assertPublicShareMessage(publicMsg, ['SECRET-QR']));
check('public_path', publicMsg.includes('/explorer/etablissement/ev-1'));

// Galerie
check('gallery_cap', mergeVenueGalleryUrls(['a', 'b'], ['c', 'd', 'e', 'f', 'g', 'h', 'i']).length === MAX_VENUE_GALLERY);
check('gallery_dedupe', mergeVenueGalleryUrls(['https://a'], ['https://a']).length === 1);

// Régression checkout qty (non touché)
check('qty1', clampCheckoutQuantity(1, 10) === 1);
check('qty_multi', clampCheckoutQuantity(4, 10) === 4);

const failed = cases.filter(([, ok]) => !ok);
writeFileSync(
  'scripts/_phase9_organizer_dashboard_tests.json',
  JSON.stringify({ cases, failed }, null, 2),
);
if (failed.length) {
  console.error('FAIL', failed);
  process.exit(1);
}
console.log('PASS', cases.length);
