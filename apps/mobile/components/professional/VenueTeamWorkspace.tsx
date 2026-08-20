import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { EquipeWorkspace } from '@/components/team/EquipeWorkspace';
import { professionalApplicationService } from '@/services/professional-application.service';
import { spacing } from '@/constants/theme';

/**
 * Équipe établissement — réutilise EquipeWorkspace + event-team.service
 * sur le venueEventId réel du dossier professionnel.
 */
export function VenueTeamWorkspace() {
  const [eventId, setEventId] = useState<string | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [tick, setTick] = useState(0);

  const load = useCallback(async () => {
    try {
      setError(null);
      const app = await professionalApplicationService.myApplication();
      setEventId(app?.venueEventId ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Impossible de charger l'équipe.");
      setEventId(undefined);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setTick((t) => t + 1);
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

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} />}
    >
      <EquipeWorkspace
        key={`${eventId}-${tick}`}
        eventId={eventId}
        hideJourJLink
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
