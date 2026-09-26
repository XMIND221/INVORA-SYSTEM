/**
 * Tests Phase 8 — profil public établissement (helpers).
 * Run: npx tsx scripts/test-venue-public-profile.ts
 */
import { writeFileSync } from 'node:fs';
import { mapPublishedVenueRow } from '../lib/explorer-venue-map';
import { distanceLabelBetween } from '../lib/geo-distance';
import { cartoDarkTileUrl, clampTileY, latLngToTile, wrapTileX } from '../lib/web-mercator';
import { formatExplorerMinPrice } from '../lib/explorer-advanced-filters';
import {
  assertPublicShareMessage,
  buildComeWithMeMessage,
  buildVenueShareMessage,
  buildVisitorDiscoveryUrl,
} from '../lib/visitor-share-messages';
import {
  buildVenueActivityLines,
  buildVenuePublicEvents,
  combineVenueAbout,
  filterPublicMediaUrls,
  findLeakedPrivateKeys,
  formatOfferSaleWindow,
  formatVenueEventWhen,
  isPublicHttpUrl,
  isUnpublishedVenueResult,
  resolvePublicVenueMedia,
  sanitizePublicWebsite,
  sanitizeSocialLinks,
  truncateAbout,
  venueHasPracticalInfo,
} from '../lib/venue-public-profile';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

const completeRow = {
  id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  slug: 'musee-teranga',
  title: 'Musée Teranga',
  description: 'Un musée au cœur de Dakar.',
  cover_url: 'https://cdn.example/cover.jpg',
  location_address: 'Place Soweto',
  city: 'Dakar',
  establishment_type: 'musee',
  starts_at: '2026-09-01T18:00:00.000Z',
  ends_at: '2026-09-01T22:00:00.000Z',
  location_lat: 14.6937,
  location_lng: -17.4441,
  min_price_cents: 5000,
  has_available_offer: true,
  opening_hours: 'Mar–Dim 10h–18h',
  contact_phone: '+221 77 000 00 00',
  contact_email: 'hello@teranga.sn',
  website: 'https://teranga.sn',
  social_links: { instagram: 'https://instagram.com/teranga' },
  gallery_urls: ['https://cdn.example/cover.jpg', 'https://cdn.example/salle.jpg'],
  about: 'Histoire du lieu et de ses collections.',
  history: null,
  accessibility: 'Rampe d’accès',
  parking: 'Parking visiteur',
};

const complete = mapPublishedVenueRow(completeRow);

// 1. établissement complet
check('1_title', complete.title === 'Musée Teranga');
check('1_city', complete.city === 'Dakar');
check('1_hours', complete.openingHours === 'Mar–Dim 10h–18h');
check('1_gallery_len', (complete.galleryUrls ?? []).length === 2);
check('1_price', complete.minPriceCents === 5000);
check('1_avail', complete.hasAvailableOffer === true);
check('1_media', resolvePublicVenueMedia({
  coverUrl: complete.coverUrl,
  galleryUrls: complete.galleryUrls,
}).gallery.length === 2);

// 2. sans galerie — jamais d’image fictive
const noGallery = mapPublishedVenueRow({
  ...completeRow,
  cover_url: null,
  gallery_urls: [],
});
const mediaEmpty = resolvePublicVenueMedia({
  coverUrl: noGallery.coverUrl,
  galleryUrls: noGallery.galleryUrls,
});
check('2_no_cover', mediaEmpty.cover === null);
check('2_no_gallery', mediaEmpty.gallery.length === 0);
check('2_no_unsplash', !mediaEmpty.gallery.some((u) => u.includes('unsplash')));
check('2_file_rejected', filterPublicMediaUrls(['file:///secret.jpg', 'https://ok.test/a.jpg']).length === 1);

// 3. sans description
const noDesc = mapPublishedVenueRow({
  ...completeRow,
  description: null,
  about: null,
  history: null,
});
check('3_about_null', combineVenueAbout({
  description: noDesc.description,
  about: noDesc.about,
  history: noDesc.history,
}) === null);
check('3_truncate_empty', truncateAbout(null).preview === '');

// 4. sans coordonnées
const noCoords = mapPublishedVenueRow({
  ...completeRow,
  location_lat: null,
  location_lng: null,
});
check('4_lat_null', noCoords.locationLat == null);
check('4_lng_null', noCoords.locationLng == null);
check(
  '4_no_fake_distance',
  distanceLabelBetween({ lat: 14.7, lng: -17.4 }, {
    lat: noCoords.locationLat ?? Number.NaN,
    lng: noCoords.locationLng ?? Number.NaN,
  }) === null,
);

// 5. GPS refusé
check(
  '5_gps_denied',
  distanceLabelBetween(null, { lat: 14.6937, lng: -17.4441 }) === null,
);

// 6. sans événements
check(
  '6_no_events',
  buildVenuePublicEvents({ id: complete.id, title: complete.title, startsAt: null }).length === 0,
);

// 7. plusieurs événements (modèle 1 lieu = 0..n cartes ; ici 2 synthétiques)
const twoEvents = [
  ...buildVenuePublicEvents({
    id: 'e1',
    title: 'Nuit des musées',
    startsAt: '2026-09-01T18:00:00.000Z',
    city: 'Dakar',
    minPriceCents: 0,
    hasAvailableOffer: true,
  }),
  ...buildVenuePublicEvents({
    id: 'e2',
    title: 'Visite guidée',
    startsAt: '2026-09-08T10:00:00.000Z',
    city: 'Dakar',
    minPriceCents: 2000,
    hasAvailableOffer: true,
  }),
];
check('7_two_events', twoEvents.length === 2);
check('7_when', !!formatVenueEventWhen(twoEvents[0]!.startsAt)?.time);

// 8. plusieurs offres
const activities = buildVenueActivityLines({
  offerCount: 3,
  hasAvailableOffer: true,
  hasEvent: true,
  minPriceLabel: formatExplorerMinPrice(5000),
});
check('8_offer_count', activities.some((l) => l.includes('3 offres')));
check('8_price_server', activities.some((l) => l.includes('5')));
check('8_sale_window', !!formatOfferSaleWindow('2026-08-01T00:00:00.000Z', '2026-09-01T00:00:00.000Z'));

// 9. favoris — même clé eventId (pas de 2e système)
check('9_favorite_key', complete.id === completeRow.id);

// 10. partage
const share = buildVenueShareMessage({
  eventId: complete.id,
  title: complete.title,
  address: complete.locationAddress,
  city: complete.city,
});
check('10_share_title', share.includes('Musée Teranga'));
check('10_share_path', share.includes(`/explorer/etablissement/${complete.id}`));
check('10_share_no_qr', !/qr|accessCode|secureLink|token/i.test(share));

// 11. Viens avec moi
const come = buildComeWithMeMessage({
  eventId: complete.id,
  title: complete.title,
  location: 'Dakar',
  startsAt: complete.startsAt,
});
check('11_come', come.includes('Viens avec moi'));
check('11_come_param', come.includes('come=1'));
check('11_come_no_secret', assertPublicShareMessage(come, ['SECRET-QR-99']));

// 12. navigation Explorer
check(
  '12_nav_path',
  buildVisitorDiscoveryUrl(complete.id).includes(`/explorer/etablissement/${complete.id}`),
);

// 13. deep link public
const deep = buildVisitorDiscoveryUrl(complete.id);
check('13_https_or_invora', deep.startsWith('http') || deep.startsWith('invora:'));
check('13_no_ticket', !deep.includes('/ticket/') && !deep.includes('/invite/'));

// 14. non publié / introuvable
check('14_missing', isUnpublishedVenueResult(null, null) === 'missing');
check('14_error', isUnpublishedVenueResult(null, new Error('network')) === 'error');
check('14_ok', isUnpublishedVenueResult(complete, null) === 'ok');
check(
  '14_empty_rpc',
  mapPublishedVenueRow({
    id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    title: 'X',
  }).galleryUrls?.length === 0,
);

// 15. pas de fuite privée
check('15_mapped_clean', findLeakedPrivateKeys(complete as unknown as Record<string, unknown>).length === 0);
check(
  '15_detects_leak',
  findLeakedPrivateKeys({ organizer_id: 'x', title: 'ok' }).includes('organizer_id'),
);
check(
  '15_no_payout_in_row',
  findLeakedPrivateKeys(completeRow as unknown as Record<string, unknown>).length === 0,
);

// 16. compat web — pas de file:// / javascript:
check('16_http_ok', isPublicHttpUrl('https://cdn.example/a.jpg'));
check('16_file_no', !isPublicHttpUrl('file:///tmp/a.jpg'));
check('16_js_no', !isPublicHttpUrl('javascript:alert(1)'));
check('16_website', sanitizePublicWebsite('teranga.sn') === 'https://teranga.sn');
check(
  '16_social_http_only',
  sanitizeSocialLinks({
    ig: 'https://instagram.com/x',
    bad: 'javascript:alert(1)',
  }).length === 1,
);

// Infos pratiques / about truncate
check(
  'practical_yes',
  venueHasPracticalInfo({ openingHours: '10h' }),
);
check(
  'practical_no',
  !venueHasPracticalInfo({}),
);
const long = truncateAbout('A'.repeat(300));
check('about_trunc', long.truncated && long.preview.endsWith('…'));

// Liste RPC sans champs Phase 8 — mapping null-safe
const listRow = mapPublishedVenueRow({
  id: 'cccccccc-cccc-cccc-cccc-cccccccccccc',
  slug: 'x',
  title: 'Liste',
  description: null,
  cover_url: null,
  location_address: null,
  city: 'Dakar',
  establishment_type: 'musee',
  starts_at: null,
  location_lat: 14.7,
  location_lng: -17.4,
  min_price_cents: 0,
  has_available_offer: true,
  distance_km: 1.2,
});
check('list_compat_hours', listRow.openingHours == null);
check('list_compat_gallery', (listRow.galleryUrls ?? []).length === 0);
check('list_compat_distance', listRow.distanceKm === 1.2);

const dakar = latLngToTile(14.6937, -17.4441, 15);
check('mercator_finite', Number.isFinite(dakar.x) && Number.isFinite(dakar.y) && dakar.n === 32768);
check('mercator_wrap', wrapTileX(-1, 8) === 7);
check('mercator_clamp', clampTileY(-3, 8) === 0 && clampTileY(99, 8) === 7);
check(
  'carto_tile',
  cartoDarkTileUrl(15, 1, 2).includes('dark_all') &&
    !cartoDarkTileUrl(15, 1, 2).includes('staticmap.openstreetmap.de'),
);

const failed = cases.filter(([, ok]) => !ok);
writeFileSync(
  'scripts/_phase8_venue_profile_tests.json',
  JSON.stringify({ cases, failed }, null, 2),
);
if (failed.length) {
  console.error('FAIL', failed);
  process.exit(1);
}
console.log('PASS', cases.length);
