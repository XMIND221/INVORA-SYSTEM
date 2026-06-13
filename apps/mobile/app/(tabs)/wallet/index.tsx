import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EventOsFilterChips } from '@/components/eventos/EventOsFilterChips';
import { EventOsSurfaceCard } from '@/components/eventos/EventOsHeroCard';
import { EventOsPageHeader } from '@/components/eventos/EventOsPageHeader';
import { EventOsSearchBar } from '@/components/eventos/EventOsSearchBar';
import { EventOsSectionTitle } from '@/components/eventos/EventOsSectionTitle';
import { EventOsScreen } from '@/components/Screen';
import { DigitalPassCard } from '@/components/public/DigitalPassCard';
import { PressableClean } from '@/components/PressableClean';
import { SmartWalletCard } from '@/components/wallet/SmartWalletCard';
import { WalletOrganizerFinance } from '@/components/wallet/WalletOrganizerFinance';
import { WalletPartnerCommissions } from '@/components/wallet/WalletPartnerCommissions';
import { GuidedEmptyState } from '@/components/states/GuidedEmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { OfflineState } from '@/components/states/OfflineState';
import { useRole } from '@/contexts/RoleContext';
import { useUserCapabilities } from '@/hooks/useUserCapabilities';
import { useWalletWithOfflineFallback } from '@/hooks/useWalletAccesses';
import { useWalletHistory } from '@/hooks/useWalletHistory';
import { useGuestPasses } from '@/hooks/useGuestPasses';
import { passLookupHref } from '@/lib/digital-pass-display';
import { ACCESS_CENTER_FILTERS } from '@/lib/access-center';
import {
  WALLET_PAGE_SIZE,
  filterWalletAccesses,
  type WalletFilterKey,
} from '@/lib/wallet-engine';
import { formatUserError, isOfflineError } from '@/lib/user-error';
import { colors, fonts, radius, spacing } from '@/constants/theme';

const ACCESS_TABS = [
  { key: 'invitation' as WalletFilterKey, label: 'Invitations' },
  { key: 'ticket' as WalletFilterKey, label: 'Billets' },
  { key: 'active' as WalletFilterKey, label: 'Pass' },
];

export default function WalletListScreen() {
  const router = useRouter();
  const { availableRoles } = useRole();
  const caps = useUserCapabilities();
  const showPartnerCommissions =
    availableRoles.includes('partenaire') && caps.showPartnerFinance;
  const showOrganizerFinance = caps.showFinance && caps.isOrganizer;
  const wallet = useWalletWithOfflineFallback();
  const history = useWalletHistory();
  const guestPasses = useGuestPasses();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<WalletFilterKey>('all');
  const [visibleCount, setVisibleCount] = useState(WALLET_PAGE_SIZE);

  const baseList = wallet.data ?? [];
  const filtered = useMemo(
    () => filterWalletAccesses(baseList, filter, search),
    [baseList, filter, search],
  );
  const listData = filtered.slice(0, visibleCount);
  const hasAccesses = baseList.length > 0;
  const isOrganizerView = showOrganizerFinance || showPartnerCommissions;

  const loadMore = useCallback(() => {
    if (visibleCount < filtered.length) setVisibleCount((c) => c + WALLET_PAGE_SIZE);
  }, [visibleCount, filtered.length]);

  if (wallet.isLoading && !hasAccesses && !isOrganizerView) {
    return (
      <EventOsScreen>
        <EventOsPageHeader eyebrow="Centre personnel" title="Mes accès" />
        <LoadingState skeleton count={2} />
      </EventOsScreen>
    );
  }

  if (wallet.isError && !wallet.isOffline) {
    return (
      <EventOsScreen>
        <EventOsPageHeader eyebrow="Centre personnel" title="Mes accès" />
        {isOfflineError(wallet.error) ? (
          <OfflineState onRetry={() => void wallet.refetch()} />
        ) : (
          <ErrorState
            message={formatUserError(wallet.error, 'wallet')}
            onRetry={() => void wallet.refetch()}
          />
        )}
      </EventOsScreen>
    );
  }

  const financeHeader = (
    <>
      {showOrganizerFinance ? <WalletOrganizerFinance /> : null}
      {showPartnerCommissions ? <WalletPartnerCommissions /> : null}
    </>
  );

  if (!hasAccesses && !isOrganizerView) {
    return (
      <EventOsScreen>
        <EventOsPageHeader eyebrow="Centre personnel" title="Mes accès" />
        <EventOsSurfaceCard style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Aucun accès</Text>
          <Text style={styles.emptyHint}>
            Vos invitations, billets et passes apparaîtront ici.
          </Text>
          <PressableClean
            style={styles.emptyCta}
            onPress={() => router.push('/public/access' as never)}
          >
            <Text style={styles.emptyCtaTxt}>Entrer un code</Text>
          </PressableClean>
        </EventOsSurfaceCard>
      </EventOsScreen>
    );
  }

  const listHeader = (
    <>
      <EventOsSearchBar
        value={search}
        onChangeText={(v) => {
          setSearch(v);
          setVisibleCount(WALLET_PAGE_SIZE);
        }}
        placeholder="Rechercher un accès…"
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabScroll}
        contentContainerStyle={styles.tabRow}
      >
        {ACCESS_TABS.map((tab) => (
          <PressableClean
            key={tab.key}
            style={[styles.tabBtn, filter === tab.key && styles.tabBtnActive]}
            onPress={() => {
              setFilter(tab.key);
              setVisibleCount(WALLET_PAGE_SIZE);
            }}
          >
            <Text style={[styles.tabTxt, filter === tab.key && styles.tabTxtActive]}>
              {tab.label}
            </Text>
          </PressableClean>
        ))}
      </ScrollView>

      <EventOsFilterChips
        items={ACCESS_CENTER_FILTERS.filter((f) => !ACCESS_TABS.some((t) => t.key === f.key))}
        value={filter}
        onChange={(key) => {
          setFilter(key);
          setVisibleCount(WALLET_PAGE_SIZE);
        }}
      />

      {financeHeader}

      {(guestPasses.data?.length ?? 0) > 0 ? (
        <View style={styles.guestSection}>
          <Text style={styles.guestLabel}>Sur cet appareil</Text>
          {guestPasses.data!.slice(0, 3).map((pass) => (
            <PressableClean
              key={pass.passId}
              onPress={() => router.push(passLookupHref(pass) as never)}
              style={{ marginBottom: spacing.sm }}
            >
              <DigitalPassCard pass={pass} variant="compact" />
            </PressableClean>
          ))}
        </View>
      ) : null}
    </>
  );

  const historyItems = (history.data ?? []).slice(0, 5);

  return (
    <EventOsScreen scroll={false}>
      <EventOsPageHeader eyebrow="Centre personnel" title="Mes accès" />
      <FlatList
        style={styles.list}
        data={listData}
        keyExtractor={(item) => item.accessId}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={
          <GuidedEmptyState
            icon="search-outline"
            title="Aucun accès"
            description={`Vos ${filter === 'invitation' ? 'invitations' : filter === 'ticket' ? 'billets' : 'passes'} apparaîtront ici.`}
            actionLabel="Entrer un code"
            onAction={() => router.push('/public/access' as never)}
          />
        }
        ListFooterComponent={
          historyItems.length > 0 ? (
            <View style={styles.historyBlock}>
              <EventOsSectionTitle eyebrow="Historique" title="Précédents accès" />
              {historyItems.map((h) => (
                <View key={h.id} style={styles.historyRow}>
                  <Text style={styles.historyTitle} numberOfLines={1}>
                    {h.eventTitle}
                  </Text>
                  <Text style={styles.historyMeta}>{h.status}</Text>
                </View>
              ))}
              <PressableClean onPress={() => router.push('/(tabs)/wallet/history' as never)}>
                <Text style={styles.historyLink}>Voir tout l'historique →</Text>
              </PressableClean>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <SmartWalletCard
            access={item}
            variant="compact"
            onPress={() => router.push(`/(tabs)/wallet/${item.accessId}`)}
          />
        )}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        contentContainerStyle={styles.listContent}
      />
    </EventOsScreen>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1 },
  listContent: { paddingBottom: spacing.xl },
  tabScroll: { marginTop: spacing.md, flexGrow: 0 },
  tabRow: {
    gap: spacing.xs,
    backgroundColor: colors.surface2,
    borderRadius: radius.pill,
    padding: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    alignItems: 'center',
  },
  tabBtnActive: { backgroundColor: colors.foreground },
  tabTxt: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.mutedForeground },
  tabTxtActive: { color: colors.primaryForeground },
  guestSection: { marginTop: spacing.md, marginBottom: spacing.sm },
  guestLabel: {
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.sm,
  },
  emptyCard: { marginTop: spacing.lg, alignItems: 'center' },
  emptyTitle: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.foreground },
  emptyHint: {
    marginTop: 4,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
  emptyCta: {
    marginTop: spacing.md,
    backgroundColor: colors.foreground,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
  },
  emptyCtaTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.primaryForeground,
  },
  historyBlock: { marginTop: spacing.lg },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  historyTitle: { flex: 1, fontFamily: fonts.sans, fontSize: 13, color: colors.foreground },
  historyMeta: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
  historyLink: {
    marginTop: spacing.sm,
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.mutedForeground,
    textDecorationLine: 'underline',
  },
});
