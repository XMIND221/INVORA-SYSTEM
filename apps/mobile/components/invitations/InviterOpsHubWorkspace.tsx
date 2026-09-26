import { useRouter, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { AccueilEventCard } from '@/components/accueil/AccueilEventCard';
import { PressableClean } from '@/components/PressableClean';
import { StatBadge } from '@/components/invora/Primitives';
import { EmptyState } from '@/components/invora/States';
import { CreatePlusButton } from '@/components/ux/CreatePlusButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { InvoraPageHeader } from '@/components/ux/InvoraPageHeader';
import { SegmentedControl } from '@/components/ux/SegmentedControl';
import { useOrganizerEvents } from '@/hooks/useOrganizerEvents';
import { filterInviterEvents } from '@/lib/accueil-home';
import { openSuiviWorkspace } from '@/lib/mother-card-hub';
import type { OrganizerEventListItem } from '@/services/events.service';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type HubMode = 'invites' | 'suivi';

function invitationsMeta(event: OrganizerEventListItem): string {
  const sent = event.analytics.invitationsSent ?? 0;
  const registered = event.metrics.accesses ?? 0;
  if (registered <= 0 && sent <= 0) return 'Ajouter des invités';
  if (sent <= 0) return `${registered} inscrit${registered > 1 ? 's' : ''} · à envoyer`;
  return `${sent} envoyé${sent > 1 ? 's' : ''}${registered > sent ? ` · ${registered} inscrits` : ''}`;
}

/**
 * Hub organisateur unifié — Invités (envoi) + Suivi (stats).
 * Remplace les deux onglets séparés Invitations / Statistiques.
 */
export function InviterOpsHubWorkspace() {
  useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: string }>();
  const [mode, setMode] = useState<HubMode>(() =>
    params.mode === 'suivi' ? 'suivi' : 'invites',
  );

  useEffect(() => {
    if (params.mode === 'suivi') setMode('suivi');
    if (params.mode === 'invites') setMode('invites');
  }, [params.mode]);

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

  const renderInviteItem = useCallback(
    ({ item }: ListRenderItemInfo<OrganizerEventListItem>) => (
      <AccueilEventCard event={item} destination="invitations" meta={invitationsMeta(item)} />
    ),
    [],
  );

  const renderSuiviItem = useCallback(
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
    <View style={styles.headerBlock}>
      <InvoraPageHeader
        eyebrow="Organisateur"
        title="Invités"
        subtitle={
          mode === 'invites'
            ? 'Enregistrez et envoyez les accès'
            : 'Cartes récupérées et présences'
        }
        warm
        brandActions={<CreatePlusButton />}
      />
      <SegmentedControl
        options={[
          { value: 'invites', label: 'Invités' },
          { value: 'suivi', label: 'Suivi' },
        ]}
        value={mode}
        onChange={setMode}
        style={styles.segments}
      />
      {mode === 'suivi' && !isLoading && inviterEvents.length > 0 ? (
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
  ) : mode === 'invites' ? (
    <EmptyState
      title="Aucun événement"
      hint="Créez un événement, puis envoyez les invitations depuis ici."
      action={
        <PressableClean
          style={styles.createBtn}
          onPress={() => router.push('/(tabs)/evenements/create/category' as never)}
        >
          <Text style={styles.createBtnTxt}>Créer un événement</Text>
        </PressableClean>
      }
    />
  ) : (
    <EmptyState
      title="Aucun suivi"
      hint="Les chiffres apparaissent après les premiers envois."
    />
  );

  return (
    <FlatList
      data={!isLoading ? inviterEvents : []}
      renderItem={mode === 'invites' ? renderInviteItem : renderSuiviItem}
      keyExtractor={keyExtractor}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.body}
      ListHeaderComponent={listHeader}
      ListEmptyComponent={listEmpty}
      ItemSeparatorComponent={
        mode === 'invites' ? () => <View style={styles.sep} /> : undefined
      }
      onEndReached={onEndReached}
      onEndReachedThreshold={0.6}
      initialNumToRender={6}
      maxToRenderPerBatch={4}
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
  headerBlock: {
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  segments: {
    marginBottom: spacing.xs,
  },
  sep: { height: spacing.sm },
  loading: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.mutedForeground,
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
  createBtn: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 999,
    backgroundColor: colors.foreground,
  },
  createBtnTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.primaryForeground,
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
