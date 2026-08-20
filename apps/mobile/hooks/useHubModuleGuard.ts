import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useEventHubAccess } from '@/hooks/useEventHubAccess';
import { canAccessDistribution, distributionHubModule } from '@/lib/hub-distribution-access';
import { hubModuleFromRoute } from '@/lib/event-hub-modules';
import type { HubModuleId } from '@/lib/invora-role-taxonomy';
import type { MotherCardUniverse } from '@/lib/mother-card';

type Options = {
  /** When set, distribution access uses dual-check (invitations | studio). */
  universe?: MotherCardUniverse;
  /** When true, use canAccessDistribution instead of a single module check. */
  distribution?: boolean;
};

export function useHubModuleGuard(
  eventId: string,
  moduleOrRoute: HubModuleId | string,
  options?: Options,
): { loading: boolean; denied: boolean } {
  const router = useRouter();
  const access = useEventHubAccess(eventId);

  const module =
    typeof moduleOrRoute === 'string' && moduleOrRoute.includes('/')
      ? hubModuleFromRoute(moduleOrRoute)
      : typeof moduleOrRoute === 'string'
        ? hubModuleFromRoute(moduleOrRoute)
        : moduleOrRoute;

  const universe = options?.universe ?? 'inviter';
  const useDistributionCheck = options?.distribution === true;

  const denied =
    !access.loading &&
    (useDistributionCheck
      ? !canAccessDistribution(access.canAccessModule, universe)
      : module != null && !access.canAccessModule(module));

  useEffect(() => {
    if (denied && eventId) {
      router.replace(`/(tabs)/evenements/${eventId}` as never);
    }
  }, [denied, eventId, router]);

  return { loading: access.loading, denied };
}

export function hubGuardModuleForDistribution(universe: MotherCardUniverse): HubModuleId {
  return distributionHubModule(universe);
}
