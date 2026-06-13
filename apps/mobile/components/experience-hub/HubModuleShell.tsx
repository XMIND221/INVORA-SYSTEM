import { ReactNode } from 'react';
import { SectionBlock } from '@/components/ux/SectionBlock';
import { PremiumEmptyState } from '@/components/states/PremiumEmptyState';
import type { EmptyStatePreset } from '@/lib/empty-state-presets';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { OfflineState } from '@/components/states/OfflineState';
import { formatUserError, isOfflineError } from '@/lib/user-error';

export function HubModuleShell({
  title,
  subtitle,
  action,
  isLoading,
  isError,
  error,
  isEmpty,
  emptyTitle,
  emptyPreset,
  onEmptyAction,
  onRetry,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  isLoading?: boolean;
  isError?: boolean;
  error?: unknown;
  isEmpty?: boolean;
  emptyTitle?: string;
  emptyPreset?: EmptyStatePreset;
  onEmptyAction?: () => void;
  onRetry?: () => void;
  children: ReactNode;
}) {
  return (
    <SectionBlock title={title} subtitle={subtitle} action={action}>
      {isLoading ? <LoadingState message="Chargement…" /> : null}
      {isError ? (
        isOfflineError(error) ? (
          <OfflineState onRetry={onRetry} />
        ) : (
          <ErrorState
            message={formatUserError(error, 'generic')}
            onRetry={onRetry}
          />
        )
      ) : null}
      {!isLoading && !isError && isEmpty ? (
        emptyPreset && onEmptyAction ? (
          <PremiumEmptyState {...emptyPreset} onAction={onEmptyAction} />
        ) : (
          <PremiumEmptyState
            icon="analytics-outline"
            title={emptyTitle ?? 'Aucune donnée'}
            description="Les statistiques apparaîtront dès la première activité."
            actionLabel="Actualiser"
            nextAction="Revenir au hub Mother Card"
            onAction={onRetry}
          />
        )
      ) : null}
      {!isLoading && !isError && !isEmpty ? children : null}
    </SectionBlock>
  );
}
