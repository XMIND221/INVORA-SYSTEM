import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { HubActionGrid } from '@/components/event-hub/HubActionGrid';
import { SmartHubPanel } from '@/components/event-hub/SmartHubPanel';
import { CinematicEventHero } from '@/components/experience-hub/CinematicEventHero';
import { TrustActivityStrip } from '@/components/experience-hub/TrustActivityStrip';
import { FadeInView } from '@/components/public/landing/FadeInView';
import { FLOW_MOTION } from '@/design/motion-system';
import { EventOsScreen } from '@/components/Screen';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { OfflineState } from '@/components/states/OfflineState';
import { useExperienceHub } from '@/hooks/useExperienceHub';
import { buildSmartHubMission } from '@/lib/card-mission-copy';
import { computeEventHubOs } from '@/lib/event-hub-os';
import { computeSmartHubState } from '@/lib/smart-hub-engine';
import { buildTrustSignals } from '@/lib/trust-layer';
import { formatUserError, isOfflineError } from '@/lib/user-error';

export default function ExperienceHubScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const hub = useExperienceHub(id);

  const trustSignals = useMemo(
    () =>
      buildTrustSignals({
        activity: hub.activity,
        scanner: hub.scanner,
        inviter: hub.inviter,
        lastUpdatedAt: hub.activity.find((a) => a.label === 'Mise à jour')?.at,
        lastDistributionAt:
          hub.inviter && hub.inviter.sent > 0
            ? hub.activity.find((a) => a.kind === 'invitation')?.at
            : undefined,
      }),
    [hub],
  );

  const os = useMemo(() => {
    if (!hub.event) return null;
    return computeEventHubOs({
      event: hub.event,
      startsAt: hub.event.startsAt,
      inviter: hub.inviter,
      vendre: hub.vendre,
      scanner: hub.scanner,
      teamStaff: hub.team?.totalStaff ?? 0,
    });
  }, [hub.event, hub.inviter, hub.vendre, hub.scanner, hub.team]);

  const smart = useMemo(() => {
    if (!hub.event) return null;
    return computeSmartHubState({
      event: hub.event,
      startsAt: hub.event.startsAt,
      inviter: hub.inviter,
      vendre: hub.vendre,
      scanner: hub.scanner,
      teamStaff: hub.team?.totalStaff ?? 0,
    });
  }, [hub.event, hub.inviter, hub.vendre, hub.scanner, hub.team]);

  const mission = useMemo(() => {
    if (!hub.event || !smart) return null;
    return buildSmartHubMission(smart, hub.event);
  }, [hub.event, smart]);

  const handlePrimaryAction = useCallback(() => {
    if (!smart || !hub.event) return;
    const { primaryAction } = smart;
    if (primaryAction.kind === 'tab_scanner') {
      router.push('/(tabs)/scanner');
      return;
    }
    router.push(`/(tabs)/evenements/${hub.event.id}/${primaryAction.route}` as never);
  }, [smart, hub.event, router]);

  if (hub.isLoading) {
    return (
      <EventOsScreen noPad>
        <LoadingState skeleton count={2} />
      </EventOsScreen>
    );
  }

  if (hub.isError) {
    return (
      <EventOsScreen noPad>
        {isOfflineError(hub.error) ? (
          <OfflineState onRetry={() => hub.refetch()} />
        ) : (
          <ErrorState
            message={formatUserError(hub.error, 'events')}
            onRetry={() => hub.refetch()}
          />
        )}
      </EventOsScreen>
    );
  }

  const event = hub.event;
  if (!event || !os || !smart || !mission) {
    return (
      <EventOsScreen noPad>
        <EmptyState
          icon="calendar-outline"
          title="Expérience introuvable"
          actionLabel="Retour"
          onAction={() => router.push('/(tabs)/evenements')}
        />
      </EventOsScreen>
    );
  }

  const accent = smart.universe === 'inviter' ? '#D4AF37' : '#3B82F6';
  const showTrust = os.phase === 'event_day';

  return (
    <EventOsScreen noPad>
      <FadeInView preset={FLOW_MOTION.hub}>
        <CinematicEventHero
          event={event}
          startsAt={event.startsAt}
          onSettings={() => router.push(`/(tabs)/evenements/${event.id}/parametres` as never)}
        />

        <View style={styles.body}>
          <SmartHubPanel
            universe={smart.universe}
            journeyLabel={smart.journeyLabel}
            mission={mission}
            accent={accent}
            onPrimaryAction={handlePrimaryAction}
            blockageMessage={os.blockage?.message}
          />

          <HubActionGrid
            eventId={event.id}
            universe={smart.universe}
            phase={os.phase}
            accent={accent}
          />

          {showTrust ? <TrustActivityStrip signals={trustSignals.slice(0, 2)} /> : null}
        </View>
      </FadeInView>
    </EventOsScreen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20 },
});
