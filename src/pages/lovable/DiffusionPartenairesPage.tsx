import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { lovableEventDiffusion, lovableEventHub } from '@/lib/constants';
import { PageHeader } from '@/components/lovable/PageHeader';
import { EventSpaceTabs } from '@/components/lovable/EventSpaceTabs';
import { PARTNER_ENGINE_COPY } from '@/integration/lovable/product-copy';
import { OrganizerEventShell } from '@/components/lovable/OrganizerEventShell';
import type { OrganizerEventRecord } from '@/hooks/useOrganizerEvent';

/** Partenaires sous DIFFUSION (ex-nav organisateur). */
export default function DiffusionPartenairesPage() {
  return (
    <OrganizerEventShell location="DIFFUSION · Partenaires">
      {({ eventId, event }) => (
        <DiffusionPartenairesContent eventId={eventId} event={event} />
      )}
    </OrganizerEventShell>
  );
}

function DiffusionPartenairesContent({
  eventId,
  event,
}: {
  eventId: string;
  event: OrganizerEventRecord;
}) {
  return (
    <div className="px-6">
        <Link
          to={lovableEventDiffusion(eventId)}
          className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4"
        >
          <ArrowLeft className="size-3" />
          DIFFUSION
        </Link>

        <EventSpaceTabs universe={event.universe} />

        <PageHeader
          eyebrow={event.title}
          title="Partenaires"
          description={PARTNER_ENGINE_COPY.organizerHint}
        />
        <div className="mt-4" />

        <p className="text-sm text-muted-foreground mt-6 p-4 bg-surface border border-border rounded-xl">
          Gérez les campagnes partenaires pour cette expérience depuis vos collaborations ou
          invitez des promoteurs via le moteur partenaire (inchangé).
        </p>

        <Link
          to={lovableEventHub(eventId)}
          className="block mt-6 text-center text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
        >
          Retour au hub expérience
        </Link>
    </div>
  );
}
