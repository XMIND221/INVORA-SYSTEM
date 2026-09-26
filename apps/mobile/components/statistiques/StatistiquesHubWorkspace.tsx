import { useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { StatBadge } from '@/components/invora/Primitives';
import { EmptyState } from '@/components/invora/States';
import { CreatePlusButton } from '@/components/ux/CreatePlusButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { InvoraPageHeader } from '@/components/ux/InvoraPageHeader';
import { useOrganizerEvents } from '@/hooks/useOrganizerEvents';
import { filterInviterEvents } from '@/lib/accueil-home';
import { openSuiviWorkspace } from '@/lib/mother-card-hub';
import type { OrganizerEventListItem } from '@/services/events.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/**
 * @deprecated Onglet Statistiques redirigé vers Invités · Suivi (`StatistiquesHubScreen`).
 * Conservé pour imports legacy éventuels — ne pas brancher de nouvelle UI ici.
 */
export function StatistiquesHubWorkspace() {
  useTheme();
  const router = useRouter();
  const {
    data: events,
    isLoading,
    isRefetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useOrganizerEvents();

  const inviterEvents = useMemo(() => filterInviterEvents(events ?? []), [events]);

  const totals = useMemo(() => {
    return inviterEvents.reduce(
      (acc, e) => ({
        sent: acc.sent + (e.analytics.invitationsSent ?? 0),
        claimed: acc.claimed + (e.analytics.invitationsAccepted ?? 0),
        scans: acc.scans + (e.analytics.scansDone ?? 0),
      }),
      { sent: 0, claimed: 0, scans: 0 },
    );
  }, [inviterEvents]);

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<OrganizerEventListItem>) => (
      <PressableClean
        style={[styles.row, index === inviterEvents.length - 1 && styles.rowLast]}
        onPress={() => openSuiviWorkspace(router, item.id)}
        pressedOpacity={0.92}
      >
        <View style={styles.rowBody}>
          <Text style={styles.rowTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.rowMeta}>
            {item.analytics.invitationsAccepted ?? 0} récupérées · {item.analytics.scansDone} présents
          </Text>
        </View>
        <InvoraIcon name="chevron-forward" size={16} color={colors.mutedForeground} />
      </PressableClean>
    ),
    [inviterEvents.length, router],
  );

  const keyExtractor = useCallback((item: OrganizerEventListItem) => item.id, []);

  const onEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const listHeader = (
    <View>
      <InvoraPageHeader
        eyebrow="Organisateur"
        title="Suivi"
        subtitle="Cartes récupérées et présences"
        warm
        brandActions={<CreatePlusButton />}
      />
      {!isLoading && inviterEvents.length > 0 ? (
        <>
          <View style={styles.kpiCard}>
            <StatBadge value={totals.sent} label="envoyées" accent="inviter" />
            <StatBadge value={totals.claimed} label="récupérées" />
            <StatBadge value={totals.scans} label="présents" />
          </View>
          <Text style={styles.sectionLabel}>Par événement</Text>
        </>
      ) : null}
    </View>
  );

  const listEmpty = isLoading ? (
    <Text style={styles.loading}>Chargement…</Text>
  ) : (
    <EmptyState
      title="Aucun suivi"
      hint="Les chiffres apparaissent après les premiers envois."
    />
  );

  return (
    <FlatList
      data={!isLoading && inviterEvents.length > 0 ? inviterEvents : []}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.body}
      ListHeaderComponent={listHeader}
      ListEmptyComponent={listEmpty}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.6}
      initialNumToRender={8}
      maxToRenderPerBatch={6}
      windowSize={5}
      removeClippedSubviews
      refreshControl={
        <RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} />
      }
    />
  );
}

const styles = createThemedStyles(() => ({
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl * 2,
    flexGrow: 1,
  },
  loading: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.mutedForeground,
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
  kpiCard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    marginBottom: spacing.md,
  },
  sectionLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderTopWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    gap: spacing.sm,
  },
  rowLast: {
    borderBottomWidth: 1,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    marginBottom: spacing.md,
  },
  rowBody: { flex: 1, minWidth: 0, gap: 2 },
  rowTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
  rowMeta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
}));
