import { ReactNode } from 'react';
import { HubCompactHeader } from '@/components/experience-hub/HubCompactHeader';
import { Screen } from '@/components/Screen';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { OfflineState } from '@/components/states/OfflineState';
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
  children,
}: Props) {
  return (
    <Screen scroll title={title} eyebrow={`${formatUniverseModeLabel(universe)} · ${subtitle}`}>
      <HubCompactHeader eventId={eventId} moduleLabel={title} />
      {isLoading ? <LoadingState skeleton count={2} /> : null}
      {isError ? (
        isOfflineError(error) ? (
          <OfflineState onRetry={onRetry} />
        ) : (
          <ErrorState message={formatUserError(error, 'events')} onRetry={onRetry} />
        )
      ) : null}
      {!isLoading && !isError ? children : null}
    </Screen>
  );
}
