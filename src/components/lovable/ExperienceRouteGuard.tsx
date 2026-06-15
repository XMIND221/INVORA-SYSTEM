import { Navigate, useLocation } from 'react-router-dom';
import { LOVABLE_ROUTES } from '@/lib/constants';
import {
  extractExperienceId,
  isAccountPath,
  isPublicAppPath,
} from '@/integration/lovable/account-navigation';
import { useAccountExperiences, type ExperienceSpace } from '@/hooks/useAccountExperiences';
import { useAuth } from '@/hooks/useAuth';

function spaceFromPath(pathname: string): ExperienceSpace | null {
  if (pathname.includes('/inviter')) return 'inviter';
  if (pathname.includes('/vendre')) return 'vendre';
  if (pathname.includes('/diffusion') || pathname.includes('/rayonner')) return 'diffusion';
  if (pathname.includes('/scanner')) return 'scanner';
  return null;
}

/** Garde Phase 12B — accès par expérience (event_roles + orga), plus par rôle global. */
export function ExperienceRouteGuard({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const { isAuthenticated, isLoading } = useAuth();
  const { canAccessEvent, canAccessSpace, isLoading: ctxLoading } = useAccountExperiences();

  if (isPublicAppPath(pathname)) {
    return children;
  }

  if (isAccountPath(pathname)) {
    if (pathname === LOVABLE_ROUTES.creer || pathname.startsWith(LOVABLE_ROUTES.finance)) {
      if (!isLoading && !isAuthenticated) {
        const authUrl = `${LOVABLE_ROUTES.auth}?redirect=${encodeURIComponent(pathname)}`;
        return <Navigate to={authUrl} replace />;
      }
    }
    return children;
  }

  const eventId = extractExperienceId(pathname);
  if (!eventId) {
    return children;
  }

  if (isLoading || ctxLoading) {
    return children;
  }

  if (!isAuthenticated) {
    return <Navigate to={LOVABLE_ROUTES.auth} replace state={{ from: pathname }} />;
  }

  if (!canAccessEvent(eventId)) {
    return <Navigate to={LOVABLE_ROUTES.accueil} replace />;
  }

  const space = spaceFromPath(pathname);
  if (space && !canAccessSpace(eventId, space)) {
    return <Navigate to={`${LOVABLE_ROUTES.evenements}/${eventId}`} replace />;
  }

  return children;
}
