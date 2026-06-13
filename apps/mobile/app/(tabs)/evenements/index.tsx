import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EventOsEmptyHero } from '@/components/eventos/EventOsEmptyHero';
import { EventOsFilterChips, EventOsSortRow } from '@/components/eventos/EventOsFilterChips';
import { EventOsMotherCardItem } from '@/components/eventos/EventOsMotherCardItem';
import { EventOsPageHeader } from '@/components/eventos/EventOsPageHeader';
import { EventOsSearchBar } from '@/components/eventos/EventOsSearchBar';
import { EventOsScreen } from '@/components/Screen';
import { PressableClean } from '@/components/PressableClean';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { OfflineState } from '@/components/states/OfflineState';
import { useCreateExperience } from '@/hooks/useCreateExperience';
import { useOrganizerEvents } from '@/hooks/useOrganizerEvents';
import {
  EXPERIENCE_FILTERS,
  MOTHER_CARD_SORTS,
  filterOrganizerEvents,
  sortOrganizerEvents,
  type ExperienceFilterKey,
  type MotherCardSortKey,
} from '@/lib/experience-filters';
import { openMotherCardHub } from '@/lib/mother-card-hub';
import { formatUserError, isOfflineError } from '@/lib/user-error';
import { colors, fonts, radius, spacing } from '@/constants/theme';

export default function ExperiencesListScreen() {
  const router = useRouter();
  const { goToCreate, creating } = useCreateExperience();
  const { data, isLoading, isError, error, refetch } = useOrganizerEvents();
  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch]),
  );
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ExperienceFilterKey>('all');
  const [sort, setSort] = useState<MotherCardSortKey>('recent');
  const events = data ?? [];
  const filtered = useMemo(() => {
    const list = filterOrganizerEvents(events, filter, search);
    return sortOrganizerEvents(list, sort);
  }, [events, filter, search, sort]);

  return (
    <EventOsScreen>
      <EventOsPageHeader
        eyebrow="Bibliothèque"
        title="Mother Cards"
        action={
          <PressableClean style={styles.createBtn} onPress={() => void goToCreate()} disabled={creating}>
            <Ionicons name="add" size={18} color={colors.primaryForeground} />
          </PressableClean>
        }
      />

      {isLoading ? <LoadingState skeleton count={3} /> : null}

      {isError ? (
        isOfflineError(error) ? (
          <OfflineState onRetry={() => void refetch()} />
        ) : (
          <ErrorState message={formatUserError(error, 'events')} onRetry={() => void refetch()} />
        )
      ) : null}

      {!isLoading && !isError && events.length === 0 ? (
        <EventOsEmptyHero onCreate={() => void goToCreate()} creating={creating} />
      ) : null}

      {!isLoading && !isError && events.length > 0 ? (
        <>
          <EventOsSearchBar
            value={search}
            onChangeText={setSearch}
            placeholder="Rechercher un événement, ville…"
          />

          <EventOsFilterChips items={EXPERIENCE_FILTERS} value={filter} onChange={setFilter} />

          <EventOsSortRow
            items={MOTHER_CARD_SORTS}
            value={sort}
            onChange={setSort}
            countLabel={`${filtered.length} événement${filtered.length > 1 ? 's' : ''}`}
          />

          {filtered.length === 0 ? (
            <View style={styles.emptyFilter}>
              <Text style={styles.emptyTitle}>Aucun résultat</Text>
              <Text style={styles.emptyHint}>Essayez un autre filtre ou créez un nouvel événement.</Text>
            </View>
          ) : (
            filtered.map((event) => (
              <EventOsMotherCardItem
                key={event.id}
                event={event}
                onPress={() => openMotherCardHub(router, event.id)}
              />
            ))
          )}
        </>
      ) : null}
    </EventOsScreen>
  );
}

const styles = StyleSheet.create({
  createBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.foreground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyFilter: {
    marginTop: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    backgroundColor: `${colors.surface2}80`,
    alignItems: 'center',
  },
  emptyTitle: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.foreground },
  emptyHint: {
    marginTop: 4,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
});
