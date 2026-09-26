import { Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom';
import {
  LOVABLE_ROUTES,
  lovableEventAnalytics,
  lovableEventDiffusion,
  lovableEventInviterGuests,
  lovableEventVendreTickets,
  lovablePublicTicketing,
} from '@/lib/constants';
import { useAccountExperiences } from '@/hooks/useAccountExperiences';

export function ParcoursRedirect() {
  return <Navigate to={LOVABLE_ROUTES.accueil} replace />;
}

export function DesignDiversityRedirect() {
  return <Navigate to={LOVABLE_ROUTES.creer} replace />;
}

export function UniverseShortcutRedirect() {
  const { universe } = useParams<{ universe: string }>();
  if (universe === 'inviter' || universe === 'vendre') {
    return <Navigate to={LOVABLE_ROUTES.creer} replace />;
  }
  return <Navigate to={LOVABLE_ROUTES.accueil} replace />;
}

export function InviterHubRedirect() {
  const { eventId } = useParams<{ eventId: string }>();
  if (!eventId) return <Navigate to={LOVABLE_ROUTES.evenements} replace />;
  return <Navigate to={lovableEventInviterGuests(eventId)} replace />;
}

export function VendreHubRedirect() {
  const { eventId } = useParams<{ eventId: string }>();
  if (!eventId) return <Navigate to={LOVABLE_ROUTES.evenements} replace />;
  return <Navigate to={lovableEventVendreTickets(eventId)} replace />;
}

export function InviterAnalyticsRedirect() {
  const { eventId } = useParams<{ eventId: string }>();
  if (!eventId) return <Navigate to={LOVABLE_ROUTES.evenements} replace />;
  return <Navigate to={lovableEventAnalytics(eventId, 'inviter')} replace />;
}

export function VendreAnalyticsRedirect() {
  const { eventId } = useParams<{ eventId: string }>();
  if (!eventId) return <Navigate to={LOVABLE_ROUTES.evenements} replace />;
  return <Navigate to={lovableEventAnalytics(eventId, 'vendre')} replace />;
}

export function ScannerAnalyticsRedirect() {
  const { eventId } = useParams<{ eventId: string }>();
  if (!eventId) return <Navigate to={LOVABLE_ROUTES.evenements} replace />;
  return <Navigate to={lovableEventAnalytics(eventId, 'scanner')} replace />;
}

export function WalletRouteRedirect() {
  return <Navigate to={LOVABLE_ROUTES.acces} replace />;
}

export function ExperiencesAliasRedirect() {
  const { pathname, search } = useLocation();
  const path = pathname.replace(/^\/experiences/, LOVABLE_ROUTES.evenements);
  return <Navigate to={`${path}${search}`} replace />;
}

export function RayonnerToDiffusionRedirect() {
  const { eventId } = useParams<{ eventId: string }>();
  if (!eventId) return <Navigate to={LOVABLE_ROUTES.evenements} replace />;
  return <Navigate to={lovableEventDiffusion(eventId)} replace />;
}

export function PartenairesRootRedirect() {
  return <Navigate to={LOVABLE_ROUTES.collaborations} replace />;
}

export function GlobalScannerRedirect() {
  const { scannerResumeEventId, organizerEvents } = useAccountExperiences();
  const eventId = scannerResumeEventId ?? organizerEvents[0]?.id;
  if (!eventId) {
    return <Navigate to={LOVABLE_ROUTES.accueil} replace />;
  }
  return <Navigate to={`${LOVABLE_ROUTES.evenements}/${eventId}/scanner`} replace />;
}

/** Lien « Viens avec moi » / Explorer mobile → vitrine publique web. Conserve ?come=1. */
export function ExplorerVenuePublicRedirect() {
  const { eventId } = useParams<{ eventId: string }>();
  const [params] = useSearchParams();
  if (!eventId) return <Navigate to={LOVABLE_ROUTES.decouvrir} replace />;
  const qs = params.toString();
  return <Navigate to={`${lovablePublicTicketing(eventId)}${qs ? `?${qs}` : ''}`} replace />;
}
