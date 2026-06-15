import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, UserPlus, Send, BarChart3, Coins } from 'lucide-react';
import {
  lovableEventHub,
  lovableEventInviterAnalytics,
  lovableEventInviterDistribute,
  lovableEventInviterGuests,
  lovableEventInviterPricing,
  LOVABLE_ROUTES,
} from '@/lib/constants';
import { PageHeader } from '@/components/lovable/PageHeader';
import { EventSpaceTabs } from '@/components/lovable/EventSpaceTabs';
import { InviterWorkflowStrip } from '@/components/lovable/InviterWorkflowStrip';
import { Stat } from '@/components/lovable/Stat';
import { INVITER_ENGINE_COPY } from '@/integration/lovable/product-copy';
import { useInviterAnalytics, useInviterGuests } from '@/hooks/useInviter';
import { assertInviterUniverse } from '@/features/engines/inviter.engine';
import { OrganizerEventShell } from '@/components/lovable/OrganizerEventShell';
import { AsyncSection } from '@/components/lovable/PageGates';
import { LoadingCard } from '@/components/lovable/ui-states';

export default function InviterHubPage() {
  return (
    <OrganizerEventShell location="INVITER">
      {({ eventId, event }) => {
        try {
          assertInviterUniverse(event.universe);
        } catch {
          return <Navigate to={lovableEventHub(eventId)} replace />;
        }

        return <InviterHubContent eventId={eventId} event={event} />;
      }}
    </OrganizerEventShell>
  );
}

function InviterHubContent({
  eventId,
  event,
}: {
  eventId: string;
  event: { universe: string; title?: string };
}) {
  const { data: guests = [], isBlocking, isError, error, refetch } = useInviterGuests(eventId);
  const { data: analytics } = useInviterAnalytics(eventId);

  const a = analytics ?? {
    created: 0,
    sent: 0,
    opened: 0,
    claimed: 0,
    used: 0,
    attendanceRate: 0,
  };

  return (
    <div className="px-6">
      <Link
        to={lovableEventHub(eventId)}
        className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4"
      >
        <ArrowLeft className="size-3" />
        Hub expérience
      </Link>

      <div className="mb-4">
        <EventSpaceTabs universe={event.universe as 'inviter'} />
      </div>

      <PageHeader
        eyebrow={INVITER_ENGINE_COPY.title}
        title={
          <>
            Accès
            <br />
            <span className="font-serif italic">privés.</span>
          </>
        }
        description={INVITER_ENGINE_COPY.subtitle}
      />

      <InviterWorkflowStrip currentStep={3} />

      <AsyncSection
        isLoading={isBlocking}
        isError={isError}
        error={error}
        onRetry={() => void refetch()}
        skeleton={
          <div className="grid grid-cols-3 gap-2 mb-6">
            <LoadingCard />
            <LoadingCard />
            <LoadingCard />
          </div>
        }
      >
        <div className="grid grid-cols-3 gap-2 mb-6">
          <Stat label="Créés" value={String(a.created)} />
          <Stat label="Envoyés" value={String(a.sent)} />
          <Stat label="Réclamés" value={String(a.claimed)} />
        </div>
      </AsyncSection>

      <p className="text-xs text-muted-foreground mb-4 p-3 border border-border rounded-lg bg-surface">
        {INVITER_ENGINE_COPY.noAccount}
      </p>

      <div className="space-y-2">
        <HubLink
          to={lovableEventInviterGuests(eventId)}
          icon={<UserPlus className="size-4" />}
          title="Gérer les invités"
          description={`${guests.length} invités · nom, téléphone, type d’accès`}
        />
        <HubLink
          to={lovableEventInviterDistribute(eventId)}
          icon={<Send className="size-4" />}
          title="Distribuer"
          description="WhatsApp · Email · ou les deux"
        />
        <HubLink
          to={lovableEventInviterPricing(eventId)}
          icon={<Coins className="size-4" />}
          title="Tarification"
          description="Paliers officiels · devis serveur"
        />
        <HubLink
          to={lovableEventInviterAnalytics(eventId)}
          icon={<BarChart3 className="size-4" />}
          title="Analytics INVITER"
          description={`Présence ${a.attendanceRate}%`}
        />
        <HubLink
          to={`${LOVABLE_ROUTES.parcours}?univers=inviter&event=${eventId}`}
          icon={<ArrowUpRight className="size-4" />}
          title="Parcours détaillé"
          description="Étapes opérationnelles"
        />
      </div>

      <p className="mt-6 text-[10px] font-mono tracking-widest text-muted-foreground text-center">
        {INVITER_ENGINE_COPY.security}
      </p>
    </div>
  );
}

function HubLink({
  to,
  icon,
  title,
  description,
}: {
  to: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link
      to={to}
      className="flex items-center gap-4 p-4 rounded-xl bg-surface border border-border hover:border-border-strong transition"
    >
      <span className="text-muted-foreground">{icon}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-[10px] text-muted-foreground mt-0.5">{description}</p>
      </div>
      <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}
