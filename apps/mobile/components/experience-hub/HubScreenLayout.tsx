import { useRouter } from 'expo-router';
import { ReactNode, useEffect } from 'react';
import { AppHeader } from '@/components/ux/AppHeader';
import { FadeInView } from '@/components/ux/FadeInView';
import { Screen } from '@/components/Screen';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { OfflineState } from '@/components/states/OfflineState';
import { FLOW_MOTION } from '@/design/motion-system';
import { useEventHubAccess } from '@/hooks/useEventHubAccess';
import { hubModuleFromActiveId } from '@/lib/event-hub-modules';
import type { HubModuleId } from '@/lib/invora-role-taxonomy';
import type { MotherCardUniverse } from '@/lib/mother-card';
import { formatUniverseModeLabel } from '@/lib/format-event-status';
import { formatUserError, isOfflineError } from '@/lib/user-error';

type Props = {
  eventId: string;
  activeId: string;
  universe: MotherCardUniverse;
  title: string;
  subtitle: string;
  eventTitle: string;
  coverUrl?: string | null;
  isLoading?: boolean;
  isError?: boolean;
  error?: unknown;
  onRetry?: () => void;
  requiredModule?: HubModuleId;
  children: ReactNode;
};

export function HubScreenLayout({
  eventId,
  title,
  subtitle,
  universe,
  isLoading,
  isError,
  error,
  onRetry,
  activeId,
  requiredModule,
  children,
}: Props) {
  const router = useRouter();
  const access = useEventHubAccess(eventId);
  const module = requiredModule ?? hubModuleFromActiveId(activeId);
  const accessDenied =
    !access.loading && module != null && !access.canAccessModule(module);

  useEffect(() => {
    if (accessDenied) {
      router.replace(`/(tabs)/evenements/${eventId}` as never);
    }
  }, [accessDenied, eventId, router]);

  return (
    <Screen scroll>
      <AppHeader
        variant="hub"
        eventId={eventId}
        eyebrow={formatUniverseModeLabel(universe)}
        title={title}
        subtitle={subtitle}
      />
      {isLoading || access.loading ? <LoadingState skeleton variant="hub" /> : null}
      {accessDenied ? (
        <EmptyState
          icon="lock-closed"
          title="Accès restreint"
          description="Vous n'avez pas la permission d'accéder à ce module pour cet événement."
        />
      ) : null}
      {isError ? (
        isOfflineError(error) ? (
          <OfflineState onRetry={onRetry} />
        ) : (
          <ErrorState message={formatUserError(error, 'events')} onRetry={onRetry} />
        )
      ) : null}
      {!isLoading && !isError && !access.loading && !accessDenied ? (
        <FadeInView preset={FLOW_MOTION.hub}>{children}</FadeInView>
      ) : null}
    </Screen>
  );
}
