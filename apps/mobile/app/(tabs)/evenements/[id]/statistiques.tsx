import { useLocalSearchParams } from 'expo-router';

import { EventAutomationBanner } from '@/components/event-os/EventAutomationBanner';

import { EventHealthCard } from '@/components/event-os/EventHealthCard';

import { EventInsightsPanel } from '@/components/event-os/EventInsightsPanel';

import { EventTimeline } from '@/components/event-os/EventTimeline';

import { SmartDistributionPanel } from '@/components/event-os/SmartDistributionPanel';

import { HubModuleSummary } from '@/components/event-hub/HubModuleSummary';
import { HubKpiGrid } from '@/components/experience-hub/HubKpiGrid';

import { HubModuleShell } from '@/components/experience-hub/HubModuleShell';

import { HubScreenLayout } from '@/components/experience-hub/HubScreenLayout';

import { HubStatPair, HubStatRow } from '@/components/experience-hub/HubStatPair';

import { useEventIntelligence } from '@/hooks/useEventIntelligence';

import { useExperienceHub } from '@/hooks/useExperienceHub';

import { formatFcfa } from '@/lib/format-fcfa';
import { buildMissionCardContent } from '@/lib/card-mission-copy';



/** Statistiques & Event OS — analytics détaillés hors de l'aperçu hub */

export default function ExperienceStatistiquesScreen() {

  const { id } = useLocalSearchParams<{ id: string }>();

  const hub = useExperienceHub(id);

  const intel = useEventIntelligence(hub);

  const event = hub.event;

  const universe = event?.universe === 'vendre' ? 'vendre' : 'inviter';

  const eventId = String(id ?? '');

  const mission = event ? buildMissionCardContent(event) : null;

  return (

    <HubScreenLayout

      eventId={eventId}

      activeId="stats"

      universe={universe}

      title="Statistiques"

      subtitle="Analytics & Event OS"

      eventTitle={event?.title ?? '…'}

      coverUrl={event?.coverUrl}

      isLoading={hub.isLoading}

      isError={hub.isError || !event}

      error={hub.error}

      onRetry={() => void hub.refetch()}

    >

      {event ? (

        <>

          {mission ? (
            <HubModuleSummary
              headline={
                universe === 'inviter'
                  ? `Bilan invités · ${mission.progressLine}`
                  : `Bilan ventes · ${mission.progressLine}`
              }
              hint={mission.nextStepHint}
              stats={
                universe === 'vendre' && hub.kpis
                  ? [
                      { label: 'Entrées scannées', value: String(hub.kpis.scans) },
                      { label: 'Revenus', value: formatFcfa(hub.kpis.revenueFcfa) },
                    ]
                  : hub.kpis
                    ? [
                        { label: 'Invitations', value: String(hub.kpis.invitations) },
                        { label: 'Entrées', value: String(hub.kpis.scans) },
                      ]
                    : []
              }
            />
          ) : null}

          {intel.health ? <EventHealthCard health={intel.health} /> : null}



          <EventAutomationBanner items={intel.automation} />



          <EventInsightsPanel insights={intel.insights} />



          <SmartDistributionPanel

            channels={intel.distribution}

            eventTitle={event.title}

            eventId={event.id}

            slug={event.slug}

            universe={universe}

          />



          <EventTimeline entries={intel.timeline} />



          <HubModuleShell

            title="Vue d'ensemble"

            subtitle="Temps réel"

            isLoading={hub.queries.finance.isLoading && !hub.kpis}

            isError={hub.queries.finance.isError}

            error={hub.queries.finance.error}

            onRetry={() => void hub.queries.finance.refetch()}

            isEmpty={!hub.kpis}

            emptyTitle="KPI indisponibles"

          >

            {hub.kpis ? <HubKpiGrid kpis={hub.kpis} universe={universe} /> : null}

          </HubModuleShell>



          {hub.scanner ? (

            <HubModuleShell title="Scanner" isEmpty={false}>

              <HubStatRow>

                <HubStatPair label="Aujourd'hui" value={String(hub.scanner.scansToday)} />

                <HubStatPair label="Validés" value={String(hub.scanner.validated)} />

                <HubStatPair label="Refusés" value={String(hub.scanner.denied)} />

              </HubStatRow>

            </HubModuleShell>

          ) : null}



          {universe === 'vendre' && hub.finance ? (

            <HubModuleShell title="Revenus" isEmpty={false}>

              <HubStatRow>

                <HubStatPair label="Revenus" value={formatFcfa(hub.finance.revenueFcfa)} />

                <HubStatPair label="Commission INVORA" value={formatFcfa(hub.finance.invoraCommissionFcfa)} />

                <HubStatPair label="Comm. partenaires" value={formatFcfa(hub.finance.partnerCommissionFcfa)} />

                <HubStatPair label="Solde dispo" value={formatFcfa(hub.finance.availableFcfa)} />

              </HubStatRow>

            </HubModuleShell>

          ) : null}



          {hub.partners ? (

            <HubModuleShell title="Partenaires" isEmpty={false}>

              <HubStatRow>

                <HubStatPair label="Actifs" value={String(hub.partners.activePartners)} />

                <HubStatPair label="Commissions" value={formatFcfa(hub.partners.commissionsFcfa)} />

              </HubStatRow>

            </HubModuleShell>

          ) : null}

        </>

      ) : null}

    </HubScreenLayout>

  );

}


