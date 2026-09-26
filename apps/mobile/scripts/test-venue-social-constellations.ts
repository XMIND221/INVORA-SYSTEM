/**
 * Cartes sociales établissement — recettes, légendes, pages.
 * Run from repo root: npx tsx apps/mobile/scripts/test-venue-social-constellations.ts
 */
import {
  VENUE_SOCIAL_NETWORKS,
  VENUE_SOCIAL_STUDIO_LABEL,
  VENUE_SOCIAL_STUDIO_NETWORK_IDS,
  buildVenueSocialLive,
  defaultVenueSocialCopy,
  isVenueSocialCaptionSafe,
  publicUrlLabel,
  venueGalleryFromProfile,
  formatVenueSocialAccessOffers,
  venueSocialCaption,
  venueSocialLayout,
  venueSocialNetworkById,
  venueSocialPages,
  venueSocialPhotoUris,
  venueSocialStageSize,
  venueSocialStudioLabel,
  venueSocialStudioNetworks,
  uniqueVenueSocialExportPages,
  VENUE_SOCIAL_FIELD_COLOR,
} from '../lib/venue-social-constellations';
import {
  venueSocialCopyAt,
  venueSocialCopyVariants,
  venueSocialLookAt,
  venueSocialVariantCount,
} from '../lib/venue-social-copy-variants';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

check('studio_four', VENUE_SOCIAL_STUDIO_NETWORK_IDS.join(',') === 'instagram-post,facebook-og,tiktok-sequence,linkedin-og');
check('studio_ig_label', VENUE_SOCIAL_STUDIO_LABEL['instagram-post'] === 'Instagram');
check('studio_list', venueSocialStudioNetworks().length === 4);
check('studio_li_label', venueSocialStudioLabel('linkedin-og') === 'LinkedIn');
check('ten_networks', VENUE_SOCIAL_NETWORKS.length === 10);
check(
  'ids',
  VENUE_SOCIAL_NETWORKS.map((n) => n.id).join(',') ===
    'instagram-post,instagram-story,facebook-og,whatsapp-status,tiktok-sequence,snapchat-story,threads-post,x-landscape,linkedin-og,discord-embed',
);

const live = buildVenueSocialLive({
  eventId: 'ev-1',
  title: 'Maison des Étoiles',
  city: 'Dakar',
  address: 'Plateau',
  coverUri: 'https://example.com/cover.jpg',
  galleryUris: ['https://example.com/g1.jpg', 'https://example.com/g2.jpg'],
  offerName: 'Rooftop',
  offerPriceFcfa: 5000,
});
check('place', live.place === 'Plateau · Dakar');
check('offer', live.offerLabel?.includes('5') === true);
check('access_offers', live.accessOffers.length === 0);
check(
  'access_list',
  formatVenueSocialAccessOffers([
    { name: 'VIP', priceFcfa: 15000, isActive: true },
    { name: 'Standard', priceFcfa: 5000, isActive: true },
    { name: 'Staff', priceFcfa: 0, isActive: false },
  ]).length === 2,
);
check(
  'offre_multiline',
  defaultVenueSocialCopy({
    ...live,
    accessOffers: [
      { name: 'VIP', priceLabel: '15 000 FCFA' },
      { name: 'Standard', priceLabel: '5 000 FCFA' },
    ],
    offerLabel: null,
  }).offre.includes('\n'),
);
check('url_explorer', live.discoveryUrl.includes('/explorer/etablissement/ev-1'));

const ig = venueSocialNetworkById('instagram-post');
const igPages = venueSocialPages(ig, live);
check('ig_4_5', ig.width === 1080 && ig.height === 1350);
check('ig_carousel', ig.kind === 'carousel' && igPages.length === 2);
check('ig_last_offer', igPages[igPages.length - 1]?.role === 'offer');
check('ig_chroma', ig.chroma[0].startsWith('#'));
check('ig_ritual', ig.ritual.includes('montage'));

const tt = venueSocialNetworkById('tiktok-sequence');
const ttPages = venueSocialPages(tt, live);
check('tiktok_two', tt.kind === 'sequence' && ttPages.length === 2);
check('tiktok_roles', ttPages.map((p) => p.role).join(',') === 'hero,offer');

const snap = venueSocialNetworkById('snapchat-story');
const snapPages = venueSocialPages(snap, live);
check('snap_slides', snapPages.length === 2);
check('story_9_16', snap.width / snap.height === 1080 / 1920);

const story = venueSocialNetworkById('instagram-story');
check('story_slides', venueSocialPages(story, live).length === 2);
check('story_safe', story.safeTop > 0 && story.safeBottom > 0);

const copy = defaultVenueSocialCopy(live);
check('invite_line', copy.invitation.includes('invite à participer'));
check('invite_cta', copy.cta === publicUrlLabel(live.discoveryUrl));

const caption = venueSocialCaption(live, copy);
check('caption_invite', caption.includes('vous invite à participer'));
check('caption_cta', caption.includes('/explorer/etablissement/'));
check(
  'caption_lieu',
  venueSocialCaption(
    { ...live, discoveryCode: 'LIEU-TEST01' },
    copy,
  ).includes('🆔 LIEU-TEST01'),
);
check('caption_safe', isVenueSocialCaptionSafe(caption));
check('caption_no_claim', isVenueSocialCaptionSafe('hello') && !isVenueSocialCaptionSafe('claim secret'));
check('variant_count', venueSocialVariantCount(live) >= 5);
check('variant_cta_link', venueSocialCopyAt(live, 0).cta === publicUrlLabel(live.discoveryUrl));
check(
  'variant_cycle',
  venueSocialCopyAt(live, 1).invitation !== venueSocialCopyAt(live, 0).invitation
    || venueSocialCopyVariants(live).length === 1,
);
check(
  'variant_atmosphere_cycle',
  venueSocialLookAt(live, 0).atmosphere.id !== venueSocialLookAt(live, 1).atmosphere.id,
);
check(
  'variant_cover_shift',
  venueSocialLookAt(live, 0).coverShift !== venueSocialLookAt(live, 1).coverShift,
);
check(
  'pages_cover_shift_photo',
  venueSocialPages(ig, live, 0)[0]!.photoUri !== venueSocialPages(ig, live, 1)[0]!.photoUri,
);
check(
  'pages_hero_offer_photos',
  igPages[0]!.photoUri !== igPages[1]!.photoUri,
);
check('caption_no_ticket', !isVenueSocialCaptionSafe('https://x.test/ticket/abc'));
check('caption_no_wallet', !isVenueSocialCaptionSafe('ouvre le wallet'));

const onePhoto = buildVenueSocialLive({
  eventId: 'ev-2',
  title: 'Solo',
  coverUri: 'https://example.com/cover.jpg',
});
check('ig_single_two', venueSocialPages(ig, onePhoto).length === 2);
check('ig_single_roles', venueSocialPages(ig, onePhoto).map((p) => p.role).join(',') === 'hero,offer');

const fb = venueSocialNetworkById('facebook-og');
check('fb_4_5', fb.width === 1080 && fb.height === 1350);
check('fb_one_page', fb.kind === 'single' && venueSocialPages(fb, live).length === 1);
check('fb_frame', fb.frame === 'polaroid');

const threads = venueSocialNetworkById('threads-post');
check('threads_invite', venueSocialCaption(live, defaultVenueSocialCopy(live)).includes('invite'));

const x = venueSocialNetworkById('x-landscape');
check('x_landscape', venueSocialLayout(x) === 'landscape');
check('ig_portrait', venueSocialLayout(ig) === 'portrait');

const li = venueSocialNetworkById('linkedin-og');
check('linkedin_square', li.width === li.height);

check('photos_dedupe', venueSocialPhotoUris(live).length === 3);
check(
  'export_unique_roles',
  uniqueVenueSocialExportPages([
    { index: 0, role: 'hero', photoUri: null },
    { index: 1, role: 'offer', photoUri: null },
    { index: 2, role: 'hero', photoUri: 'x' },
  ]).length === 2,
);
check(
  'field_colors_distinct',
  new Set(Object.values(VENUE_SOCIAL_FIELD_COLOR)).size === Object.keys(VENUE_SOCIAL_FIELD_COLOR).length,
);
check(
  'live_contacts',
  buildVenueSocialLive({
    eventId: 'ev-c',
    title: 'Lieu',
    phone: '77 000 00 00',
    email: 'a@b.sn',
    website: 'lieu.sn',
    venueLogoUri: 'https://cdn.test/logo.png',
  }).contactLine === '77 000 00 00 · a@b.sn · lieu.sn',
);
check(
  'live_contact_fields',
  (() => {
    const live = buildVenueSocialLive({
      eventId: 'ev-c',
      title: 'Lieu',
      phone: '77 000 00 00',
      email: 'a@b.sn',
      website: 'https://lieu.sn',
    });
    return live.contactPhone === '77 000 00 00' && live.contactEmail === 'a@b.sn';
  })(),
);
check('gallery_parse', venueGalleryFromProfile({ galleryUrls: ['a'] }).length === 1);
check('gallery_snake', venueGalleryFromProfile({ gallery_urls: ['a', 'b'] }).length === 2);

const stage = venueSocialStageSize(ig, 320, 500);
check('stage_4_5', Math.abs(stage.width / stage.height - 1080 / 1350) < 0.02);
const stageZero = venueSocialStageSize(ig, 0, 0);
check('stage_zero_safe', stageZero.width > 0 && stageZero.height > 0 && Number.isFinite(stageZero.scale));

const failed = cases.filter(([, ok]) => !ok);
for (const [id, ok] of cases) {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id}`);
}
if (failed.length) {
  console.error(`\n${failed.length} failed`);
  process.exit(1);
}
console.log(`\n${cases.length} passed`);
