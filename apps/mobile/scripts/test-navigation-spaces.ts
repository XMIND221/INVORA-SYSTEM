/**
 * Navigation espaces — onglets, wallet hors barre, sièges scanner.
 * Run from repo root: npx tsx apps/mobile/scripts/test-navigation-spaces.ts
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GUIDED_TOUR_STEPS } from '../lib/signup-tutorial';
import { scannerSeatTariff } from '../lib/invora-credits';
import { formatTeamInviteError } from '../lib/format-team-invite-error';
import { notificationInboxTab, resolveNotificationRoute } from '../lib/notification-types';
import { isUnauthenticatedRouteAllowed } from '../lib/auth-gate';
import { resolveExperienceSwitchHref } from '../lib/preferred-invora-space';
import {
  buildGotoCatalog,
  matchGotoQuery,
  resolveWayfinderCrumbs,
} from '../lib/invora-wayfinder';

const cases: [string, boolean][] = [];
function check(id: string, ok: boolean) {
  cases.push([id, ok]);
}

const mobileRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
function src(rel: string): string {
  return readFileSync(join(mobileRoot, rel), 'utf8');
}
function hasFile(rel: string): boolean {
  return existsSync(join(mobileRoot, rel));
}

const navSrc = src('lib/navigation-engine.ts');
const visitorBlock = navSrc.slice(navSrc.indexOf('VISITOR_TABS'), navSrc.indexOf('navigationForExperience'));
const orgaBlock = navSrc.slice(navSrc.indexOf('ORGANIZER_TABS'), navSrc.indexOf('VISITOR_TABS'));

check('visitor_has_explorer', visitorBlock.includes("id: 'explorer'"));
check('visitor_has_compte', visitorBlock.includes("id: 'compte'"));
check('visitor_no_wallet', !visitorBlock.includes("id: 'wallet'"));
check('visitor_accueil_is_acces', visitorBlock.includes("id: 'accueil'") && visitorBlock.includes("label: 'Accès'"));
check('visitor_no_evenements', !visitorBlock.includes("id: 'evenements'"));
check('orga_has_evenements', orgaBlock.includes("id: 'evenements'"));
check('orga_evenements_icon', orgaBlock.includes("icon: 'mother-cards'"));
check('orga_has_invitations', orgaBlock.includes("id: 'invitations'") && orgaBlock.includes("label: 'Accès'"));
check('orga_acces_icon', orgaBlock.includes("icon: 'acces'") && !orgaBlock.includes("icon: 'mail'"));
check('orga_evenements_not_ticket_icon', !orgaBlock.includes("icon: 'ticket'"));
check('orga_has_compte', orgaBlock.includes("id: 'compte'"));
check('orga_no_wallet', !orgaBlock.includes("id: 'wallet'"));
check('orga_no_explorer', !orgaBlock.includes("id: 'explorer'"));

check(
  'tour_wallet_on_compte',
  GUIDED_TOUR_STEPS.some((s) => s.id === 'wallet' && s.target === 'tab-compte'),
);
check(
  'tour_org_wallet_on_compte',
  GUIDED_TOUR_STEPS.some((s) => s.id === 'org-wallet' && s.target === 'tab-compte'),
);
check('tour_no_tab_wallet', GUIDED_TOUR_STEPS.every((s) => s.target !== 'tab-wallet'));

check('seat_event', scannerSeatTariff(false).fcfa === 1000 && scannerSeatTariff(false).credits === 1);
check('seat_venue', scannerSeatTariff(true).fcfa === 2000 && scannerSeatTariff(true).credits === 1);

const presetsSrc = src('lib/team-presets.ts');
check('presets_falcon_price', presetsSrc.includes('FALCON_SCANNER_SEAT_FCFA'));
check('presets_sec_price', presetsSrc.includes('SECURITY_SCANNER_SEAT_FCFA'));

const tabs = src('app/(tabs)/_layout.tsx');
check('wallet_href_null', /name="wallet"[\s\S]*href:\s*null/.test(tabs) || (tabs.includes('name="wallet"') && tabs.includes('href: null')));
check('no_global_fab', !tabs.includes('GlobalSpaceModeFab'));

const bottomNav = src('components/BottomNav.tsx');
check('orb_chroma', bottomNav.includes('INVORA_BRAND.symbole') && bottomNav.includes('Prochainement') && bottomNav.includes('VENUE_VISITOR_LATER') && !bottomNav.includes('INVORA_CHROMA'));
check(
  'nav_instrument_chrome',
  bottomNav.includes('goldLip')
    && bottomNav.includes('tabMark')
    && src('components/invora/ScreenHeader.tsx').includes('rgba(212,175,55')
    && src('components/invora/ScreenHeader.tsx').includes('navCenter')
    && src('components/invora/CreateStudioShell.tsx').includes('rgba(212,175,55'),
);
check('orb_space_switch', bottomNav.includes('space-switch'));
check(
  'hide_tabs_on_venue',
  src('hooks/useCreateFlowRoute.ts').includes("explorer/etablissement") &&
    bottomNav.includes('useHideAppTabBar'),
);
check(
  'header_back_prefers_parent',
  src('components/invora/ScreenHeader.tsx').includes('router.replace(fallback)') &&
    src('components/invora/ScreenHeader.tsx').includes('canGoBack()') &&
    src('components/invora/ScreenHeader.tsx').indexOf('router.replace(fallback)') <
      src('components/invora/ScreenHeader.tsx').indexOf('canGoBack()'),
);
{
  const accueil = resolveWayfinderCrumbs({ routeKey: 'accueil', experience: 'organisateur' });
  const guests = resolveWayfinderCrumbs({
    routeKey: 'evenements',
    experience: 'organisateur',
    inEventHub: true,
    eventId: 'e1',
    eventTitle: 'Mariage Amina',
    eventSegment: 'mes-acces',
  });
  const catalog = buildGotoCatalog({ experience: 'organisateur', eventId: 'e1', eventTitle: 'Mariage' });
  check(
    'wayfinder_trail_and_goto',
    accueil.some((c) => c.label === 'Accueil') &&
      guests.map((c) => c.label).join('·') === 'Organisateur·Mariage Amina·Invités' &&
      catalog.some((d) => d.id === 'ev-guests') &&
      matchGotoQuery(catalog[0]!, 'hub') &&
      src('components/wayfinder/InvoraGotoSheet.tsx').includes('Où voulez-vous aller') &&
      src('app/_layout.tsx').includes('InvoraWayfinderProvider'),
  );
}
check(
  'experience_forbidden_helper',
  src('lib/preferred-invora-space.ts').includes('isRouteForbiddenForExperience') &&
    src('lib/preferred-invora-space.ts').includes('resolveExperienceSwitchHref'),
);
check(
  'orga_acces_is_claim',
  src('screens/invora/hub-tabs.tsx').includes('OrganizerAccessWorkspace') &&
    src('components/invitations/OrganizerAccessWorkspace.tsx').includes('parseInviteEntry') &&
    src('components/invitations/OrganizerAccessWorkspace.tsx').includes('Récupérer l’invitation'),
);
check(
  'orga_events_query_inviter_only',
  src('services/events.service.ts').includes(".eq('universe', 'inviter')") &&
    src('services/events.service.ts').includes('is_professional_venue'),
);
check(
  'orga_space_hides_visitor_venue',
  src('lib/accueil-home.ts').includes('isOrganizerSpaceEvent') &&
    src('lib/accueil-home.ts').includes('isProfessionalVenue') &&
    src('lib/accueil-home.ts').includes("universe === 'inviter'") &&
    src('hooks/useOrganizerEvents.ts').includes('filterInviterEvents'),
);
check('switch_wallet_to_orga_acces', resolveExperienceSwitchHref('wallet', 'organisateur') === '/(tabs)/invitations');
check('switch_invites_to_visitor_acces', resolveExperienceSwitchHref('invitations', 'visiteur') === '/(tabs)/accueil');
check('switch_explorer_to_orga_home', resolveExperienceSwitchHref('explorer', 'organisateur') === '/(tabs)/accueil');
check('switch_stay_accueil', resolveExperienceSwitchHref('accueil', 'visiteur') === null);
check('switch_no_nav', resolveExperienceSwitchHref('explorer', 'organisateur', { navigate: false }) === null);
check(
  'tab_second_tap_root',
  bottomNav.includes("current?.name === routeName") &&
    bottomNav.includes('const href = `/(tabs)/${routeName}`') &&
    bottomNav.includes('router.replace(href)') &&
    !bottomNav.includes("{ screen: 'index' }"),
);
check(
  'venue_chrome_bar',
  (() => {
    const start = bottomNav.indexOf('if (venueChrome)');
    const end = bottomNav.indexOf('if (eventHubChrome');
    const block = start >= 0 && end > start ? bottomNav.slice(start, end) : '';
    return (
      bottomNav.includes("label: 'Accueil'") &&
      bottomNav.includes("label: 'Vitrine'") &&
      bottomNav.includes('useVenueChromeRoute') &&
      block.includes('VENUE_CHROME_TABS') &&
      block.includes('LeaveVenueSpacesButton') &&
      !block.includes('SpaceModeOrb')
    );
  })(),
);
check(
  'event_hub_chrome_bar',
  (() => {
    const chrome = src('lib/event-hub-chrome.ts');
    return (
      chrome.includes("id: 'social'") &&
      chrome.includes("label: 'Social'") &&
      chrome.includes("cartes-sociales") &&
      chrome.includes('EVENT_HUB_CHROME_TABS') &&
      chrome.includes('isEventHubChromeSegments') &&
      bottomNav.includes('useEventHubChromeRoute') &&
      bottomNav.includes('EVENT_HUB_CHROME_TABS') &&
      bottomNav.includes('openEventHubTab')
    );
  })(),
);
check(
  'hub_tiles_aligned',
  src('components/event-hub/InviterHubWorkspace.tsx').includes('flexGrow: 0') &&
    src('components/event-hub/VendreHubWorkspace.tsx').includes('flexGrow: 0'),
);

const compte = src('components/compte/CompteWorkspace.tsx');
check('profil_mes_cartes', compte.includes("title=\"Mes accès\"") && compte.includes("'/(tabs)/wallet'"));
check('profil_wallet_route', compte.includes("'/(tabs)/wallet'"));
check(
  'profil_etablissement_block',
  compte.includes('venueBlock') &&
    compte.includes('Établissement') &&
    !compte.includes('meta="Espace organisateur"'),
);
check(
  'profil_parrainage_block',
  compte.includes('referralBlock') &&
    compte.includes("open('/(tabs)/compte/parrainage')") &&
    !compte.includes('title="Parrainage Gagnant"'),
);
check(
  'profil_agenda_block',
  compte.includes("open('/(tabs)/compte/agenda')") &&
    compte.includes('Mon agenda') &&
    !compte.includes('title="Agenda"'),
);
check(
  'admin_bridge',
  compte.includes('title="Administration"') && compte.includes("open('/(tabs)/compte/super-admin')"),
);
check('visitor_no_credits_strip', compte.includes('{isVisitor ? null : (') && compte.includes('compte/credits'));

const protect = src('hooks/useTabRouteProtection.ts');
check('visitor_blocks_orga', protect.includes("routeKey.startsWith('evenements')") && protect.includes('visitor_space'));
check(
  'visitor_allows_professionnel',
  !protect.includes("routeKey.startsWith('compte/professionnel')"),
);
check('wallet_pass_through', protect.includes("routeKey.startsWith('wallet')"));

const accueilHeader = src('components/accueil/AccueilHeader.tsx');
check('create_on_accueil', accueilHeader.includes('CreatePlusButton') && accueilHeader.includes('header-create'));
const visitorAccueil = src('components/visitor/VisitorAccueilWorkspace.tsx');
check('visitor_accueil_no_create', !visitorAccueil.includes('CreatePlusButton'));
check(
  'visitor_accueil_no_orga_ctas',
  !visitorAccueil.includes('Prêt à entrer') &&
    !visitorAccueil.includes('Viens avec moi') &&
    !visitorAccueil.includes('Donner une place') &&
    !visitorAccueil.includes('Autre invitation'),
);
check(
  'visitor_accueil_filters_owned',
  visitorAccueil.includes('Aucun billet') &&
    visitorAccueil.includes('VisitorTicketsRail') &&
    visitorAccueil.includes('isVenueVisitorAccess') &&
    !visitorAccueil.includes('VisitorEntryCarousel') &&
    !visitorAccueil.includes('Lieux à visiter'),
);
check(
  'mes_acces_space_tabs',
  src('screens/invora/tabs.tsx').includes('MES_ACCES_SPACE_LABELS') &&
    src('lib/visitor-space-access.ts').includes("all: 'Tous'") &&
    src('lib/visitor-space-access.ts').includes("visitor: 'Visiteur'") &&
    src('lib/visitor-space-access.ts').includes("organizer: 'Organisateur'"),
);

check('party_seat_wallet', src('app/party-seat/[token].tsx').includes("'/(tabs)/wallet'"));
check('billets_success_wallet', src('app/billets/achat/success.tsx').includes("'/(tabs)/wallet'"));
check(
  'claim_wallet_logged_in',
  src('components/public/GuestClaimFlow.tsx').includes("'/(tabs)/wallet'"),
);
check(
  'pass_uses_redirect',
  src('components/public/GuestPassExperience.tsx').includes('router.push(redirectPath'),
);
check(
  'vitrine_acheter',
  src('components/visitor/PublicVenueOffersWorkspace.tsx').includes('Voir les billets disponibles') &&
    src('components/visitor/PublicVenueOffersWorkspace.tsx').includes('Viens avec moi') &&
    src('components/visitor/PublicVenueOffersWorkspace.tsx').includes("etablissement/checkout'"),
);
check(
  'checkout_back_vitrine',
  src('app/(tabs)/explorer/etablissement/checkout/[offerId].tsx').includes(
    "'/(tabs)/explorer/etablissement/[eventId]'",
  ),
);
check(
  'vitrine_back_explorer',
  src('app/(tabs)/explorer/etablissement/[eventId].tsx').includes('back="/(tabs)/explorer"'),
);
check(
  'wallet_detail_back',
  src('screens/invora/tabs.tsx').includes('back="/(tabs)/wallet"'),
);
check(
  'venue_edit_back',
  src('components/professional/VenueShowcaseEditWorkspace.tsx').includes(
    "'/(tabs)/compte/professionnel/etablissement'",
  ),
);
check(
  'venue_readiness_showcase',
  src('components/professional/VenueShowcaseEditWorkspace.tsx').includes('Accès INVORA') &&
    src('components/professional/VenueShowcaseEditWorkspace.tsx').includes('logoZone'),
);
check(
  'venue_readiness_visitor',
  src('components/visitor/PublicVenueOffersWorkspace.tsx').includes('VenueAccessGuidanceBlock') &&
    src('components/visitor/PublicVenueOffersWorkspace.tsx').includes('heroLogo'),
);
check('legal_privacy', hasFile('app/legal/privacy.tsx'));
check('legal_terms', hasFile('app/legal/terms.tsx'));
check('favoris', hasFile('app/(tabs)/compte/favoris.tsx'));
check('agenda', hasFile('app/(tabs)/compte/agenda/_layout.tsx'));
check('credits', hasFile('app/(tabs)/compte/credits.tsx'));
check('finance', hasFile('app/(tabs)/finance/index.tsx'));
check(
  'paytech_banner_credits',
  src('components/credits/CreditWalletWorkspace.tsx').includes('PaytechTestModeBanner'),
);
check(
  'test_recharge_panel',
  src('components/credits/CreditWalletWorkspace.tsx').includes('TestCreditRechargePanel') &&
    src('components/credits/TestCreditRechargePanel.tsx').includes('Recharger en test') &&
    src('services/credit-purchase.service.ts').includes('claim_test_credits'),
);
check(
  'paytech_banner_tickets',
  src('components/visitor/TicketCheckoutWorkspace.tsx').includes('PaytechTestModeBanner'),
);
check(
  'paytech_100_150',
  src('components/credits/PaytechTestModeBanner.tsx').includes('Bictorys'),
);

check('notif_tab_ticket', notificationInboxTab('ticket_purchased') === 'tickets');
check('notif_tab_invite', notificationInboxTab('invitation_claimed') === 'invitations');
check('notif_tab_event', notificationInboxTab('event_reminder') === 'events');
check('notif_tab_alert', notificationInboxTab('security_incident') === 'alerts');
check(
  'notif_ticket_wallet',
  resolveNotificationRoute({
    id: '1',
    type: 'ticket_purchased',
    title: 'x',
    body: null,
    payload: {},
    readAt: null,
    createdAt: '',
  }) === '/(tabs)/wallet',
);
check(
  'notif_guest_claim_no_event',
  resolveNotificationRoute({
    id: '2',
    type: 'invitation_claimed',
    title: 'x',
    body: null,
    payload: {},
    readAt: null,
    createdAt: '',
  }) === '/(tabs)/compte/notifications',
);

check(
  'invite_zero_credits',
  formatTeamInviteError({ message: 'security_seat_insufficient_credits' }).includes('1 000'),
);
check(
  'invite_quota_full',
  formatTeamInviteError({ message: 'security_quota_full' }).includes('Effectif atteint'),
);
check('guest_wallet_denied', !isUnauthenticatedRouteAllowed(['(tabs)', 'wallet']));
check('guest_explorer_ok', isUnauthenticatedRouteAllowed(['(tabs)', 'explorer']));
check(
  'venue_social_screen',
  hasFile('app/(tabs)/compte/professionnel/etablissement/partager.tsx'),
);
check(
  'venue_social_show_tabs',
  // Plus de barre du bas dans l'espace établissement : aucune marge réservée.
  !src('app/(tabs)/compte/professionnel/etablissement/partager.tsx').includes('showTabs'),
);
check(
  'venue_social_studio_export',
  src('components/professional/VenueSocialAtelierWorkspace.tsx').includes('VenueSocialNetworkSheet')
    && src('components/professional/VenueSocialAtelierWorkspace.tsx').includes('VenueSocialExportDeck')
    && src('components/professional/VenueSocialExportDeck.tsx').includes('snapToInterval'),
);
check(
  'venue_social_swipe_plans',
  src('components/professional/VenueSocialAtelierWorkspace.tsx').includes('Balayez Invitation · Offre')
    && !src('components/professional/VenueSocialAtelierWorkspace.tsx').includes('Sceau')
    && !src('components/professional/VenueSocialAtelierWorkspace.tsx').includes('planArrow'),
);
check(
  'venue_social_network_logos',
  src('components/professional/VenueSocialNetworkSheet.tsx').includes('VenueSocialNetworkMark')
    && src('components/professional/VenueSocialNetworkMark.tsx').includes('logo-instagram')
    && src('components/professional/VenueSocialNetworkMark.tsx').includes('logo-linkedin'),
);
check(
  'venue_social_export_gallery',
  src('lib/venue-social-share.ts').includes('saveToLibraryAsync')
    && src('lib/venue-social-share.ts').includes('expo-media-library'),
);
check(
  'venue_social_copy_variants',
  (() => {
    const ws = src('components/professional/VenueSocialAtelierWorkspace.tsx');
    return (
      ws.includes('venueSocialLookAt')
      && ws.includes('cycleVariant')
      && ws.includes('Actualiser la variante')
      && !ws.includes('TextInput')
      && !ws.includes('styles.composer')
    );
  })(),
);
check(
  'venue_social_cover_choice',
  (() => {
    const ws = src('components/professional/VenueSocialAtelierWorkspace.tsx');
    return (
      ws.includes('pickCoverImageFromDevice')
      && ws.includes('Changer de couverture')
      && ws.includes("phase === 'compose'")
      && ws.includes('toolbar')
    );
  })(),
);
check(
  'venue_social_back_stays',
  src('app/(tabs)/compte/professionnel/etablissement/partager.tsx').includes('onBackPress')
    && src('components/professional/VenueSocialAtelierWorkspace.tsx').includes('handleBack')
    && src('components/invora/ScreenHeader.tsx').includes('onBackPress?.()'),
);
check(
  'venue_offer_back_stays',
  src('app/(tabs)/compte/professionnel/etablissement/offres/lot.tsx').includes('back')
    && src('components/professional/OfferBatchCreateWorkspace.tsx').includes('handleCreate')
    && src('app/(tabs)/evenements/[id]/billets/create.tsx').includes('onBackPress'),
);
check(
  'venue_social_default_covers',
  src('components/professional/VenueSocialAtelierWorkspace.tsx').includes('venueSocialDefaultCovers')
    && !src('components/professional/VenueSocialAtelierWorkspace.tsx').includes('profileCoverUri')
    && hasFile('assets/venue-social/cartes-glass/cover-01-famille-celebrations-tile.png')
    && hasFile('assets/venue-social/cartes-glass/cover-08-institutionnel-officiel-wide.png')
    && src('lib/venue-social-default-covers.ts').includes('glassWideModules')
    && src('lib/venue-social-glass.ts').includes('cover-01-famille-celebrations-tile.png'),
);
check(
  'venue_social_export_preview_size',
  src('components/professional/VenueSocialExportDeck.tsx').includes('solo ? 0.98 : 0.96'),
);
check(
  'venue_social_photo_fit',
  src('components/professional/VenueSocialConstellationCard.tsx').includes('resizeMode="cover"')
    && src('components/professional/VenueSocialConstellationCard.tsx').includes('displayPhotoSource')
    && src('components/professional/VenueSocialConstellationCard.tsx').includes('VENUE_SOCIAL_ATMOSPHERES')
    && src('components/professional/VenueSocialConstellationCard.tsx').includes('VENUE_SOCIAL_ROLE_LABEL')
    && !src('components/professional/VenueSocialConstellationCard.tsx').includes('VenueSocialFittedPhoto'),
);
check(
  'venue_social_brand_plaque',
  src('components/professional/VenueSocialConstellationCard.tsx').includes('INVORA_TAGLINE')
    && src('lib/invora-brand-assets.ts').includes("THE NEW ERA OF ACCESS")
    && src('components/professional/VenueSocialConstellationCard.tsx').includes('symboleCard')
    && src('components/professional/VenueSocialConstellationCard.tsx').includes('typographie')
    && src('components/professional/VenueSocialConstellationCard.tsx').includes('EstablishmentMedallion')
    && src('components/professional/VenueSocialConstellationCard.tsx').includes('ContactBottomBand'),
);
check(
  'venue_social_export_all',
  src('lib/venue-social-share.ts').includes('shareVenueSocialCards')
    && src('components/professional/VenueSocialAtelierWorkspace.tsx').includes('imageUris')
    && src('components/professional/VenueSocialAtelierWorkspace.tsx').includes('Exporter ·')
    && src('components/professional/VenueSocialAtelierWorkspace.tsx').includes('uniqueVenueSocialExportPages')
    && src('components/professional/VenueSocialAtelierWorkspace.tsx').includes('Aperçu social')
    && !src('components/professional/VenueSocialAtelierWorkspace.tsx').includes('Choisir le réseau'),
);
check(
  'venue_social_cta',
  src('components/professional/VenueEstablishmentProfileWorkspace.tsx').includes('/partager'),
);
check(
  'venue_social_caption_safe',
  src('lib/venue-social-constellations.ts').includes('isVenueSocialCaptionSafe'),
);
check(
  'venue_social_field_colors',
  src('lib/venue-social-constellations.ts').includes('VENUE_SOCIAL_FIELD_COLOR')
    && src('components/professional/VenueSocialConstellationCard.tsx').includes('VENUE_SOCIAL_FIELD_COLOR'),
);
check(
  'venue_logo_required',
  src('components/professional/ProfessionalApplicationForm.tsx').includes('uploadEstablishmentLogo')
    && src('components/professional/ProfessionalApplicationForm.tsx').includes('Logo de l’établissement')
    && src('../../supabase/migrations/20260930000001_venue_establishment_logo.sql').includes('logo_required'),
);
check(
  'venue_chrome_etablissement_only',
  src('hooks/useVenueChromeRoute.ts').includes("routeKey.startsWith('compte/professionnel/etablissement')"),
);
check(
  'venue_chrome_profil_tab',
  hasFile('app/(tabs)/compte/professionnel/etablissement/profil.tsx')
    && src('hooks/useVenueChromeRoute.ts').includes('etablissement/profil')
    && src('components/BottomNav.tsx').includes('VENUE_CHROME_ROUTES[id]')
    && !src('components/BottomNav.tsx').includes("router.replace('/(tabs)/compte'")
    && src('components/professional/VenueEstablishmentProfileWorkspace.tsx').includes('IDENTIFIANTS PUBLICS')
    && src('components/professional/VenueEstablishmentProfileWorkspace.tsx').includes('VITRINE À COMPLÉTER')
    && src('components/professional/VenueEstablishmentProfileWorkspace.tsx').includes('?section=')
    && src('components/professional/VenueEstablishmentProfileWorkspace.tsx').includes('resizeMode="cover"'),
);
check(
  'venue_leave_spaces',
  src('components/professional/LeaveVenueSpacesButton.tsx').includes('experienceHomeRoute')
    && src('components/professional/LeaveVenueSpacesButton.tsx').includes('Retour aux espaces INVORA')
    && src('app/(tabs)/compte/professionnel/etablissement/profil.tsx').includes('VenueShell')
    && src('components/professional/venue/VenueShell.tsx').includes('LeaveVenueSpacesButton'),
);
check(
  'venue_discovery_slug_url',
  src('lib/visitor-share-messages.ts').includes('venueDiscoveryKey')
    && src('lib/venue-discovery-key.ts').includes('venueDiscoveryKey'),
);
check(
  'venue_discovery_lieu_code',
  hasFile('../../supabase/migrations/20261002000001_venue_discovery_code.sql')
    && src('lib/venue-discovery-key.ts').includes('VENUE_LIEU_CODE_RE')
    && src('lib/invite-entry.ts').includes('isVenueLieuCode')
    && src('lib/explorer-venue-map.ts').includes('discoveryCode'),
);
check(
  'checkout_resolves_published_uuid',
  src('services/ticket-checkout.service.ts').includes('resolvePublishedVenueId')
    && src('services/venue-discovery.service.ts').includes('export async function resolvePublishedVenueId')
    && src('app/(tabs)/explorer/etablissement/[eventId].tsx').includes('venue?.id'),
);
check(
  'venue_dock_replace',
  src('components/BottomNav.tsx').includes('router.replace(VENUE_CHROME_ROUTES'),
);
check(
  'venue_phase3_visitor',
  src('components/visitor/PublicVenueOffersWorkspace.tsx').includes('VenueDiscoveryCodeChip')
    && src('components/visitor/ExplorerVenueCard.tsx').includes('discoveryCode')
    && src('components/visitor/VisitorExplorerWorkspace.tsx').includes('LIEU-XXXXXX')
    && src('lib/visitor-share-messages.ts').includes('discoveryCode'),
);
check(
  'dashboard_no_pub_terrain',
  !src('components/professional/VenueDashboardWorkspace.tsx').includes('Publications')
    && !src('components/professional/VenueDashboardWorkspace.tsx').includes('Terrain'),
);
check(
  'scanner_explainer',
  src('components/professional/VenueScannerWorkspace.tsx').includes('Scanner un accès')
    && !src('components/professional/VenueScannerWorkspace.tsx').includes('Hub · Terrain'),
);
check(
  'come_with_me_toast',
  src('lib/visitor-share.ts').includes('notifyComeWithMeShare')
    && src('components/visitor/VisitorShareActions.tsx').includes('notifyComeWithMeShare')
    && src('components/visitor/PublicVenueOffersWorkspace.tsx').includes('notifyComeWithMeShare'),
);
check(
  'checkout_slides',
  src('components/visitor/TicketCheckoutWorkspace.tsx').includes('snapToInterval')
    && src('components/visitor/TicketCheckoutWorkspace.tsx').includes('horizontal')
    && src('app/(tabs)/explorer/etablissement/checkout/index.tsx').includes('keyboard'),
);
check(
  'v1_create_skips_intent',
  src('app/(tabs)/evenements/create/intent.tsx').includes('INVORA_V1.inviterOnly')
    && src('app/(tabs)/evenements/create/intent.tsx').includes('Redirect')
    && src('app/(tabs)/evenements/create/universe.tsx').includes('INVORA_V1_CREATE_ROUTE'),
);
check(
  'v1_no_design_system',
  src('app/design-system.tsx').includes('Redirect')
    && !src('app/design-system.tsx').includes('DesignSystemScreen'),
);
check(
  'v1_finance_screens',
  src('app/(tabs)/finance/index.tsx').includes('FinanceIndexScreen')
    && src('app/(tabs)/finance/transactions.tsx').includes('FinanceTransactionsScreen')
    && src('app/(tabs)/finance/retraits.tsx').includes('FinanceRetraitsScreen')
    && src('lib/navigation-engine.ts').includes('isVendreUiEnabled'),
);
check(
  'hub_plan_de_salle',
  src('components/event-hub/InviterHubWorkspace.tsx').includes("route: 'plan-de-salle'")
    && src('app/(tabs)/evenements/[id]/plan-de-salle.tsx').includes('PlanDeSalleScreen')
    && src('lib/event-hub-modules.ts').includes("'plan-de-salle': 'plan-de-salle'"),
);
check(
  'v1_hub_inviter_only',
  src('components/event-hub/MotherCardHubWorkspace.tsx').includes('isVendreUiEnabled()')
    && src('lib/event-universe-guard.ts').includes('INVORA_V1.inviterOnly'),
);
check(
  'v1_official_copy',
  src('components/landing/AppLandingScreen.tsx').includes('Invitations privées')
    && src('components/accueil/AccueilWorkspace.tsx').includes('Créer un événement')
    && src('components/eventos/EventOsEmptyHero.tsx').includes('Vos événements')
    && !src('components/eventos/EventOsEmptyHero.tsx').includes('INVITER'),
);
check(
  'v1_category_zip_covers',
  src('components/create/ZipCoverThumb.tsx').includes("from 'expo-image'")
    && src('lib/mother-cards/cover-module.ts').includes('familyHeroCoverModule')
    && src('screens/invora/create.tsx').includes("draft.universe !== defaultCreateUniverse()"),
);

const failed = cases.filter(([, ok]) => !ok);
for (const [id, ok] of cases) {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id}`);
}
if (failed.length > 0) {
  console.error(`\n${failed.length} failed`);
  process.exit(1);
}
console.log(`\n${cases.length} passed`);
