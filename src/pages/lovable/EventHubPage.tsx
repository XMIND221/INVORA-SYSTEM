import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { LOVABLE_ROUTES } from '@/lib/constants';
import { fetchTimeoutMessage } from '@/lib/fetch-timeout';
import { PageHeader } from '@/components/lovable/PageHeader';
import { RoleContextBar } from '@/components/lovable/RoleContextBar';
import { EventStatusBadge } from '@/components/lovable/EventStatusBadge';
import { EventHubSpaces } from '@/components/lovable/EventHubSpaces';
import { VOCAB } from '@/integration/lovable/product-vocabulary';
import { useOrganizerEventParam } from '@/hooks/useOrganizerEvent';
import { archiveExperience, reactivateExperience } from '@/services/events.service';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  LoadingPage,
  NetworkErrorState,
  NotFoundState,
  PermissionDeniedState,
} from '@/components/lovable/ui-states';

export default function EventHubPage() {
  const { eventId, event, isLoading, isError, error, refetch } = useOrganizerEventParam();
  const queryClient = useQueryClient();
  const [actionBusy, setActionBusy] = useState(false);

  if (!eventId) {
    return <NotFoundState description="Identifiant d’expérience manquant." />;
  }

  if (isLoading && !event) {
    return (
      <div className="pb-4">
        <RoleContextBar location={VOCAB.experience} />
        <div className="px-6">
          <LoadingPage label="Chargement de l’expérience…" />
        </div>
      </div>
    );
  }

  if (isError && !event) {
    const msg = error?.message ?? 'Erreur réseau';
    if (msg === 'forbidden') {
      return (
        <div className="pb-4">
          <PermissionDeniedState description="Vous n’avez pas accès à cette expérience." />
        </div>
      );
    }
    return (
      <div className="pb-4">
        <NetworkErrorState message={fetchTimeoutMessage(error) || msg} onRetry={() => void refetch()} />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="pb-4">
        <NotFoundState title="Expérience introuvable" backTo={LOVABLE_ROUTES.evenements} />
      </div>
    );
  }

  const runArchive = async () => {
    setActionBusy(true);
    try {
      await archiveExperience(event.id);
      await queryClient.invalidateQueries({ queryKey: ['organizer-event', eventId] });
      await queryClient.invalidateQueries({ queryKey: ['organizer-events'] });
    } finally {
      setActionBusy(false);
    }
  };

  const runReactivate = async () => {
    setActionBusy(true);
    try {
      await reactivateExperience(event.id);
      await queryClient.invalidateQueries({ queryKey: ['organizer-event', eventId] });
      await queryClient.invalidateQueries({ queryKey: ['organizer-events'] });
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <div className="pb-8">
      <RoleContextBar location={VOCAB.experience} />
      <div className="px-6 max-w-lg mx-auto">
        <Link
          to={LOVABLE_ROUTES.evenements}
          className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4"
        >
          <ArrowLeft className="size-3" />
          {VOCAB.experiences}
        </Link>

        <p className="eyebrow mb-1">Expérience</p>
        <div className="flex items-start justify-between gap-3 mb-1">
          <PageHeader
            eyebrow={event.universe === 'inviter' ? 'INVITER' : 'VENDRE'}
            title={<span className="text-2xl font-medium leading-tight">{event.title}</span>}
            description=""
          />
          <EventStatusBadge status={event.status} size="md" />
        </div>
        <p className="text-sm text-muted-foreground mb-1">
          {event.dateLabel || 'Date à définir'}
          {event.location ? ` · ${event.location}` : ''}
        </p>

        <EventHubSpaces event={event} />

        <div className="flex gap-2 mt-8">
          {event.status !== 'archived' ? (
            <button
              type="button"
              disabled={actionBusy}
              onClick={() => void runArchive()}
              className="flex-1 py-3 text-xs border border-border rounded-xl text-muted-foreground"
            >
              Archiver
            </button>
          ) : (
            <button
              type="button"
              disabled={actionBusy}
              onClick={() => void runReactivate()}
              className="flex-1 py-3 text-xs border border-border rounded-xl"
            >
              Réactiver
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
