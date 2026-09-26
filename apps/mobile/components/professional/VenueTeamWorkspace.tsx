import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useRouter } from 'expo-router';
import { RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { JourJView } from '@/components/event-hub/JourJView';
import { professionalApplicationService } from '@/services/professional-application.service';
import { getMyVenue } from '@/services/professional-venue.service';
import { fetchSecurityScanReport } from '@/services/event-team.service';
import { fetchScannerLiveStats } from '@/services/scanner.service';
import { useAuth } from '@/contexts/AuthContext';
import { spacing } from '@/constants/theme';

/**
 * Équipe établissement — cockpit Jour J (live · scanner · agents).
 */
export function VenueTeamWorkspace() {
  const router = useRouter();
  const { user } = useAuth();
  const [eventId, setEventId] = useState<string | null | undefined>(undefined);
  const [eventTitle, setEventTitle] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const reportQuery = useQuery({
    queryKey: ['security-scan-report', eventId],
    queryFn: () => fetchSecurityScanReport(eventId!),
    enabled: !!eventId,
    refetchInterval: 10_000,
  });

  const statsQuery = useQuery({
    queryKey: ['scanner-live-stats', eventId],
    queryFn: () => fetchScannerLiveStats(eventId!),
    enabled: !!eventId,
    refetchInterval: 10_000,
  });

  const load = useCallback(async () => {
    if (!user?.id) return;
    try {
      setError(null);
      const app = await professionalApplicationService.myApplication();
      const id = app?.venueEventId ?? null;
      setEventId(id);
      if (id) {
        const v = await getMyVenue(user.id, id);
        setEventTitle(v?.title);
      } else {
        setEventTitle(undefined);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Impossible de charger l'équipe.");
      setEventId(undefined);
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function onRefresh() {
    setRefreshing(true);
    await load();
    await Promise.all([reportQuery.refetch(), statsQuery.refetch()]);
    setRefreshing(false);
  }

  if (eventId === undefined && !error) {
    return <LoadingState message="Chargement de l'équipe…" />;
  }

  if (error) {
    return (
      <EmptyState
        icon="alert-circle"
        title="Impossible de charger l'équipe"
        description={error}
        actionLabel="Réessayer"
        onAction={() => void load()}
      />
    );
  }

  if (!eventId) {
    return (
      <EmptyState
        icon="people-circle"
        title="Aucun établissement"
        description="Créez d'abord votre établissement pour gérer une équipe."
      />
    );
  }

  const report = reportQuery.data;
  const stats = statsQuery.data;

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} />}
    >
      <JourJView
        eventId={eventId}
        eventTitle={eventTitle}
        entered={stats?.todayValidated ?? report?.validated ?? 0}
        denied={stats?.todayDenied ?? report?.denied ?? 0}
        agents={report?.agents ?? 0}
        scannersOn={report?.enabled ?? 0}
        onOpenScanner={() =>
          router.push('/(tabs)/compte/professionnel/etablissement/scanner' as never)
        }
        onRefresh={() => void onRefresh()}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.md,
    paddingBottom: 64,
  },
});
