import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { AgendaEventForm } from '@/components/visitor/AgendaEventForm';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { useCalendar } from '@/hooks/useCalendar';
import type { CreateCalendarEventInput } from '@/lib/calendar-types';
import { spacing } from '@/constants/theme';

const AGENDA_INDEX = '/(tabs)/compte/agenda' as Href;

export default function AgendaEventEditScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id } = useLocalSearchParams<{ id: string }>();
  const eventId = typeof id === 'string' ? id : Array.isArray(id) ? id[0] : '';
  const { getEvent, updateEvent, updating, userId } = useCalendar();

  const detailQuery = useQuery({
    queryKey: ['calendar', 'detail', userId, eventId],
    queryFn: () => getEvent(eventId),
    enabled: !!userId && !!eventId,
  });

  async function handleSubmit(input: CreateCalendarEventInput) {
    await updateEvent(eventId, input);
    await queryClient.invalidateQueries({ queryKey: ['calendar', 'detail', userId, eventId] });
    router.replace(`/(tabs)/compte/agenda/${eventId}` as Href);
  }

  return (
    <MobileShell
      header={
        <ScreenHeader
          back={(eventId ? `/(tabs)/compte/agenda/${eventId}` : AGENDA_INDEX) as Href}
          eyebrow="Agenda"
          title="Modifier"
        />
      }
      scroll
    >
      <View style={styles.pad}>
        {!eventId ? (
          <ErrorState message="Identifiant d’événement manquant." />
        ) : detailQuery.isLoading ? (
          <LoadingState message="Chargement…" />
        ) : detailQuery.error ? (
          <ErrorState
            message={
              detailQuery.error instanceof Error
                ? detailQuery.error.message
                : 'Impossible de charger cet événement.'
            }
            onRetry={() => void detailQuery.refetch()}
          />
        ) : !detailQuery.data ? (
          <EmptyState
            icon="calendar"
            title="Événement introuvable"
            description="Il a peut‑être été supprimé."
            actionLabel="Retour à l’agenda"
            onAction={() => router.replace(AGENDA_INDEX)}
          />
        ) : (
          <AgendaEventForm
            key={detailQuery.data.id}
            mode="edit"
            initialEvent={detailQuery.data}
            submitting={updating}
            onSubmit={handleSubmit}
            submitLabel="Enregistrer"
          />
        )}
      </View>
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  pad: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
});
