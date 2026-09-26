import { useCallback, useMemo, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import {
  ActivityIndicator,
  Animated,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { ExplorerFiltersSheet } from '@/components/visitor/ExplorerFiltersSheet';
import { ExplorerVenueCard } from '@/components/visitor/ExplorerVenueCard';
import { PressableClean } from '@/components/PressableClean';
import { SearchField } from '@/components/ux/SearchField';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { InvoraBrandMark } from '@/components/ux/InvoraBrandMark';
import { useExplorerSearch } from '@/hooks/useExplorerSearch';
import { useVisitorLocation } from '@/hooks/useVisitorLocation';
import {
  advancedUiToSearchFilters,
  createDefaultAdvancedUiFilters,
  isAdvancedUiConstrained,
  sortVenuesByRelevance,
  type ExplorerAdvancedUiFilters,
} from '@/lib/explorer-advanced-filters';
import { isExplorerPreviewVenueId } from '@/lib/explorer-preview-venues';
import { inviteEntryHref, parseInviteEntry } from '@/lib/invite-entry';
import { isVenueLieuCode, venueDiscoveryKey } from '@/lib/venue-discovery-key';
import {
  formatExplorerResultCount,
  isRealExplorerVenue,
  resolveExplorerDisplayVenues,
} from '@/lib/explorer-ui';
import {
  classifyNearbyGps,
  formatVenueDistanceLabel,
  isNearbyGpsReady,
  isNearbyMainMode,
  nearbyEmptyDescription,
  nearbyEmptyTitle,
  nearbyGpsPrompt,
  nextNearbyRadius,
  shouldClientResortNearest,
} from '@/lib/explorer-nearby';
import { sortByDistanceAsc } from '@/lib/geo-distance';
import {
  publishedVenuePoint,
  type PublishedVenue,
} from '@/services/venue-discovery.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

function openVenue(router: ReturnType<typeof useRouter>, venue: PublishedVenue) {
  if (isExplorerPreviewVenueId(venue.id)) return;
  const key = venueDiscoveryKey({
    eventId: venue.id,
    slug: venue.slug,
    discoveryCode: venue.discoveryCode,
  });
  router.push({
    pathname: '/(tabs)/explorer/etablissement/[eventId]' as never,
    params: { eventId: key, title: venue.title },
  } as never);
}

function tryOpenLieuCode(router: ReturnType<typeof useRouter>, raw: string): boolean {
  const trimmed = raw.trim();
  if (!isVenueLieuCode(trimmed) && parseInviteEntry(trimmed).kind !== 'visitor_venue') {
    return false;
  }
  const entry = parseInviteEntry(trimmed);
  const href = inviteEntryHref(entry);
  if (!href) return false;
  router.push(href as never);
  return true;
}

export function VisitorExplorerWorkspace() {
  useTheme();
  const router = useRouter();
  const visitorLoc = useVisitorLocation({ autoRequest: false });
  const [query, setQuery] = useState('');
  const [uiFilters, setUiFilters] = useState<ExplorerAdvancedUiFilters>(
    createDefaultAdvancedUiFilters,
  );
  const [filtersOpen, setFiltersOpen] = useState(false);

  const searchFilters = useMemo(
    () => advancedUiToSearchFilters(uiFilters, query, visitorLoc.coords ?? null),
    [uiFilters, query, visitorLoc.coords],
  );

  const {
    venues: liveVenues,
    isLoading,
    isFetching,
    isFetchingNextPage,
    isRefetching,
    isEmpty,
    error,
    hasNextPage,
    loadMore,
    refresh,
    reset,
  } = useExplorerSearch(searchFilters, {
    attachSessionGps: false,
  });

  const gpsKind = classifyNearbyGps(visitorLoc);
  const gpsReady = isNearbyGpsReady(gpsKind);
  const nearbyMain = isNearbyMainMode(uiFilters);

  const previewGate = useMemo(
    () => ({ search: query, ui: uiFilters }),
    [query, uiFilters],
  );

  const { venues, usingPreview } = useMemo(
    () => resolveExplorerDisplayVenues(liveVenues, previewGate),
    [liveVenues, previewGate],
  );

  const enterAnim = useRef(new Animated.Value(1)).current;

  const displayVenues = useMemo(() => {
    let list = venues.filter((v) => isRealExplorerVenue(v) || usingPreview);
    if (uiFilters.sort === 'relevance' && query.trim()) {
      list = sortVenuesByRelevance(list, query);
    } else if (
      shouldClientResortNearest({
        sort: uiFilters.sort,
        hasOrigin: !!visitorLoc.coords,
        venues: list,
      })
    ) {
      list = sortByDistanceAsc(list, publishedVenuePoint, visitorLoc.coords!);
    }
    return list;
  }, [venues, uiFilters.sort, query, visitorLoc.coords, usingPreview]);

  function labelFor(venue: PublishedVenue): string | null {
    return formatVenueDistanceLabel({
      distanceKm: venue.distanceKm,
      origin: visitorLoc.coords ?? null,
      venuePoint: publishedVenuePoint(venue),
    });
  }

  const constrained = isAdvancedUiConstrained(uiFilters, query);
  const resultCount = displayVenues.length;
  const showInitialLoading = isLoading && liveVenues.length === 0 && !usingPreview;
  const showError = !!error && liveVenues.length === 0 && !usingPreview;
  const showEmpty =
    !showInitialLoading &&
    !showError &&
    !usingPreview &&
    (isEmpty || (constrained && liveVenues.length === 0 && !isFetching));

  const handleReset = useCallback(() => {
    reset();
    setQuery('');
    setUiFilters(createDefaultAdvancedUiFilters());
  }, [reset]);

  const requestGps = useCallback(() => {
    void visitorLoc.request();
  }, [visitorLoc]);

  const submitSearch = useCallback(() => {
    if (tryOpenLieuCode(router, query)) return;
  }, [query, router]);

  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (usingPreview || !hasNextPage || isFetchingNextPage) return;
      const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
      const distanceFromBottom =
        contentSize.height - (layoutMeasurement.height + contentOffset.y);
      if (distanceFromBottom < 280) {
        loadMore();
      }
    },
    [usingPreview, hasNextPage, isFetchingNextPage, loadMore],
  );

  const enterStyle = {
    opacity: enterAnim,
    transform: [
      { translateY: enterAnim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) },
    ],
  };

  let resultsContent: React.ReactNode;
  if (showInitialLoading) {
    resultsContent = <LoadingState message="Chargement des établissements…" skeleton count={2} />;
  } else if (showError) {
    resultsContent = (
      <ErrorState
        message="Impossible de charger les établissements. Vérifiez votre connexion."
        onRetry={() => void refresh()}
      />
    );
  } else if (showEmpty) {
    const nextR = nearbyMain ? nextNearbyRadius(uiFilters.radiusKm) : null;
    resultsContent = (
      <EmptyState
        icon={nearbyMain ? 'location' : 'search'}
        title={
          nearbyMain
            ? nearbyEmptyTitle()
            : constrained
              ? 'Aucun établissement trouvé'
              : 'Aucun lieu publié'
        }
        description={
          nearbyMain
            ? nearbyEmptyDescription(uiFilters.radiusKm)
            : constrained
              ? 'Essayez de modifier votre recherche ou vos filtres.'
              : 'Un établissement approuvé apparaît ici.'
        }
        actionLabel={
          nextR
            ? `Essayer ${nextR} km`
            : constrained
              ? 'Réinitialiser les filtres'
              : undefined
        }
        onAction={
          nextR
            ? () => setUiFilters((u) => ({ ...u, radiusKm: nextR }))
            : constrained
              ? handleReset
              : undefined
        }
      />
    );
  } else {
    resultsContent = (
      <Animated.View style={[styles.results, enterStyle]}>
        {displayVenues.map((venue) => (
          <View key={venue.id} style={styles.gridCell}>
            <ExplorerVenueCard
              venue={venue}
              distanceLabel={labelFor(venue)}
              onPress={() => openVenue(router, venue)}
            />
          </View>
        ))}
        {isFetchingNextPage ? (
          <View style={styles.loadMoreRow} accessibilityRole="progressbar">
            <ActivityIndicator color={colors.gold} />
            <Text style={styles.loadMoreTxt}>Chargement…</Text>
          </View>
        ) : null}
      </Animated.View>
    );
  }

  const countLabel = formatExplorerResultCount(resultCount);
  const countSuffix = [
    usingPreview ? 'aperçu' : null,
    isRefetching && !usingPreview ? 'actualisation' : null,
    nearbyMain && gpsReady ? 'proximité' : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <View style={styles.root}>
      <View style={styles.chrome}>
        <View style={styles.topBar}>
          <InvoraBrandMark variant="symbole" height={36} luminous chroma />
          <PressableClean
            style={styles.actionBtn}
            onPress={() => setFiltersOpen(true)}
            pressedOpacity={0.9}
            accessibilityRole="button"
            accessibilityLabel="Ouvrir les filtres"
          >
            <Text style={styles.actionBtnTxt}>Filtres</Text>
          </PressableClean>
        </View>
        <SearchField
          value={query}
          onChangeText={setQuery}
          placeholder="Musée, LIEU-XXXXXX, lien vitrine…"
          autoCorrect={false}
          returnKeyType="search"
          onSubmitEditing={submitSearch}
          accessibilityLabel="Rechercher un établissement ou saisir un code LIEU"
        />
        {constrained ? (
          <PressableClean
            style={styles.actionBtnGhost}
            onPress={handleReset}
            pressedOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Réinitialiser la recherche et les filtres"
          >
            <Text style={styles.clearFilters}>Réinitialiser</Text>
          </PressableClean>
        ) : null}
        {!gpsReady && uiFilters.sort === 'nearest' ? (
          <PressableClean
            style={styles.locPrompt}
            onPress={() => void visitorLoc.request()}
            pressedOpacity={0.9}
            accessibilityRole="button"
            accessibilityLabel={nearbyGpsPrompt(gpsKind).actionLabel ?? 'Activer la localisation'}
          >
            <Text style={styles.locPromptTxt}>{nearbyGpsPrompt(gpsKind).title}</Text>
          </PressableClean>
        ) : null}
        <SectionEyebrow mono>
          {countSuffix ? `${countLabel} · ${countSuffix}` : countLabel}
        </SectionEyebrow>
      </View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {resultsContent}
      </ScrollView>

      <ExplorerFiltersSheet
        visible={filtersOpen}
        value={uiFilters}
        onClose={() => setFiltersOpen(false)}
        onApply={setUiFilters}
        gpsReady={visitorLoc.isReady}
        onRequestGps={requestGps}
      />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  root: { flex: 1, backgroundColor: colors.bgBase },
  chrome: {
    paddingHorizontal: spacing.screenGutter,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
    backgroundColor: colors.bgBase,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(212,175,55,0.18)',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  scroll: { flex: 1, backgroundColor: colors.bgBase },
  body: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.md,
    paddingBottom: 120,
    gap: spacing.md,
  },
  actionBtn: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  actionBtnGhost: {
    minHeight: 44,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  actionBtnTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.goldSoft,
  },
  locPrompt: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    minHeight: 44,
    justifyContent: 'center',
  },
  locPromptTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  clearFilters: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.goldSoft,
  },
  results: {
    gap: spacing.md,
  },
  gridCell: {
    width: '100%',
  },
  loadMoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  loadMoreTxt: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textMuted,
  },
}));
