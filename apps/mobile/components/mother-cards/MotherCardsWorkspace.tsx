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
import { EventFeaturedCard, EventRowCard } from '@/components/mother-cards/EventCollectionCards';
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
import { CardBrandWatermark } from '@/components/ux/CardBrandWatermark';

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
  const counts = useMemo(() => {
    let active = 0;
    let draft = 0;
    let sent = 0;
    let opened = 0;
    for (const e of organizerSpaceEvents) {
      if (e.status === 'draft') draft += 1;
      else active += 1;
      sent += e.analytics.invitationsSent ?? 0;
      opened += e.analytics.invitationsAccepted ?? 0;
    }
    return { active, draft, sent, opened };
  }, [organizerSpaceEvents]);

  const renderItem = useCallback(({ item }: ListRenderItemInfo<ListRow>) => {
    if (item.kind === 'featured') return <EventFeaturedCard event={item.event} />;
    return <EventRowCard event={item.event} />;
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

  const listHeader = (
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
          <>
            <View style={styles.summary}>
              <CardBrandWatermark />
              <Summary value={totalCount} label="Événements" />
              <View style={styles.summaryDiv} />
              <Summary value={counts.sent} label="Invitations" />
              <View style={styles.summaryDiv} />
              <Summary value={counts.opened} label="Ouvertes" />
            </View>
            <View style={styles.filters}>
              <FilterChip label="En cours" count={counts.active} active={filter === 'active'} onPress={() => setFilter('active')} />
              <FilterChip label="Brouillons" count={counts.draft} active={filter === 'draft'} onPress={() => setFilter('draft')} />
              <FilterChip label="Tous" count={totalCount} active={filter === 'all'} onPress={() => setFilter('all')} />
            </View>
          </>
        ) : null}
      </View>
  );

  return (
    <View style={styles.shell}>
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
        ListHeaderComponent={listHeader}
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

function Summary({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.summaryCell}>
      <Text style={styles.summaryValue}>{value.toLocaleString('fr-FR')}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

const FilterChip = memo(function FilterChip({
  label,
  count,
  active,
  onPress,
}: {
  label: string;
  count: number;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.filterChip, active && styles.filterChipActive]}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
    >
      <Text style={[styles.filterText, active && styles.filterTextActive]}>{label}</Text>
      <Text style={[styles.filterCount, active && styles.filterCountActive]}>{count}</Text>
    </Pressable>
  );
});

const styles = createThemedStyles(() => ({
  shell: { flex: 1 },
  header: {
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  summary: {
    overflow: 'hidden',
    flexDirection: 'row',
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceInverse,
  },
  summaryCell: { flex: 1, gap: 2 },
  summaryValue: { fontFamily: fonts.displaySemiBold, fontSize: 22, color: colors.textOnInverse },
  summaryLabel: { fontFamily: fonts.sans, fontSize: 11, color: colors.textOnInverse, opacity: 0.6 },
  summaryDiv: { width: 1, marginHorizontal: spacing.sm, backgroundColor: 'rgba(128,128,128,0.3)' },
  filters: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceInteractive,
  },
  filterChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: radius.pill,
  },
  filterChipActive: { backgroundColor: colors.surface },
  filterText: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textSecondary },
  filterTextActive: { fontFamily: fonts.sansSemiBold, color: colors.textPrimary },
  filterCount: {
    minWidth: 20,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 8,
    overflow: 'hidden',
    textAlign: 'center',
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    color: colors.textMuted,
    backgroundColor: colors.surface,
  },
  filterCountActive: { color: colors.textOnAccent, backgroundColor: colors.accent },
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: 0,
    paddingBottom: 110,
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
