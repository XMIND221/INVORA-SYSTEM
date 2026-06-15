import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { lovableEventVendre, LOVABLE_ROUTES } from '@/lib/constants';
import { PageHeader } from '@/components/lovable/PageHeader';
import { Stat } from '@/components/lovable/Stat';
import { VendreWorkflowStrip } from '@/components/lovable/VendreWorkflowStrip';
import { useVendreAnalytics } from '@/hooks/useVendreAnalytics';
import { OrganizerEventShell } from '@/components/lovable/OrganizerEventShell';
import { AsyncSection } from '@/components/lovable/PageGates';
import { LoadingCard } from '@/components/lovable/ui-states';

export default function VendreAnalyticsPage() {
  return (
    <OrganizerEventShell location="Analytics VENDRE">
      {({ eventId, event }) => {
        if (event.universe !== 'vendre') {
          return <Navigate to={lovableEventVendre(eventId)} replace />;
        }
        return <VendreAnalyticsContent eventId={eventId} />;
      }}
    </OrganizerEventShell>
  );
}

function VendreAnalyticsContent({ eventId }: { eventId: string }) {
  const { data: a, isBlocking, isError, error, refetch } = useVendreAnalytics(eventId);
  const fmt = (n: number) => new Intl.NumberFormat('fr-FR').format(n);

  return (
    <div className="px-6">
      <Link
        to={lovableEventVendre(eventId)}
        className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4"
      >
        <ArrowLeft className="size-3" />
        VENDRE
      </Link>

      <PageHeader
        eyebrow="Analyser"
        title={
          <>
            Performance
            <br />
            <span className="font-serif italic">billetterie.</span>
          </>
        }
      />

      <VendreWorkflowStrip currentStep={7} compact />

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
        {a ? (
          <div className="grid grid-cols-2 gap-3 mt-4">
            <Stat label="Visites" value={String(a.pageViews)} />
            <Stat label="Ajouts panier" value={String(a.cartAdds)} />
            <Stat label="Achats" value={String(a.purchases)} />
            <Stat label="Conversion" value={`${a.conversionRate}%`} />
            <Stat label="Billets émis" value={String(a.ticketsSold)} />
            <Stat label="Billets scannés" value={String(a.ticketsUsed ?? 0)} />
            <Stat label="Remboursés" value={String(a.ticketsRefunded ?? 0)} />
            <Stat label="Présence" value={`${a.attendanceRate ?? 0}%`} />
            <Stat label="Chiffre d'affaires" value={`${fmt(a.grossRevenueFcfa)} F`} />
            <Stat label="Revenus orga" value={`${fmt(a.organizerRevenueFcfa)} F`} />
            <Stat label="Commission INVORA" value={`${fmt(a.invoraCommissionFcfa)} F`} />
          </div>
        ) : null}
      </AsyncSection>
    </div>
  );
}
