import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { lovableEventHub } from '@/lib/constants';
import { RoleContextBar } from '@/components/lovable/RoleContextBar';
import { OrganizerEventShell } from '@/components/lovable/OrganizerEventShell';
import { LoadingPage } from '@/components/lovable/ui-states';
import { SeatingPlanner, type PlannerConfig } from '@/modules/seating-plan';
import { useEventSeatingConfig } from '@/hooks/useEventSeatingConfig';

export default function EventSeatingPage() {
  return (
    <OrganizerEventShell location="Plan de salle" loadingLabel="Chargement du plan de salle…">
      {({ eventId }) => <EventSeatingContent eventId={eventId} />}
    </OrganizerEventShell>
  );
}

function EventSeatingContent({ eventId }: { eventId: string }) {
  const { saved, loading, save } = useEventSeatingConfig(eventId);

  if (loading) {
    return (
      <div className="px-6">
        <LoadingPage label="Chargement du plan…" />
      </div>
    );
  }

  return (
    <div
      className="flex flex-col"
      style={{ height: 'calc(100dvh - var(--hub-header-height, 8rem))' }}
    >
      <RoleContextBar location="Plan de salle" />
      <div className="px-6 pb-2">
        <Link
          to={lovableEventHub(eventId)}
          className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
        >
          <ArrowLeft className="size-3" />
          Expérience
        </Link>
      </div>
      <div className="min-h-0 flex-1">
        <SeatingPlanner
          key={eventId}
          initialConfig={saved ?? undefined}
          onConfigChange={(config: PlannerConfig) => save(config)}
        />
      </div>
    </div>
  );
}
