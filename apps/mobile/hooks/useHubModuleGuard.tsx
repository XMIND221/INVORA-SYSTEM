import { useRouter } from 'expo-router';
import { useEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/invora/States';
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

export function HubModuleGate({
  eventId,
  module,
  options,
  children,
}: {
  eventId: string;
  module: HubModuleId | string;
  options?: Options;
  children: ReactNode;
}) {
  const { loading, denied } = useHubModuleGuard(eventId, module, options);
  if (loading) return <LoadingState />;
  if (denied) {
    return (
      <EmptyState
        icon="lock-closed"
        title="Accès restreint"
        description="Vous n’avez pas la permission d’accéder à ce module pour cet événement."
      />
    );
  }
  return <View style={{ flex: 1, minHeight: 0 }}>{children}</View>;
}

export function hubGuardModuleForDistribution(universe: MotherCardUniverse): HubModuleId {
  return distributionHubModule(universe);
}
