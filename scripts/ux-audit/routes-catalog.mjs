/**
 * Catalogue statique des routes INVORA (lovableRoutes).
 * Utilisé par capture-screenshots.mjs et génération SCREEN_FLOW.md
 */

export const PLACEHOLDERS = {
  eventId: 'audit-event-id',
  token: 'audit-invite-token',
  attemptId: 'audit-attempt-id',
  campaignId: 'audit-campaign-id',
  partnerCode: 'AUDIT',
  accessId: 'audit-access-id',
  universe: 'inviter',
};

function p(path) {
  return path
    .replace(':eventId', PLACEHOLDERS.eventId)
    .replace(':token', PLACEHOLDERS.token)
    .replace(':attemptId', PLACEHOLDERS.attemptId)
    .replace(':campaignId', PLACEHOLDERS.campaignId)
    .replace(':partnerCode', PLACEHOLDERS.partnerCode)
    .replace(':accessId', PLACEHOLDERS.accessId)
    .replace(':universe', PLACEHOLDERS.universe);
}

/** @type {Array<{id:string, name:string, path:string, journey:string, kind:'page'|'redirect', component?:string, notes?:string}>} */
export const ROUTE_CATALOG = [
  { id: 'welcome', name: 'Welcome', path: '/', journey: 'AUTH', kind: 'page', component: 'WelcomePage' },
  { id: 'auth', name: 'Authentification', path: '/auth', journey: 'AUTH', kind: 'page', component: 'AuthPage' },

  { id: 'accueil', name: 'Tableau de bord', path: '/accueil', journey: 'DASHBOARD', kind: 'page', component: 'AccountDashboardPage' },
  { id: 'evenements', name: 'Mes expériences', path: '/evenements', journey: 'EXPERIENCES', kind: 'page', component: 'EvenementsPage' },
  { id: 'creer', name: 'Studio — Créer', path: '/creer', journey: 'CREATION', kind: 'page', component: 'CreerPage', notes: 'Étapes 1-3 via UI' },
  { id: 'creer-step2', name: 'Studio — Type', path: '/creer', journey: 'CREATION', kind: 'page', notes: 'Même route, étape 2 (manuel)' },
  { id: 'creer-step3', name: 'Studio — Résumé', path: '/creer', journey: 'CREATION', kind: 'page', notes: 'Même route, étape 3 (manuel)' },

  { id: 'hub', name: 'Hub expérience', path: p('/evenements/:eventId'), journey: 'EXPERIENCES', kind: 'page', component: 'EventHubPage' },
  { id: 'hub-experiences-alias', name: 'Hub (alias)', path: p('/experiences/:eventId'), journey: 'EXPERIENCES', kind: 'redirect', component: 'ExperiencesAliasRedirect' },
  { id: 'analytics', name: 'Analytics expérience', path: p('/evenements/:eventId/analytics'), journey: 'EXPERIENCES', kind: 'page', component: 'ExperienceAnalyticsPage' },
  { id: 'design', name: 'Design studio', path: p('/evenements/:eventId/design'), journey: 'EXPERIENCES', kind: 'page', component: 'DesignStudioPage' },

  { id: 'inviter-guests', name: 'Invités', path: p('/evenements/:eventId/inviter/guests'), journey: 'INVITER', kind: 'page', component: 'InviterGuestsPage' },
  { id: 'inviter-distribuer', name: 'Distribuer accès', path: p('/evenements/:eventId/inviter/distribuer'), journey: 'INVITER', kind: 'page', component: 'InviterDistributePage' },
  { id: 'inviter-tarifs', name: 'Tarifs INVITER', path: p('/evenements/:eventId/inviter/tarifs'), journey: 'INVITER', kind: 'page', component: 'InviterPricingPage' },
  { id: 'inviter-hub-redirect', name: 'Hub INVITER (legacy)', path: p('/evenements/:eventId/inviter'), journey: 'INVITER', kind: 'redirect', component: 'InviterHubRedirect' },
  { id: 'inviter-analytics-redirect', name: 'Analytics INVITER (legacy)', path: p('/evenements/:eventId/inviter/analytics'), journey: 'INVITER', kind: 'redirect', component: 'InviterAnalyticsRedirect' },

  { id: 'vendre-billets', name: 'Billets', path: p('/evenements/:eventId/vendre/billets'), journey: 'VENDRE', kind: 'page', component: 'VendreTicketsPage' },
  { id: 'vendre-publier', name: 'Publier billetterie', path: p('/evenements/:eventId/vendre/publier'), journey: 'VENDRE', kind: 'page', component: 'VendrePublishPage' },
  { id: 'vendre-hub-redirect', name: 'Hub VENDRE (legacy)', path: p('/evenements/:eventId/vendre'), journey: 'VENDRE', kind: 'redirect', component: 'VendreHubRedirect' },
  { id: 'vendre-analytics-redirect', name: 'Analytics VENDRE (legacy)', path: p('/evenements/:eventId/vendre/analytics'), journey: 'VENDRE', kind: 'redirect', component: 'VendreAnalyticsRedirect' },

  { id: 'diffusion', name: 'Diffusion', path: p('/evenements/:eventId/diffusion'), journey: 'DIFFUSION', kind: 'page', component: 'DiffusionHubPage' },
  { id: 'diffusion-partenaires', name: 'Partenaires', path: p('/evenements/:eventId/diffusion/partenaires'), journey: 'DIFFUSION', kind: 'page', component: 'DiffusionPartenairesPage' },
  { id: 'diffusion-medias', name: 'Médias', path: p('/evenements/:eventId/diffusion/medias'), journey: 'DIFFUSION', kind: 'page', component: 'EventMediasPage' },
  { id: 'rayonner-redirect', name: 'Rayonner (legacy)', path: p('/evenements/:eventId/rayonner'), journey: 'DIFFUSION', kind: 'redirect', component: 'RayonnerToDiffusionRedirect' },
  { id: 'medias-redirect', name: 'Médias legacy', path: p('/evenements/:eventId/medias'), journey: 'DIFFUSION', kind: 'redirect', component: 'MediasLegacyRedirect' },

  { id: 'scanner', name: 'Scanner', path: p('/evenements/:eventId/scanner'), journey: 'SCANNER', kind: 'page', component: 'ScannerPage' },
  { id: 'scanner-historique', name: 'Historique scan', path: p('/evenements/:eventId/scanner/historique'), journey: 'SCANNER', kind: 'page', component: 'ScannerHistoryPage' },
  { id: 'scanner-recherche', name: 'Recherche scan', path: p('/evenements/:eventId/scanner/recherche'), journey: 'SCANNER', kind: 'page', component: 'ScannerSearchPage' },
  { id: 'scanner-analytics-redirect', name: 'Analytics scanner (legacy)', path: p('/evenements/:eventId/scanner/analytics'), journey: 'SCANNER', kind: 'redirect', component: 'ScannerAnalyticsRedirect' },
  { id: 'scanner-global', name: 'Scanner global', path: '/scanner', journey: 'SCANNER', kind: 'redirect', component: 'GlobalScannerRedirect' },

  { id: 'wallet-acces', name: 'Wallet / Mes accès', path: '/mes-acces', journey: 'WALLET', kind: 'page', component: 'AccesPage' },
  { id: 'wallet-detail', name: 'Détail accès', path: p('/mes-acces/:accessId'), journey: 'WALLET', kind: 'page', component: 'AccessDetailPage' },
  { id: 'wallet-historique', name: 'Historique wallet', path: '/mes-acces/historique', journey: 'WALLET', kind: 'page', component: 'WalletHistoryPage' },
  { id: 'wallet-analytics', name: 'Analytics wallet', path: '/mes-acces/analytics', journey: 'WALLET', kind: 'page', component: 'WalletAnalyticsPage' },
  { id: 'wallet-recherche', name: 'Recherche wallet', path: '/mes-acces/recherche', journey: 'WALLET', kind: 'page', component: 'WalletSearchPage' },
  { id: 'wallet-legacy', name: 'Wallet redirect', path: '/wallet', journey: 'WALLET', kind: 'redirect', component: 'WalletRouteRedirect' },

  { id: 'parametres', name: 'Paramètres', path: '/parametres', journey: 'PARAMETRES', kind: 'page', component: 'ParametresPage' },
  { id: 'finance', name: 'Finance', path: '/finance', journey: 'PARAMETRES', kind: 'page', component: 'OrganizerFinancePage' },
  { id: 'finance-rapports', name: 'Rapports finance', path: '/finance/rapports', journey: 'PARAMETRES', kind: 'page', component: 'FinanceReportsPage' },
  { id: 'collaborations', name: 'Collaborations', path: '/collaborations', journey: 'DIFFUSION', kind: 'page', component: 'CollaborationsPage' },
  { id: 'partenaires-redirect', name: 'Partenaires (legacy)', path: '/partenaires', journey: 'DIFFUSION', kind: 'redirect', component: 'PartenairesRootRedirect' },
  { id: 'partenaires-campagne', name: 'Campagne partenaire', path: p('/partenaires/campagnes/:campaignId'), journey: 'DIFFUSION', kind: 'page', component: 'PartnerCampaignPage' },
  { id: 'partenaires-wallet', name: 'Wallet partenaire', path: '/partenaires/wallet', journey: 'DIFFUSION', kind: 'page', component: 'PartnerWalletPage' },
  { id: 'partenaires-retraits', name: 'Retraits partenaire', path: '/partenaires/retraits', journey: 'DIFFUSION', kind: 'page', component: 'PartnerWithdrawalsPage' },
  { id: 'partenaires-analytics', name: 'Analytics partenaire', path: '/partenaires/analytics', journey: 'DIFFUSION', kind: 'page', component: 'PartnerAnalyticsPage' },

  { id: 'invite-public', name: 'Invitation publique', path: p('/invite/:token'), journey: 'INVITER', kind: 'page', component: 'InvitePublicPage' },
  { id: 'billetterie', name: 'Billetterie publique', path: p('/billetterie/:eventId'), journey: 'VENDRE', kind: 'page', component: 'PublicTicketingPage' },
  { id: 'billetterie-acheter', name: 'Achat billet', path: p('/billetterie/:eventId/acheter'), journey: 'VENDRE', kind: 'page', component: 'TicketPurchasePage' },
  { id: 'checkout', name: 'Checkout', path: p('/checkout/:attemptId'), journey: 'VENDRE', kind: 'page', component: 'CheckoutPage' },
  { id: 'paiement-statut', name: 'Statut paiement', path: p('/paiement/statut/:attemptId'), journey: 'VENDRE', kind: 'page', component: 'PaymentStatusPage' },
  { id: 'ticket-public', name: 'Billet public', path: p('/ticket/:token'), journey: 'WALLET', kind: 'page', component: 'TicketPublicPage' },
  { id: 'partner-redirect', name: 'Redirect partenaire', path: p('/p/:partnerCode/:eventId'), journey: 'DIFFUSION', kind: 'page', component: 'PartnerRedirectPage' },

  { id: 'parcours-redirect', name: 'Parcours (legacy)', path: '/parcours', journey: 'DASHBOARD', kind: 'redirect', component: 'ParcoursRedirect' },
  { id: 'u-inviter', name: 'Raccourci /u/inviter', path: '/u/inviter', journey: 'CREATION', kind: 'redirect', component: 'UniverseShortcutRedirect' },
  { id: 'u-vendre', name: 'Raccourci /u/vendre', path: '/u/vendre', journey: 'CREATION', kind: 'redirect', component: 'UniverseShortcutRedirect' },
  { id: 'design-diversity', name: 'Design diversity (legacy)', path: '/design/diversity', journey: 'CREATION', kind: 'redirect', component: 'DesignDiversityRedirect' },
  { id: 'acces-legacy', name: '/acces alias', path: '/acces', journey: 'WALLET', kind: 'page', component: 'AccesPage', notes: 'Doublon /mes-acces' },
  { id: 'not-found', name: '404', path: '/route-inexistante-audit', journey: 'AUTH', kind: 'page', component: 'NotFoundPage' },
];

/** Routes uniques à capturer (dédupliquées par path) */
export function uniqueCaptureRoutes() {
  const seen = new Set();
  const out = [];
  for (const r of ROUTE_CATALOG) {
    if (seen.has(r.path)) continue;
    seen.add(r.path);
    out.push(r);
  }
  return out;
}

export const ORDERED_USER_FLOW = [
  { step: 1, id: 'welcome', name: 'Accueil / Welcome' },
  { step: 2, id: 'auth', name: 'Connexion' },
  { step: 3, id: 'accueil', name: 'Tableau de bord' },
  { step: 4, id: 'creer', name: 'Créer — Informations (étape 1)' },
  { step: 5, id: 'creer-step2', name: 'Créer — Type (étape 2)' },
  { step: 6, id: 'creer-step3', name: 'Créer — Résumé (étape 3)' },
  { step: 7, id: 'hub', name: 'Publication → Hub expérience' },
  { step: 8, id: 'inviter-guests', name: 'INVITER — Invités' },
  { step: 9, id: 'inviter-distribuer', name: 'INVITER — Distribuer' },
];
