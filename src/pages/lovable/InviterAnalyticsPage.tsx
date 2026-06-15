import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { lovableEventInviter } from '@/lib/constants';
import { PageHeader } from '@/components/lovable/PageHeader';
import { Stat } from '@/components/lovable/Stat';
import { InviterWorkflowStrip } from '@/components/lovable/InviterWorkflowStrip';
import { useInviterAnalytics } from '@/hooks/useInviter';
import { OrganizerEventShell } from '@/components/lovable/OrganizerEventShell';
import { AsyncSection } from '@/components/lovable/PageGates';
import { LoadingCard } from '@/components/lovable/ui-states';

const EMPTY_ANALYTICS = {
  created: 0,
  sent: 0,
  opened: 0,
  claimed: 0,
  used: 0,
  attendanceRate: 0,
};

export default function InviterAnalyticsPage() {
  return (
    <OrganizerEventShell location="Analytics INVITER">
      {({ eventId, event }) => {
        if (event.universe !== 'inviter') {
          return <Navigate to={lovableEventInviter(eventId)} replace />;
        }
        return <InviterAnalyticsContent eventId={eventId} />;
      }}
    </OrganizerEventShell>
  );
}

function InviterAnalyticsContent({ eventId }: { eventId: string }) {
  const { data: a, isBlocking, isError, error, refetch } = useInviterAnalytics(eventId);
  const stats = a ?? EMPTY_ANALYTICS;

  return (
    <div className="px-6">
      <Link
        to={lovableEventInviter(eventId)}
        className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4"
      >
        <ArrowLeft className="size-3" />
        INVITER
      </Link>

      <PageHeader
        eyebrow="Analyser"
        title={
          <>
            Statistiques
            <br />
            <span className="font-serif italic">d’accès.</span>
          </>
        }
        description="Invitations créées, envoyées, ouvertes, réclamées, utilisées."
      />

      <InviterWorkflowStrip currentStep={6} compact />

      <AsyncSection
        isLoading={isBlocking}
        isError={isError}
        error={error}
        onRetry={() => void refetch()}
        skeleton={
          <div className="grid grid-cols-2 gap-3 mt-4">
            <LoadingCard />
            <LoadingCard />
            <LoadingCard />
            <LoadingCard />
          </div>
        }
      >
        <div className="grid grid-cols-2 gap-3 mt-4">
          <Stat label="Créées" value={String(stats.created)} />
          <Stat label="Envoyées" value={String(stats.sent)} />
          <Stat label="Ouvertes" value={String(stats.opened)} />
          <Stat label="Réclamées" value={String(stats.claimed)} />
          <Stat label="Utilisées (scan)" value={String(stats.used)} />
          <Stat label="Taux de présence" value={`${stats.attendanceRate}%`} />
        </div>
      </AsyncSection>

      <p className="text-xs text-muted-foreground mt-6 p-4 bg-surface border border-border rounded-xl">
        Chaque accès possède un lien et un QR uniques. Un scan = une validation horodatée — pas de
        doublon accepté au contrôle.
      </p>
    </div>
  );
}
