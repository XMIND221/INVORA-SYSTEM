import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, useParams, useSearchParams, type RouteObject } from 'react-router-dom';
import { LovableAppLayout } from '@/layouts/LovableAppLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { ADMIN_ROUTES, LOVABLE_ROUTES, ROUTES } from '@/lib/constants';
import { registerLovableManifest } from './registry';
import {
  ExperiencesAliasRedirect,
  GlobalScannerRedirect,
  PartenairesRootRedirect,
  DesignDiversityRedirect,
  InviterAnalyticsRedirect,
  InviterHubRedirect,
  ParcoursRedirect,
  RayonnerToDiffusionRedirect,
  ScannerAnalyticsRedirect,
  UniverseShortcutRedirect,
  VendreAnalyticsRedirect,
  VendreHubRedirect,
  WalletRouteRedirect,
  ExplorerVenuePublicRedirect,
} from '@/pages/lovable/LegacyRouteRedirects';

// WelcomePage legacy conservée dans pages/lovable/ — plus servie à `/`.
// App utilisateur officielle = apps/mobile. Port 8080 = Admin Vite.
const AccountDashboardPage = lazy(() => import('@/pages/lovable/AccountDashboardPage'));
const EvenementsPage = lazy(() => import('@/pages/lovable/EvenementsPage'));
const CreerPage = lazy(() => import('@/pages/lovable/CreerPage'));
const AccesPage = lazy(() => import('@/pages/lovable/AccesPage'));
const CollaborationsPage = lazy(() => import('@/pages/lovable/CollaborationsPage'));
const ParametresPage = lazy(() => import('@/pages/lovable/ParametresPage'));
const EventHubPage = lazy(() => import('@/pages/lovable/EventHubPage'));
const EventSeatingPage = lazy(() => import('@/pages/lovable/EventSeatingPage'));
const ExperienceAnalyticsPage = lazy(() => import('@/pages/lovable/ExperienceAnalyticsPage'));
const DiffusionHubPage = lazy(() => import('@/pages/lovable/DiffusionHubPage'));
const DiffusionPartenairesPage = lazy(() => import('@/pages/lovable/DiffusionPartenairesPage'));
const EventMediasPage = lazy(() => import('@/pages/lovable/EventMediasPage'));
const InviterGuestsPage = lazy(() => import('@/pages/lovable/InviterGuestsPage'));
const InviterDistributePage = lazy(() => import('@/pages/lovable/InviterDistributePage'));
const InvitePublicPage = lazy(() => import('@/pages/lovable/InvitePublicPage'));
const InviteClaimBySlugPage = lazy(() => import('@/pages/lovable/InviteClaimBySlugPage'));
const PublicLegalPage = lazy(() => import('@/pages/lovable/PublicLegalPage'));
const VendreTicketsPage = lazy(() => import('@/pages/lovable/VendreTicketsPage'));
const VendrePublishPage = lazy(() => import('@/pages/lovable/VendrePublishPage'));
const PublicTicketingPage = lazy(() => import('@/pages/lovable/PublicTicketingPage'));
const TicketPurchasePage = lazy(() => import('@/pages/lovable/TicketPurchasePage'));
const TicketPublicPage = lazy(() => import('@/pages/lovable/TicketPublicPage'));

const ScannerPage = lazy(() => import('@/pages/lovable/ScannerPage'));
const ScannerHistoryPage = lazy(() => import('@/pages/lovable/ScannerHistoryPage'));
const ScannerSearchPage = lazy(() => import('@/pages/lovable/ScannerSearchPage'));
const AccessDetailPage = lazy(() => import('@/pages/lovable/AccessDetailPage'));
const WalletHistoryPage = lazy(() => import('@/pages/lovable/WalletHistoryPage'));
const WalletAnalyticsPage = lazy(() => import('@/pages/lovable/WalletAnalyticsPage'));
const WalletSearchPage = lazy(() => import('@/pages/lovable/WalletSearchPage'));
const DesignStudioPage = lazy(() => import('@/pages/lovable/DesignStudioPage'));
const OrganizerFinancePage = lazy(() => import('@/pages/lovable/OrganizerFinancePage'));
const ProfessionalSpacePage = lazy(() => import('@/pages/lovable/ProfessionalSpacePage'));
const ProfessionalApplicationFormPage = lazy(() => import('@/pages/lovable/ProfessionalApplicationFormPage'));
const ProfessionalVenuePage = lazy(() => import('@/pages/lovable/ProfessionalVenuePage'));
const DiscoveryPage = lazy(() => import('@/pages/lovable/DiscoveryPage'));
const FinanceReportsPage = lazy(() => import('@/pages/lovable/FinanceReportsPage'));
const InviterPricingPage = lazy(() => import('@/pages/lovable/InviterPricingPage'));
const CheckoutPage = lazy(() => import('@/pages/lovable/CheckoutPage'));
const PaymentStatusPage = lazy(() => import('@/pages/lovable/PaymentStatusPage'));
const NotFoundPage = lazy(() => import('@/pages/lovable/NotFoundPage'));
const AuthPage = lazy(() => import('@/pages/lovable/AuthPage'));
const CreditsPage = lazy(() => import('@/pages/lovable/CreditsPage'));
const PublicReferralOfferPage = lazy(() => import('@/pages/lovable/PublicReferralOfferPage'));
const CreditPurchaseReturnPage = lazy(() => import('@/pages/lovable/CreditPurchaseReturnPage'));

const AdminLoginPage = lazy(() => import('@/pages/admin/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'));
const AdminUsersPage = lazy(() => import('@/pages/admin/AdminUsersPage'));
const AdminEventsPage = lazy(() => import('@/pages/admin/AdminEventsPage'));
const AdminCreditsPage = lazy(() => import('@/pages/admin/AdminCreditsPage'));
const AdminPaymentsPage = lazy(() => import('@/pages/admin/AdminPaymentsPage'));
const AdminSmsPage = lazy(() => import('@/pages/admin/AdminSmsPage'));
const AdminSupportPage = lazy(() => import('@/pages/admin/AdminSupportPage'));
const AdminLogsPage = lazy(() => import('@/pages/admin/AdminLogsPage'));
const AdminSettingsPage = lazy(() => import('@/pages/admin/AdminSettingsPage'));
const AdminPayoutsShellPage = lazy(() => import('@/pages/admin/AdminPayoutsShellPage'));
const AdminProfessionalApplicationsPage = lazy(() => import('@/pages/admin/AdminProfessionalApplicationsPage'));
const AdminReferralApplicationsPage = lazy(() => import('@/pages/admin/AdminReferralApplicationsPage'));
const AdminFinanceOverviewPage = lazy(() => import('@/pages/admin/AdminFinanceOverviewPage'));
const AdminVenuesPage = lazy(() => import('@/pages/admin/AdminVenuesPage'));
const AdminTransactionsPage = lazy(() => import('@/pages/admin/AdminTransactionsPage'));

const E = LOVABLE_ROUTES.evenements;

function PageFallback() {
  return (
    <div
      className="min-h-screen bg-background flex flex-col items-center justify-center gap-3 text-muted-foreground"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="size-8 rounded-full border border-border border-t-foreground animate-spin" />
      <p className="text-sm">Chargement…</p>
    </div>
  );
}

const wrap = (el: ReactNode) => (
  <Suspense fallback={<PageFallback />}>{el}</Suspense>
);

function MediasLegacyRedirect() {
  const { eventId } = useParams<{ eventId: string }>();
  if (!eventId) return <Navigate to={LOVABLE_ROUTES.evenements} replace />;
  return <Navigate to={`${E}/${eventId}/diffusion/medias`} replace />;
}

function PublicParrainageRedirect() {
  const [params] = useSearchParams();
  const ref = params.get('ref')?.trim();
  if (ref) return <Navigate to={`/r/${encodeURIComponent(ref.toUpperCase())}`} replace />;
  return wrap(<PublicReferralOfferPage />);
}

export const lovableRoutes: RouteObject[] = [
  { path: LOVABLE_ROUTES.root, element: <Navigate to={ADMIN_ROUTES.login} replace /> },
  { path: LOVABLE_ROUTES.auth, element: wrap(<AuthPage />) },
  { path: ROUTES.auth, element: wrap(<AuthPage />) },
  { path: '/invite/:token', element: wrap(<InvitePublicPage />) },
  { path: '/i/:slug', element: wrap(<InviteClaimBySlugPage />) },
  { path: '/legal', element: wrap(<PublicLegalPage />) },
  { path: '/legal/:docId', element: wrap(<PublicLegalPage />) },
  { path: '/billetterie/:eventId', element: wrap(<PublicTicketingPage />) },
  { path: '/billetterie/:eventId/acheter', element: wrap(<TicketPurchasePage />) },
  { path: '/explorer/etablissement/:eventId', element: wrap(<ExplorerVenuePublicRedirect />) },
  { path: '/checkout/:attemptId', element: wrap(<CheckoutPage />) },
  { path: '/paiement/statut/:attemptId', element: wrap(<PaymentStatusPage />) },
  { path: '/credits/achat/succes', element: wrap(<CreditPurchaseReturnPage mode="success" />) },
  { path: '/credits/achat/annule', element: wrap(<CreditPurchaseReturnPage mode="cancel" />) },
  { path: '/ticket/:token', element: wrap(<TicketPublicPage />) },
  { path: '/p/:partnerCode/:eventId', element: <Navigate to={ADMIN_ROUTES.login} replace /> },
  { path: '/r/:code', element: wrap(<PublicReferralOfferPage />) },
  { path: '/public/parrainage', element: <PublicParrainageRedirect /> },
  { path: ADMIN_ROUTES.login, element: wrap(<AdminLoginPage />) },
  {
    path: ADMIN_ROUTES.root,
    element: wrap(<AdminGuard />),
    children: [
      {
        element: wrap(<AdminLayout />),
        children: [
          { index: true, element: wrap(<AdminDashboardPage />) },
          { path: 'utilisateurs', element: wrap(<AdminUsersPage />) },
          { path: 'evenements', element: wrap(<AdminEventsPage />) },
          { path: 'credits', element: wrap(<AdminCreditsPage />) },
          { path: 'paiements', element: wrap(<AdminPaymentsPage />) },
          { path: 'sms', element: wrap(<AdminSmsPage />) },
          { path: 'support', element: wrap(<AdminSupportPage />) },
          { path: 'logs', element: wrap(<AdminLogsPage />) },
          { path: 'parametres', element: wrap(<AdminSettingsPage />) },
          { path: 'retraits', element: wrap(<AdminPayoutsShellPage />) },
          { path: 'professionnels', element: wrap(<AdminProfessionalApplicationsPage />) },
          { path: 'parrainage', element: wrap(<AdminReferralApplicationsPage />) },
          { path: 'finances', element: wrap(<AdminFinanceOverviewPage />) },
          { path: 'lieux', element: wrap(<AdminVenuesPage />) },
          { path: 'transactions', element: wrap(<AdminTransactionsPage />) },
          {
            path: 'paiements-credits',
            element: <Navigate to={ADMIN_ROUTES.payments} replace />,
          },
        ],
      },
    ],
  },
  {
    element: wrap(<LovableAppLayout />),
    children: [
      { path: '/u/:universe', element: <UniverseShortcutRedirect /> },
      { path: LOVABLE_ROUTES.wallet, element: <WalletRouteRedirect /> },
      { path: LOVABLE_ROUTES.accueil, element: <AccountDashboardPage /> },
      { path: LOVABLE_ROUTES.decouvrir, element: <DiscoveryPage /> },
      { path: E, element: <EvenementsPage /> },
      { path: `${E}/:eventId`, element: <EventHubPage /> },
      { path: `${E}/:eventId/plan-de-salle`, element: <EventSeatingPage /> },
      { path: `${E}/:eventId/analytics`, element: <ExperienceAnalyticsPage /> },
      { path: `${E}/:eventId/diffusion`, element: <DiffusionHubPage /> },
      { path: `${E}/:eventId/diffusion/partenaires`, element: <DiffusionPartenairesPage /> },
      { path: `${E}/:eventId/diffusion/medias`, element: <EventMediasPage /> },
      { path: `${E}/:eventId/rayonner`, element: <RayonnerToDiffusionRedirect /> },
      { path: `${E}/:eventId/medias`, element: <MediasLegacyRedirect /> },
      { path: `${E}/:eventId/design`, element: <DesignStudioPage /> },
      { path: '/design/diversity', element: <DesignDiversityRedirect /> },
      { path: `${E}/:eventId/inviter`, element: <InviterHubRedirect /> },
      { path: `${E}/:eventId/inviter/guests`, element: <InviterGuestsPage /> },
      { path: `${E}/:eventId/inviter/distribuer`, element: <InviterDistributePage /> },
      { path: `${E}/:eventId/inviter/analytics`, element: <InviterAnalyticsRedirect /> },
      { path: `${E}/:eventId/inviter/tarifs`, element: <InviterPricingPage /> },
      { path: `${E}/:eventId/vendre`, element: <VendreHubRedirect /> },
      { path: `${E}/:eventId/vendre/billets`, element: <VendreTicketsPage /> },
      { path: `${E}/:eventId/vendre/publier`, element: <VendrePublishPage /> },
      { path: `${E}/:eventId/vendre/analytics`, element: <VendreAnalyticsRedirect /> },
      { path: `${E}/:eventId/vendre/rayonner`, element: <RayonnerToDiffusionRedirect /> },
      { path: `${E}/:eventId/scanner`, element: <ScannerPage /> },
      { path: `${E}/:eventId/scanner/historique`, element: <ScannerHistoryPage /> },
      { path: `${E}/:eventId/scanner/analytics`, element: <ScannerAnalyticsRedirect /> },
      { path: `${E}/:eventId/scanner/recherche`, element: <ScannerSearchPage /> },
      { path: `${LOVABLE_ROUTES.experiences}/*`, element: <ExperiencesAliasRedirect /> },
      { path: LOVABLE_ROUTES.creer, element: wrap(<CreerPage />) },
      { path: LOVABLE_ROUTES.acces, element: <AccesPage /> },
      { path: `${LOVABLE_ROUTES.acces}/:accessId`, element: <AccessDetailPage /> },
      { path: `${LOVABLE_ROUTES.acces}/historique`, element: <WalletHistoryPage /> },
      { path: `${LOVABLE_ROUTES.acces}/analytics`, element: <WalletAnalyticsPage /> },
      { path: `${LOVABLE_ROUTES.acces}/recherche`, element: <WalletSearchPage /> },
      { path: LOVABLE_ROUTES.scanner, element: <GlobalScannerRedirect /> },
      { path: `${LOVABLE_ROUTES.scanner}/historique`, element: <GlobalScannerRedirect /> },
      { path: `${LOVABLE_ROUTES.scanner}/analytics`, element: <GlobalScannerRedirect /> },
      { path: `${LOVABLE_ROUTES.scanner}/recherche`, element: <GlobalScannerRedirect /> },
      { path: LOVABLE_ROUTES.parcours, element: <ParcoursRedirect /> },
      { path: LOVABLE_ROUTES.partenaires, element: <PartenairesRootRedirect /> },
      { path: LOVABLE_ROUTES.collaborations, element: <CollaborationsPage /> },
      { path: `${LOVABLE_ROUTES.partenaires}/campagnes/:campaignId`, element: <Navigate to={LOVABLE_ROUTES.collaborations} replace /> },
      { path: `${LOVABLE_ROUTES.partenaires}/wallet`, element: <Navigate to={LOVABLE_ROUTES.credits} replace /> },
      { path: `${LOVABLE_ROUTES.partenaires}/retraits`, element: <Navigate to={LOVABLE_ROUTES.credits} replace /> },
      { path: `${LOVABLE_ROUTES.partenaires}/analytics`, element: <Navigate to={LOVABLE_ROUTES.credits} replace /> },
      { path: `${LOVABLE_ROUTES.partenaires}/rayonner/:eventId`, element: <RayonnerToDiffusionRedirect /> },
      { path: LOVABLE_ROUTES.professionnel, element: <ProfessionalSpacePage /> },
      { path: LOVABLE_ROUTES.professionnelDemande, element: <ProfessionalApplicationFormPage /> },
      { path: '/professionnel/etablissement/:eventId', element: <ProfessionalVenuePage /> },
      { path: LOVABLE_ROUTES.finance, element: <OrganizerFinancePage /> },
      { path: `${LOVABLE_ROUTES.finance}/rapports`, element: <FinanceReportsPage /> },
      { path: LOVABLE_ROUTES.credits, element: wrap(<CreditsPage />) },
      { path: LOVABLE_ROUTES.adminCreditsPayments, element: <Navigate to={ADMIN_ROUTES.payments} replace /> },
      { path: LOVABLE_ROUTES.adminPayouts, element: <Navigate to={ADMIN_ROUTES.payouts} replace /> },
      { path: LOVABLE_ROUTES.parametres, element: <ParametresPage /> },
      { path: '/acces', element: <AccesPage /> },
    ],
  },
  { path: '*', element: wrap(<NotFoundPage />), errorElement: wrap(<NotFoundPage />) },
];

registerLovableManifest({
  version: '12.0.0-phase12d-ux-consolidation',
  routes: lovableRoutes,
});
