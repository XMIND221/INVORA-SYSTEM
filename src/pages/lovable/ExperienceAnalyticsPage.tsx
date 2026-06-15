import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { isQueryBlocking, useTimedQuery } from '@/hooks/useTimedQuery';
import { lovableEventHub, LOVABLE_ROUTES } from '@/lib/constants';
import { PageHeader } from '@/components/lovable/PageHeader';
import { RoleContextBar } from '@/components/lovable/RoleContextBar';
import { Stat } from '@/components/lovable/Stat';
import { EventStatusBadge } from '@/components/lovable/EventStatusBadge';
import { EventSpaceTabs } from '@/components/lovable/EventSpaceTabs';
import { gateLabel } from '@/features/engines/scanner.engine';
import {
  EXPERIENCE_ANALYTICS_VIEWS,
  VOCAB,
  type ExperienceAnalyticsView,
} from '@/integration/lovable/product-vocabulary';
import { useAuthReady } from '@/hooks/useAuthReady';
import { useOrganizerEventParam } from '@/hooks/useOrganizerEvent';
import { useInviterAnalytics } from '@/hooks/useInviter';
import { useVendreAnalytics } from '@/hooks/useVendreAnalytics';
import { useScannerAnalytics } from '@/hooks/useScannerData';
import { notificationService } from '@/services/notification.service';
import {
  EmptyState,
  LoadingPage,
  NetworkErrorState,
  NotFoundState,
  PermissionDeniedState,
} from '@/components/lovable/ui-states';
import type { ScannerGateCode } from '@/types/scanner';

function parseView(raw: string | null, universe: 'inviter' | 'vendre'): ExperienceAnalyticsView {
  if (raw === 'inviter' || raw === 'vendre' || raw === 'diffusion' || raw === 'scanner' || raw === 'global') {
    return raw;
  }
  return universe === 'inviter' ? 'inviter' : 'vendre';
}

export default function ExperienceAnalyticsPage() {
  const { authLoading } = useAuthReady();
  const { eventId, event, isLoading, isError, error, refetch } = useOrganizerEventParam();
  const [searchParams, setSearchParams] = useSearchParams();
  const view = parseView(searchParams.get('view'), event?.universe ?? 'vendre');

  const inviterQ = useInviterAnalytics(eventId);
  const vendreQ = useVendreAnalytics(eventId);
  const scannerQ = useScannerAnalytics(eventId);
  const diffusionQ = useTimedQuery({
    queryKey: ['diffusion-analytics', eventId],
    queryFn: () => notificationService.fetchAnalytics(eventId),
    enabled: !!eventId && view === 'diffusion',
  });

  if (!eventId) return <NotFoundState backTo={LOVABLE_ROUTES.evenements} />;

  if (authLoading) {
    return (
      <div className="pb-4">
        <RoleContextBar location={VOCAB.analyticsExperience} />
        <LoadingPage label="Connexion…" />
      </div>
    );
  }

  if (isLoading && !event) {
    return (
      <div className="pb-4">
        <RoleContextBar location={VOCAB.analyticsExperience} />
        <LoadingPage label="Chargement de l’expérience…" />
      </div>
    );
  }

  if (isError) {
    if (error?.message === 'forbidden') {
      return (
        <div className="pb-4">
          <PermissionDeniedState />
        </div>
      );
    }
    return <NetworkErrorState message={error?.message ?? 'Erreur'} onRetry={() => void refetch()} />;
  }

  if (!event) return <NotFoundState backTo={LOVABLE_ROUTES.evenements} />;

  const setView = (v: ExperienceAnalyticsView) => {
    setSearchParams(v === 'global' ? {} : { view: v }, { replace: true });
  };

  const tabs = EXPERIENCE_ANALYTICS_VIEWS.filter((t) => {
    if (t.key === 'inviter') return event.universe === 'inviter';
    if (t.key === 'vendre') return event.universe === 'vendre';
    return true;
  });

  const panelLoading =
    (view === 'inviter' && inviterQ.isBlocking) ||
    (view === 'vendre' && vendreQ.isBlocking) ||
    (view === 'scanner' && scannerQ.isBlocking) ||
    (view === 'diffusion' && isQueryBlocking(diffusionQ, !!eventId && view === 'diffusion'));

  return (
    <div className="pb-4">
      <RoleContextBar location={VOCAB.analyticsExperience} />
      <div className="px-6">
        <Link
          to={lovableEventHub(event.id)}
          className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4"
        >
          <ArrowLeft className="size-3" />
          {event.title}
        </Link>

        <EventSpaceTabs universe={event.universe} />

        <div className="flex items-center justify-between gap-2 mt-4 mb-2">
          <PageHeader
            eyebrow={VOCAB.analyticsExperience}
            title={
              <>
                Piloter
                <br />
                <span className="font-serif italic">en un coup d’œil.</span>
              </>
            }
            description="Une seule page — filtres par espace."
          />
          <EventStatusBadge status={event.status} size="md" />
        </div>

        <nav
          className="flex gap-1 overflow-x-auto pb-2 mb-4 -mx-1 px-1"
          aria-label="Filtres analytics"
        >
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setView(t.key)}
              className={`shrink-0 px-3 py-2 rounded-full text-[9px] uppercase tracking-[0.18em] border transition ${
                view === t.key
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-surface border-border text-muted-foreground'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {panelLoading ? (
          <LoadingPage label="Chargement des métriques…" />
        ) : (
          <AnalyticsPanel
            view={view}
            event={event}
            inviterQ={inviterQ}
            vendreQ={vendreQ}
            scannerQ={scannerQ}
            diffusionData={diffusionQ.data}
          />
        )}
      </div>
    </div>
  );
}

function AnalyticsPanel({
  view,
  event,
  inviterQ,
  vendreQ,
  scannerQ,
  diffusionData,
}: {
  view: ExperienceAnalyticsView;
  event: NonNullable<ReturnType<typeof useOrganizerEventParam>['event']>;
  inviterQ: ReturnType<typeof useInviterAnalytics>;
  vendreQ: ReturnType<typeof useVendreAnalytics>;
  scannerQ: ReturnType<typeof useScannerAnalytics>;
  diffusionData: { sent?: number; delivered?: number; opened?: number } | undefined;
}) {
  const a = event.analytics;
  const fmt = (n: number) => new Intl.NumberFormat('fr-FR').format(n);

  if (view === 'global') {
    const hasData = a.views > 0 || a.invitationsSent > 0 || a.ticketsSold > 0;
    if (!hasData) {
      return (
        <EmptyState
          title="Pas encore de données"
          description="Les métriques apparaîtront dès que l’expérience recevra du trafic."
          ctaLabel="Retour"
          ctaTo={lovableEventHub(event.id)}
        />
      );
    }
    return (
      <div className="grid grid-cols-2 gap-2">
        <Stat label="Vues" value={String(a.views)} />
        <Stat label="Invitations" value={String(a.invitationsSent)} />
        <Stat label="Réclamées" value={String(a.invitationsAccepted)} />
        <Stat label="Billets" value={String(a.ticketsSold)} />
        <Stat label="Scans" value={String(a.scansDone)} />
        <Stat label="Présence" value={`${a.attendanceRate}%`} />
      </div>
    );
  }

  if (view === 'inviter' && event.universe === 'inviter') {
    const inv = inviterQ.data;
    if (!inv) return <EmptyState title="INVITER" description="Aucune donnée invité." />;
    return (
      <div className="grid grid-cols-2 gap-2">
        <Stat label="Créées" value={String(inv.created)} />
        <Stat label="Envoyées" value={String(inv.sent)} />
        <Stat label="Ouvertes" value={String(inv.opened)} />
        <Stat label="Réclamées" value={String(inv.claimed)} />
        <Stat label="Scannées" value={String(inv.used)} />
        <Stat label="Présence" value={`${inv.attendanceRate}%`} />
      </div>
    );
  }

  if (view === 'vendre' && event.universe === 'vendre') {
    const v = vendreQ.data;
    if (!v) return <EmptyState title="VENDRE" description="Aucune donnée billetterie." />;
    return (
      <div className="grid grid-cols-2 gap-2">
        <Stat label="Visites" value={String(v.pageViews)} />
        <Stat label="Panier" value={String(v.cartAdds)} />
        <Stat label="Achats" value={String(v.purchases)} />
        <Stat label="Conversion" value={`${v.conversionRate}%`} />
        <Stat label="Billets" value={String(v.ticketsSold)} />
        <Stat label="CA" value={`${fmt(v.grossRevenueFcfa)} F`} />
      </div>
    );
  }

  if (view === 'scanner') {
    const s = scannerQ.data;
    if (!s) return <EmptyState title="Scanner" description="Aucun scan enregistré." />;
    const gates = Object.entries(s.scansByGate) as [ScannerGateCode, number][];
    return (
      <>
        <div className="grid grid-cols-2 gap-2 mb-4">
          <Stat label="Validés" value={String(s.validated)} />
          <Stat label="Refusés" value={String(s.denied)} />
          <Stat label="Temps moyen" value={`${(s.avgValidationMs / 1000).toFixed(1)}s`} />
          <Stat label="Pic" value={s.peakHour} />
        </div>
        <ul className="space-y-2">
          {gates
            .filter(([, n]) => n > 0)
            .map(([code, count]) => (
              <li
                key={code}
                className="flex justify-between p-3 bg-surface border border-border rounded-xl text-sm"
              >
                <span>{gateLabel(code)}</span>
                <span className="font-mono text-muted-foreground">{count}</span>
              </li>
            ))}
        </ul>
      </>
    );
  }

  if (view === 'diffusion') {
    const d = diffusionData;
    if (!d) {
      return (
        <EmptyState
          title="Diffusion"
          description="Les envois apparaîtront après distribution des accès ou billets."
        />
      );
    }
    return (
      <div className="grid grid-cols-2 gap-2">
        <Stat label="Envoyés" value={String(d.sent ?? 0)} />
        <Stat label="Délivrés" value={String(d.delivered ?? 0)} />
        <Stat label="Ouverts" value={String(d.opened ?? 0)} />
        <Stat label="Partenaires" value={String(event.metrics.partners)} />
      </div>
    );
  }

  return (
    <EmptyState
      title="Filtre indisponible"
      description="Choisissez une autre vue pour cette expérience."
      ctaLabel="Vue globale"
      ctaTo={lovableEventAnalytics(event.id)}
    />
  );
}
