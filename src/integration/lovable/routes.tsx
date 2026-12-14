import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, useLocation, useParams, useSearchParams, type RouteObject } from 'react-router-dom';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { ADMIN_LEGACY_REDIRECTS, ADMIN_ROUTES, LOVABLE_ROUTES, ROUTES } from '@/lib/constants';
import { registerLovableManifest } from './registry';
import { ExplorerVenuePublicRedirect } from '@/pages/lovable/LegacyRouteRedirects';

// WelcomePage legacy conservée dans pages/lovable/ — plus servie à `/`.
// App utilisateur officielle = apps/mobile. Port 8080 = Admin Vite.
const InviteClaimBySlugPage = lazy(() => import('@/pages/lovable/InviteClaimBySlugPage'));
const PublicLegalPage = lazy(() => import('@/pages/lovable/PublicLegalPage'));
const PublicTicketingPage = lazy(() => import('@/pages/lovable/PublicTicketingPage'));
const TicketPurchasePage = lazy(() => import('@/pages/lovable/TicketPurchasePage'));
const NotFoundPage = lazy(() => import('@/pages/lovable/NotFoundPage'));
const AuthPage = lazy(() => import('@/pages/lovable/AuthPage'));
const PublicReferralOfferPage = lazy(() => import('@/pages/lovable/PublicReferralOfferPage'));
const PublicHomePage = lazy(() => import('@/pages/lovable/PublicHomePage'));
const SupportPage = lazy(() => import('@/pages/lovable/SupportPage'));
const PayInvoicePage = lazy(() => import('@/pages/lovable/PayInvoicePage'));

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

/** Lien partenaire /p/<code>/<événement> → billetterie publique, code partenaire conservé. */
function PartnerEventLinkRedirect() {
  const { partnerCode, eventId } = useParams<{ partnerCode: string; eventId: string }>();
  if (!eventId) return <Navigate to="/" replace />;
  const qs = partnerCode ? `?partner=${encodeURIComponent(partnerCode)}` : '';
  return <Navigate to={`/billetterie/${encodeURIComponent(eventId)}${qs}`} replace />;
}

function PublicParrainageRedirect() {
  const [params] = useSearchParams();
  const ref = params.get('ref')?.trim();
  if (ref) return <Navigate to={`/r/${encodeURIComponent(ref.toUpperCase())}`} replace />;
  return wrap(<PublicReferralOfferPage />);
}

function decodeBase64EventId(raw: string): string | null {
  try {
    const clean = decodeURIComponent(raw).replace(/^\/+|\/+$/g, '');
    if (!clean.startsWith('eyJ')) return null;
    const normalized = clean.replace(/-/g, '+').replace(/_/g, '/');
    const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
    const json = JSON.parse(atob(normalized + pad)) as { eventId?: unknown };
    return typeof json?.eventId === 'string' && json.eventId.trim() ? json.eventId.trim() : null;
  } catch {
    return null;
  }
}

function FallbackOrClaimPage() {
  const location = useLocation();
  const path = location.pathname;
  const search = location.search;
  const looksLikeClaim =
    Boolean(decodeBase64EventId(path)) ||
    /\/(i|invora:)\//i.test(path) ||
    /\/(INV|PASS|INVORA)[-_]/i.test(path) ||
    /[?&](code|sig|ref|event)=/i.test(search) ||
    /^\/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\/?$/i.test(path);
  if (looksLikeClaim) {
    return <InviteClaimBySlugPage />;
  }
  return <NotFoundPage />;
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
  { path: LOVABLE_ROUTES.root, element: wrap(<PublicHomePage />) },
  { path: '/support', element: wrap(<SupportPage />) },
  { path: '/payer/:token', element: wrap(<PayInvoicePage />) },
  { path: LOVABLE_ROUTES.auth, element: wrap(<AuthPage />) },
  { path: ROUTES.auth, element: wrap(<AuthPage />) },
  { path: '/i/:slug', element: wrap(<InviteClaimBySlugPage />) },
  { path: '/i/:slug/*', element: wrap(<InviteClaimBySlugPage />) },
  { path: '/public/claim', element: wrap(<InviteClaimBySlugPage />) },
  { path: '/legal', element: wrap(<PublicLegalPage />) },
  { path: '/legal/:docId', element: wrap(<PublicLegalPage />) },
  { path: '/billetterie/:eventId', element: wrap(<PublicTicketingPage />) },
  { path: '/billetterie/:eventId/acheter', element: wrap(<TicketPurchasePage />) },
  { path: '/explorer/etablissement/:eventId', element: wrap(<ExplorerVenuePublicRedirect />) },
  { path: '/p/:partnerCode/:eventId', element: <PartnerEventLinkRedirect /> },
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
  { path: '*', element: wrap(<FallbackOrClaimPage />), errorElement: wrap(<NotFoundPage />) },
];

registerLovableManifest({
  version: '12.0.0-phase12d-ux-consolidation',
  routes: lovableRoutes,
});
