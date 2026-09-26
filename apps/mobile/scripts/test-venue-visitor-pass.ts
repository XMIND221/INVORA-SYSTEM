/**
 * Accès visiteur établissement — catalogue 16 types / 15 thèmes.
 * Run from repo root:
 *   node --experimental-strip-types apps/mobile/scripts/test-venue-visitor-pass.ts
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ESTABLISHMENT_TYPES } from '../types/professional-application.ts';
import { LAYOUT_BY_TYPE } from '../lib/venue-visitor-pass/layouts.ts';
import { VENUE_VISITOR_ACCESS_NAMES } from '../lib/venue-visitor-pass/access-names.ts';
import { ZIP_PASS_DEMO, ZIP_PASS_STYLE } from '../lib/venue-visitor-pass/zip-demo.ts';
import {
  INVORA_PASS_CATEGORIES,
  INVORA_PASS_PAGE,
  invoraPassTheme,
  venueVisitorThemeFromPass,
} from '../lib/venue-visitor-pass/invora-pass-theme.ts';
import {
  safePassImageUri,
  venueVisitorControlKey,
  venueVisitorLiveFromPublishedOffer,
  venueVisitorPriceLabel,
} from '../lib/venue-visitor-pass/live.ts';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

const mobileRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
function src(rel: string): string {
  return readFileSync(join(mobileRoot, rel), 'utf8');
}

const themesSrc = src('lib/venue-visitor-pass/themes.ts');
const themesBlock = themesSrc.slice(
  themesSrc.indexOf('VENUE_VISITOR_THEMES'),
  themesSrc.indexOf('DEFAULT_THEME_BY_TYPE'),
);
const defaultThemeBlock = themesSrc.slice(
  themesSrc.indexOf('DEFAULT_THEME_BY_TYPE'),
  themesSrc.indexOf('venueVisitorThemeById'),
);

check('sixteen_types', ESTABLISHMENT_TYPES.length === 16);
check('has_theatre', ESTABLISHMENT_TYPES.includes('salle_theatre'));
check('has_hotel', ESTABLISHMENT_TYPES.includes('hotel'));
check('has_foire', ESTABLISHMENT_TYPES.includes('foire'));
check('fifteen_themes', (themesBlock.match(/id: '/g) ?? []).length === 15);
check(
  'themes_color_only',
  (themesBlock.match(/gold: '#D4AF37'/g) ?? []).length === 15 &&
    (themesBlock.match(/bg: '#/g) ?? []).length === 15,
);

for (const type of ESTABLISHMENT_TYPES) {
  check(`layout_${type}`, Boolean(LAYOUT_BY_TYPE[type]));
  check(`theme_default_${type}`, defaultThemeBlock.includes(`${type}:`));
  const names = VENUE_VISITOR_ACCESS_NAMES[type] ?? [];
  check(`access_names_${type}`, names.length >= 4);
  const blob = names.map((n) => n.label.toLowerCase()).join(' ');
  check(
    `no_staff_${type}`,
    !/\bstaff\b|\bscanner\b|\binvité\b|\binvite\b|\bbénévole\b/.test(blob),
  );
}

const live = venueVisitorLiveFromPublishedOffer({
  establishmentType: 'musee',
  venueName: 'Musée test',
  offerName: 'Clef des réserves',
  priceLabel: '100 F',
  holderName: 'Awa Diop',
  dateAt: '2026-03-14T10:30:00',
  peopleLabel: '2 adultes',
  location: 'Dakar',
  coverUri: 'javascript:alert(1)',
});
check('preview_qr', live.qrValue === 'INVORA:PREVIEW:OFFER');
check('preview_serial', live.serial === 'APERÇU');
check('preview_offer_name', live.offerName === 'Clef des réserves');
check('preview_venue_name', live.venueName === 'Musée test');
check('preview_price', live.priceLabel === '100 F');
check('preview_holder', live.holderName === 'Awa Diop');
check('preview_people', live.peopleLabel === '2 adultes');
check('preview_place', live.extras?.[0]?.value === 'Dakar');
check('unsafe_cover_dropped', live.coverUri == null);
check('safe_https', safePassImageUri('https://cdn.invora.test/cover.jpg') === 'https://cdn.invora.test/cover.jpg');
check('reject_js_uri', safePassImageUri('javascript:alert(1)') == null);

const bound = venueVisitorLiveFromPublishedOffer({
  establishmentType: 'hotel',
  venueName: 'Musée test',
  offerName: 'Clef des réserves',
  priceLabel: '100 F',
  coverUri: 'https://cdn.invora.test/a.jpg',
});
check('https_cover_kept', bound.coverUri === 'https://cdn.invora.test/a.jpg');

const key = venueVisitorControlKey();
check('control_key_format', /^[0-9A-F]{4}-[0-9A-F]{4}$/.test(key));
const fromWalletSrc = src('lib/venue-visitor-pass/from-wallet.ts');
check(
  'from_wallet_buyer',
  fromWalletSrc.includes("passKind === 'ticket'") &&
    fromWalletSrc.includes('isProfessionalVenue') &&
    fromWalletSrc.includes('invora://pass/') &&
    !fromWalletSrc.includes('INVORA:PREVIEW:OFFER'),
);
check('from_wallet_partition', fromWalletSrc.includes('partitionBuyerAccesses') && fromWalletSrc.includes('visitor') && fromWalletSrc.includes('invitations'));

const passSrc = src('components/venue-visitor-pass/VenueVisitorPass.tsx');
check('lockup_image', passSrc.includes('logoLockupCard'));
check('qr_slot', passSrc.includes('function QrSlot') && passSrc.includes('InvoraSealQr'));
check('tagline_ok', passSrc.includes('INVORA_TAGLINE'));
check('no_typed_word', !passSrc.includes('>INVORA<'));
check('flip_on_touch', passSrc.includes('function FalconSeal') && passSrc.includes('onPress={onFlip}') && passSrc.includes('rotateY'));
check('qr_on_back_only', passSrc.includes('size={s(212)}') && !passSrc.includes('size={s(88)}'));
check(
  'reveal_qr_recto',
  passSrc.includes('FalconSeal') &&
    passSrc.includes('Révéler le QR') &&
    passSrc.includes('symboleCard') &&
    !passSrc.includes('RÉVÉLER LE QR'),
);
check('no_typed_logo', !passSrc.includes('>LOGO<'));
check(
  'buyer_wallet_surfaces',
  src('components/wallet/SmartWalletCard.tsx').includes('BuyerPassView') &&
    src('components/visitor/VisitorTicketsRail.tsx').includes('SmartWalletCard') &&
    src('components/visitor/VisitorAccueilWorkspace.tsx').includes('VisitorTicketsRail') &&
    !src('components/visitor/VisitorExplorerWorkspace.tsx').includes('ExplorerBuyerAccessRail') &&
    src('screens/invora/tabs.tsx').includes("Accès visiteur") &&
    src('screens/invora/tabs.tsx').includes('partitionBuyerAccesses') &&
    src('app/billets/achat/success.tsx').includes('BuyerPassView'),
);
check(
  'pack_v3_live',
  passSrc.includes('invoraPassTheme') &&
    passSrc.includes('PassMotif') &&
    passSrc.includes('QrSlot') &&
    !passSrc.includes('live.coverUri'),
);
check('verso_panel', passSrc.includes('PANNEAU DE VÉRIFICATION') && passSrc.includes('CLÉ DE CONTRÔLE'));
check(
  'oklch_split',
  venueVisitorThemeFromPass('musee').paper === false &&
    venueVisitorThemeFromPass('galerie').paper === false &&
    invoraPassTheme('parc_animalier').hue === 95 &&
    invoraPassTheme('parc_animalier').motifIndex === 4 &&
    invoraPassTheme('galerie').muted === true &&
    invoraPassTheme('hotel').accent === venueVisitorThemeFromPass('hotel').accent &&
    invoraPassTheme('musee').hole === INVORA_PASS_PAGE &&
    invoraPassTheme('musee', 'Enfant').accent !== invoraPassTheme('musee').accent,
);
check('price_libre', venueVisitorPriceLabel('Gratuit') === 'ENTRÉE LIBRE');
check(
  'zip_source',
  existsSync(join(mobileRoot, '../../_import/logo-et-structure-invora-v5/handoff/InvoraPass.jsx')) &&
    existsSync(join(mobileRoot, '../../_import/logo-et-structure-invora-v5/handoff/invora-pass-themes.json')),
);
const packJson = JSON.parse(
  src('../../_import/logo-et-structure-invora-v5/handoff/invora-pass-themes.json'),
) as {
  version: string;
  categories: { key: string; hue: number; muted: boolean; themeName: string; motifIndex: number }[];
};
check('pack_sixteen', packJson.categories.length === 16 && packJson.version === '3.2');
check(
  'pack_hues',
  packJson.categories.every((cat) => {
    const type =
      cat.key === 'ESPACE_LOISIR'
        ? 'salle_espace_loisirs'
        : (cat.key.toLowerCase() as (typeof ESTABLISHMENT_TYPES)[number]);
    const local = INVORA_PASS_CATEGORIES[type];
    return local?.hue === cat.hue && local.muted === cat.muted && local.themeName === cat.themeName && local.motifIndex === cat.motifIndex;
  }),
);
check(
  'checkout_shows_buyer_pass',
  src('components/visitor/TicketCheckoutWorkspace.tsx').includes('VenueVisitorPass') &&
    src('components/visitor/TicketCheckoutWorkspace.tsx').includes('venueVisitorLiveFromPublishedOffer'),
);
check(
  'offer_preview_venue',
  src('components/professional/OfferCreateForm.tsx').includes('VenueVisitorPass') &&
    !src('components/professional/OfferCreateForm.tsx').includes('VenueVisitorPassCatalog'),
);
check(
  'recap_shows_pass',
  src('components/professional/OfferCreateForm.tsx').includes('step === recapStep') &&
    src('components/professional/OfferCreateForm.tsx').includes('<VenueVisitorPass'),
);
check(
  'zip_catalog_component',
  src('components/venue-visitor-pass/VenueVisitorPassCatalog.tsx').includes('VenueVisitorPass') &&
    src('components/venue-visitor-pass/VenueVisitorPassCatalog.tsx').includes('establishmentType: type') &&
    src('components/venue-visitor-pass/VenueVisitorPassCatalog.tsx').includes('typesStartingWith') &&
    src('components/venue-visitor-pass/VenueVisitorPassCatalog.tsx').includes('Votre type') &&
    !src('components/venue-visitor-pass/VenueVisitorPassCatalog.tsx').includes('ZipOfficialPass'),
);
check(
  'form_waits_type',
  src('components/professional/OfferCreateForm.tsx').includes('isVenue && establishmentType == null') &&
    src('components/professional/OfferCreateForm.tsx').includes("app?.establishmentType ?? 'autre'"),
);
check(
  'form_binds_live',
  src('components/professional/OfferCreateForm.tsx').includes('holderName:') &&
    src('components/professional/OfferCreateForm.tsx').includes('dateAt:') &&
    src('components/professional/OfferCreateForm.tsx').includes('peopleLabel:'),
);
check(
  'zip_demo_sixteen',
  Object.keys(ZIP_PASS_DEMO).length === 16 &&
    ZIP_PASS_DEMO.musee.venue.includes('CIVILISATIONS') &&
    ZIP_PASS_DEMO.hotel.extra === '412' &&
    ZIP_PASS_DEMO.exposition.venue.includes('BRÛLÉES') &&
    ZIP_PASS_STYLE.salle_theatre === 'Grenat',
);
check(
  'zip_faces_distinct',
  ESTABLISHMENT_TYPES.every((type) =>
    src('lib/venue-visitor-pass/zip-official-assets.ts').includes(`${type}-front.png`),
  ) &&
    src('lib/venue-visitor-pass/zip-official-assets.ts').includes('01-musee-front.png') &&
    src('lib/venue-visitor-pass/zip-official-assets.ts').includes('13-hotel-front.png') &&
    src('lib/venue-visitor-pass/zip-official-assets.ts').includes('11-salle_theatre-front.png'),
);
check(
  'zip_png_assets',
  ESTABLISHMENT_TYPES.every((type, i) => {
    const id = String(i + 1).padStart(2, '0');
    const dir = join(mobileRoot, 'assets/venue-visitor-pass/zip');
    return (
      existsSync(join(dir, `${id}-${type}-front.png`)) &&
      existsSync(join(dir, `${id}-${type}-back.png`))
    );
  }),
);
check(
  'zip_official_flip',
  src('components/venue-visitor-pass/ZipOfficialPass.tsx').includes('onPress={toggle}') &&
    src('components/venue-visitor-pass/ZipOfficialPass.tsx').includes('rotateY'),
);
check(
  'zip_shared_border',
  src('scripts/capture-zip-digital-pass.mjs').includes("border: 'parc_animalier'") &&
    src('scripts/capture-zip-digital-pass.mjs').includes("shell: 'parc_animalier'") &&
    src('scripts/capture-zip-digital-pass.mjs').includes('bandiaClipPathD'),
);
check(
  'zip_bandia_skins',
  src('lib/venue-visitor-pass/zip-bandia-skins.ts').includes('INVORA_PASS_COVER_PATTERN') &&
    ESTABLISHMENT_TYPES.every((type) => {
      const t = invoraPassTheme(type);
      return Boolean(t.ground[0] && t.hole === '#161826' && t.ground[0] !== t.hole && t.ground[2] !== t.hole);
    }),
);
check(
  'zip_bandia_notch',
  src('scripts/capture-zip-digital-pass.mjs').includes('const NOTCH_CY = COVER_H + TEAR_H / 2') &&
    src('scripts/capture-zip-digital-pass.mjs').includes('clipPath id="bandiaClip"') &&
    src('scripts/capture-zip-digital-pass.mjs').includes('bandiaClipPathD') &&
    src('scripts/capture-zip-digital-pass.mjs').includes('const COVER_H = 250') &&
    src('scripts/capture-zip-digital-pass.mjs').includes('function notches') &&
    src('scripts/capture-zip-digital-pass.mjs').includes('clip-path:path(') &&
    src('scripts/capture-zip-digital-pass.mjs').includes('notch: true'),
);
check(
  'offer_back_stays',
  src('components/professional/OfferCreateForm.tsx').includes('handleBack') &&
    src('app/(tabs)/evenements/[id]/billets/create.tsx').includes('onBackPress') &&
    src('app/(tabs)/compte/professionnel/etablissement/offres/lot.tsx').includes('back'),
);
check(
  'migration_enum',
  src('../../supabase/migrations/20260830000001_establishment_types_visitor_pass.sql').includes(
    'salle_theatre',
  ),
);
check(
  'official_no_typed_tagline',
  !src('components/access-identity/OfficialAccessPass.tsx').includes('Invora the new era of access') &&
    src('components/access-identity/OfficialAccessPass.tsx').includes('INVORA_TAGLINE') &&
    src('components/access-identity/OfficialAccessPass.tsx').includes('logoLockupCard'),
);

const failed = cases.filter(([, ok]) => !ok);
console.log(failed.length === 0 ? `PASS ${cases.length}` : `FAIL ${failed.map(([n]) => n).join(', ')}`);
if (failed.length > 0) process.exit(1);
