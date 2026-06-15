import type { ReactNode } from 'react';
import { fetchTimeoutMessage } from '@/lib/fetch-timeout';
import { useAuthReady } from '@/hooks/useAuthReady';
import {
  LoadingCard,
  LoadingPage,
  NetworkErrorState,
  PermissionDeniedState,
} from '@/components/lovable/ui-states';

/** Bloque uniquement pendant l’init auth (max ~10 s côté AuthProvider). */
export function AuthGate({
  children,
  location,
  authLabel = 'Connexion à votre compte…',
  deniedDescription,
}: {
  children: ReactNode;
  location?: string;
  authLabel?: string;
  deniedDescription?: string;
}) {
  const { authLoading, isAuthenticated } = useAuthReady();

  if (authLoading) {
    return (
      <div className="pb-4">
        {location ? <p className="sr-only">{location}</p> : null}
        <LoadingPage label={authLabel} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="pb-4">
        <PermissionDeniedState description={deniedDescription} />
      </div>
    );
  }

  return children;
}

/** Zone async : skeleton ou erreur avec retry, sans bloquer toute la page. */
export function AsyncSection({
  isLoading,
  isError,
  error,
  onRetry,
  skeleton,
  children,
}: {
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry?: () => void;
  skeleton?: ReactNode;
  children: ReactNode;
}) {
  if (isLoading) {
    return (
      <>
        {skeleton ?? (
          <div className="space-y-3">
            <LoadingCard />
            <LoadingCard />
          </div>
        )}
      </>
    );
  }

  if (isError) {
    return (
      <NetworkErrorState
        message={fetchTimeoutMessage(error)}
        onRetry={onRetry ? () => void onRetry() : undefined}
      />
    );
  }

  return children;
}
