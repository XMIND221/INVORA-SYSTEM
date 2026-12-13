import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, useSearchParams, type RouteObject } from 'react-router-dom';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { ADMIN_LEGACY_REDIRECTS, ADMIN_ROUTES, LOVABLE_ROUTES, ROUTES } from '@/lib/constants';
import { registerLovableManifest } from './registry';
import { ExplorerVenuePublicRedirect } from '@/pages/lovable/LegacyRouteRedirects';

// WelcomePage legacy conservée dans pages/lovable/ — plus servie à `/`.
// App utilisateur officielle = apps/mobile. Port 8080 = Admin Vite.
const InvitePublicPage = lazy(() => import('@/pages/lovable/InvitePublicPage'));
const InviteClaimBySlugPage = lazy(() => import('@/pages/lovable/InviteClaimBySlugPage'));
const PublicLegalPage = lazy(() => import('@/pages/lovable/PublicLegalPage'));
const PublicTicketingPage = lazy(() => import('@/pages/lovable/PublicTicketingPage'));
const TicketPurchasePage = lazy(() => import('@/pages/lovable/TicketPurchasePage'));
const TicketPublicPage = lazy(() => import('@/pages/lovable/TicketPublicPage'));

const CheckoutPage = lazy(() => import('@/pages/lovable/CheckoutPage'));
const PaymentStatusPage = lazy(() => import('@/pages/lovable/PaymentStatusPage'));
const NotFoundPage = lazy(() => import('@/pages/lovable/NotFoundPage'));
const AuthPage = lazy(() => import('@/pages/lovable/AuthPage'));
const PublicReferralOfferPage = lazy(() => import('@/pages/lovable/PublicReferralOfferPage'));
const CreditPurchaseReturnPage = lazy(() => import('@/pages/lovable/CreditPurchaseReturnPage'));

const AdminLoginPage = lazy(() => import('@/pages/admin/AdminLoginPage'));
const AdminSpacePage = lazy(() => import('@/pages/admin/AdminSpacePage'));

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

function PublicParrainageRedirect() {
  const [params] = useSearchParams();
  const ref = params.get('ref')?.trim();
  if (ref) return <Navigate to={`/r/${encodeURIComponent(ref.toUpperCase())}`} replace />;
  return wrap(<PublicReferralOfferPage />);
}

/** Adresses de l’ancien espace organisateur : elles renvoient vers l’accueil du site. */
const OLD_APP_PATHS = [
  '/u/:universe',
  '/wallet',
  '/accueil',
  '/decouvrir',
  '/evenements',
  '/evenements/*',
  '/design/*',
  '/experiences',
  '/experiences/*',
  '/creer',
  '/mes-acces',
  '/mes-acces/*',
  '/scanner',
  '/scanner/*',
  '/parcours',
  '/partenaires',
  '/partenaires/*',
  '/collaborations',
  '/professionnel',
  '/professionnel/*',
  '/finance',
  '/finance/*',
  '/credits',
  '/parametres',
  '/acces',
];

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
          { index: true, element: wrap(<AdminSpacePage spaceId="pilotage" />) },
          ...Object.entries(ADMIN_LEGACY_REDIRECTS).map(([path, to]) => ({
            path,
            element: <Navigate to={to} replace />,
          })),
          { path: ':space', element: wrap(<AdminSpacePage />) },
          { path: ':space/:tab', element: wrap(<AdminSpacePage />) },
        ],
      },
    ],
  },
  // Ancien espace organisateur (design noir) retiré du site : l’organisateur passe par l’app INVORA.
  ...OLD_APP_PATHS.map((path) => ({ path, element: <Navigate to="/" replace /> })),
  { path: LOVABLE_ROUTES.adminCreditsPayments, element: <Navigate to={ADMIN_ROUTES.payments} replace /> },
  { path: LOVABLE_ROUTES.adminPayouts, element: <Navigate to={ADMIN_ROUTES.payouts} replace /> },
  { path: '*', element: wrap(<NotFoundPage />), errorElement: wrap(<NotFoundPage />) },
];

registerLovableManifest({
  version: '12.0.0-phase12d-ux-consolidation',
  routes: lovableRoutes,
});
