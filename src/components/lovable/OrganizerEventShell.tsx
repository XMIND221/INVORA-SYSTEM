import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { LOVABLE_ROUTES } from '@/lib/constants';
import { fetchTimeoutMessage } from '@/lib/fetch-timeout';
import { useOrganizerEventParam, type OrganizerEventRecord } from '@/hooks/useOrganizerEvent';
import { RoleContextBar } from '@/components/lovable/RoleContextBar';
import {
  LoadingPage,
  NetworkErrorState,
  NotFoundState,
  PermissionDeniedState,
} from '@/components/lovable/ui-states';

type OrganizerEventShellProps = {
  location?: string;
  loadingLabel?: string;
  children: (ctx: { eventId: string; event: OrganizerEventRecord }) => ReactNode;
};

/** Chargement / erreur / introuvable pour les pages liées à une expérience (timeout 15 s). */
export function OrganizerEventShell({
  location,
  loadingLabel = 'Chargement de l’expérience…',
  children,
}: OrganizerEventShellProps) {
  const { eventId, event, isLoading, isError, error, refetch } = useOrganizerEventParam();

  if (!eventId) {
    return <Navigate to={LOVABLE_ROUTES.evenements} replace />;
  }

  const wrap = (body: ReactNode) => (
    <div className="pb-4">
      {location ? <RoleContextBar location={location} /> : null}
      {body}
    </div>
  );

  if (isLoading && !event) {
    return wrap(
      <div className="px-6">
        <LoadingPage label={loadingLabel} />
      </div>,
    );
  }

  if (isError && !event) {
    const msg = error?.message ?? 'Erreur réseau';
    if (msg === 'forbidden') {
      return wrap(
        <PermissionDeniedState description="Vous n’avez pas accès à cette expérience." />,
      );
    }
    return wrap(
      <NetworkErrorState
        message={fetchTimeoutMessage(error) || msg}
        onRetry={() => void refetch()}
      />,
    );
  }

  if (!event) {
    return wrap(
      <NotFoundState backTo={LOVABLE_ROUTES.evenements} title="Expérience introuvable" />,
    );
  }

  return <>{children({ eventId, event })}</>;
}
