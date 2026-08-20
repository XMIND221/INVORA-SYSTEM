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
import { AccueilEventCard } from '@/components/accueil/AccueilEventCard';
import { PressableClean } from '@/components/PressableClean';
import { EmptyState } from '@/components/invora/States';
import { CreatePlusButton } from '@/components/ux/CreatePlusButton';
import { InvoraPageHeader } from '@/components/ux/InvoraPageHeader';
import { useOrganizerEvents } from '@/hooks/useOrganizerEvents';
import { filterInviterEvents } from '@/lib/accueil-home';
import type { OrganizerEventListItem } from '@/services/events.service';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

function invitationsMeta(event: OrganizerEventListItem): string {
  const sent = event.analytics.invitationsSent ?? 0;
  const registered = event.metrics.accesses ?? 0;
  if (registered <= 0 && sent <= 0) return 'Ajouter des invités';
  if (sent <= 0) return `${registered} inscrit${registered > 1 ? 's' : ''} · à envoyer`;
  return `${sent} envoyé${sent > 1 ? 's' : ''}${registered > sent ? ` · ${registered} inscrits` : ''}`;
}

export function InvitationsHubWorkspace() {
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

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<OrganizerEventListItem>) => (
      <AccueilEventCard event={item} destination="invitations" meta={invitationsMeta(item)} />
    ),
    [],
  );

  const keyExtractor = useCallback((item: OrganizerEventListItem) => item.id, []);

  const onEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const listHeader = (
    <InvoraPageHeader
      eyebrow="Organisateur"
      title="Invitations"
      subtitle="Envoyez les accès WhatsApp"
      warm
      brandActions={<CreatePlusButton />}
    />
  );

  const listEmpty = isLoading ? (
    <Text style={styles.loading}>Chargement…</Text>
  ) : (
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
  );

  return (
    <FlatList
      data={!isLoading ? inviterEvents : []}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.body}
      ListHeaderComponent={listHeader}
      ListEmptyComponent={listEmpty}
      ItemSeparatorComponent={() => <View style={styles.sep} />}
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
}));
