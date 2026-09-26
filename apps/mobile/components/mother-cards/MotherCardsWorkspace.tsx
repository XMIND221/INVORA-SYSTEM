import { memo, useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MotherCardCollectionItem } from '@/components/mother-cards/MotherCardCollectionItem';
import { EventOsEmptyHero } from '@/components/eventos/EventOsEmptyHero';
import { EmptyState } from '@/components/invora/States';
import { CreatePlusButton } from '@/components/ux/CreatePlusButton';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraPageHeader } from '@/components/ux/InvoraPageHeader';
import { useAuth } from '@/contexts/AuthContext';
import { useCreateExperience } from '@/hooks/useCreateExperience';
import { useOrganizerEvents } from '@/hooks/useOrganizerEvents';
import { filterInviterEvents } from '@/lib/accueil-home';
import { pickActiveMotherCard } from '@/lib/mother-card-list-summary';
import type { OrganizerEventListItem } from '@/services/events.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type ListFilter = 'active' | 'draft' | 'all';

type ListRow =
  | { kind: 'featured'; event: OrganizerEventListItem }
  | { kind: 'card'; event: OrganizerEventListItem };

function sortEvents(events: OrganizerEventListItem[]) {
  const rank = (s: string) => {
    if (s === 'live') return 0;
    if (s === 'published') return 1;
    if (s === 'draft') return 2;
    return 3;
  };
  return [...events].sort((a, b) => rank(a.status) - rank(b.status));
}

function matchesFilter(event: OrganizerEventListItem, filter: ListFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'draft') return event.status === 'draft';
  return event.status !== 'draft';
}

export function MotherCardsWorkspace() {
  useTheme();
  const router = useRouter();
  const { session } = useAuth();
  const { goToCreate, creating } = useCreateExperience();
  const [filter, setFilter] = useState<ListFilter>('active');
  const {
    data: organizerEvents,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useOrganizerEvents();

  const organizerSpaceEvents = useMemo(
    () => filterInviterEvents(organizerEvents ?? []),
    [organizerEvents],
  );

  const { featured, rest } = useMemo(() => {
    const filtered = sortEvents(organizerSpaceEvents.filter((e) => matchesFilter(e, filter)));
    if (filter !== 'active' || filtered.length <= 1) {
      return { featured: null as OrganizerEventListItem | null, rest: filtered };
    }
    const hero = pickActiveMotherCard(filtered);
    if (!hero) return { featured: null as OrganizerEventListItem | null, rest: filtered };
    return {
      featured: hero,
      rest: filtered.filter((e) => e.id !== hero.id),
    };
  }, [organizerSpaceEvents, filter]);

  const rows = useMemo<ListRow[]>(() => {
    const out: ListRow[] = [];
    if (featured) out.push({ kind: 'featured', event: featured });
    for (const event of rest) out.push({ kind: 'card', event });
    return out;
  }, [featured, rest]);

  const totalCount = organizerSpaceEvents.length;

  const renderItem = useCallback(({ item }: ListRenderItemInfo<ListRow>) => {
    if (item.kind === 'featured') {
      return <MotherCardCollectionItem event={item.event} featured />;
    }
    return <MotherCardCollectionItem event={item.event} />;
  }, []);

  const keyExtractor = useCallback((item: ListRow) => `${item.kind}-${item.event.id}`, []);

  const onEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const listEmpty = !session ? (
    <EmptyState
      title="Connectez-vous"
      hint="Vos événements apparaissent ici."
      action={
        <CtaButton label="Se connecter" onPress={() => router.push('/auth/enter')} variant="primary" />
      }
    />
  ) : isLoading ? (
    <Text style={styles.loading}>Chargement…</Text>
  ) : isError ? (
    <EmptyState
      title="Impossible de charger"
      hint={error instanceof Error ? error.message : 'Vérifiez votre connexion.'}
      action={
        <CtaButton label="Réessayer" onPress={() => void refetch()} variant="secondary" />
      }
    />
  ) : (
    <EventOsEmptyHero onCreate={() => void goToCreate()} creating={creating} />
  );

  return (
    <View style={styles.shell}>
      <View style={styles.header}>
        <InvoraPageHeader
          eyebrow="Collection"
          title="Mes événements"
          subtitle={
            totalCount > 0
              ? `${totalCount} événement${totalCount > 1 ? 's' : ''} — ouvrez le hub pour piloter.`
              : 'Créez votre première invitation.'
          }
          warm
          brandActions={<CreatePlusButton />}
        />

        {totalCount > 0 ? (
          <View style={styles.filters}>
            <FilterChip label="En cours" active={filter === 'active'} onPress={() => setFilter('active')} />
            <FilterChip label="Brouillons" active={filter === 'draft'} onPress={() => setFilter('draft')} />
            <FilterChip label="Tous" active={filter === 'all'} onPress={() => setFilter('all')} />
          </View>
        ) : null}
      </View>

      <FlatList
        data={session && !isLoading && !isError && rows.length > 0 ? rows : []}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.6}
        initialNumToRender={3}
        maxToRenderPerBatch={3}
        windowSize={4}
        updateCellsBatchingPeriod={50}
        removeClippedSubviews
        ListEmptyComponent={listEmpty}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={colors.foreground}
          />
        }
      />
    </View>
  );
}

const FilterChip = memo(function FilterChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.filterChip, active && styles.filterChipActive]}
    >
      <Text style={[styles.filterText, active && styles.filterTextActive]}>{label}</Text>
    </Pressable>
  );
});

const styles = createThemedStyles(() => ({
  shell: { flex: 1 },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  filters: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  filterChipActive: {
    borderColor: 'transparent',
    backgroundColor: colors.gold,
  },
  filterText: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  filterTextActive: {
    fontFamily: fonts.sansSemiBold,
    color: colors.background,
  },
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    flexGrow: 1,
  },
  loading: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
}));
