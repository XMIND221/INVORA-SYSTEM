import { useCallback, useMemo, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import {
  ActivityIndicator,
  Animated,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { ExplorerFiltersSheet } from '@/components/visitor/ExplorerFiltersSheet';
import { ExplorerVenueCard } from '@/components/visitor/ExplorerVenueCard';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { useExplorerSearch } from '@/hooks/useExplorerSearch';
import { useVisitorLocation } from '@/hooks/useVisitorLocation';
import {
  advancedUiToSearchFilters,
  createDefaultAdvancedUiFilters,
  isAdvancedUiConstrained,
  sortVenuesByRelevance,
  type ExplorerAdvancedUiFilters,
  type ExplorerUiSort,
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
import type { EstablishmentType } from '@/types/professional-application';
import { colors, fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { InvoraWordmark } from '@/components/ux/InvoraWordmark';

const LUX = {
  bg: '#100F17',
  surface: '#1C1A28',
  surfaceAlt: '#242133',
  gold: '#B9A6F7',
  goldBright: '#CFC3FA',
  ivory: '#EEEAF4',
  muted: '#9C96B0',
  border: 'rgba(185,166,247,0.18)',
  borderActive: 'rgba(185,166,247,0.65)',
} as const;

type CategoryTile = {
  id: EstablishmentType | 'all';
  label: string;
  icon: React.ComponentProps<typeof InvoraIon>['name'];
};

const CATEGORY_TILES: CategoryTile[] = [
  { id: 'musee', label: 'Musée', icon: 'business-outline' },
  { id: 'salle_espace_loisirs', label: 'Loisirs', icon: 'happy-outline' },
  { id: 'galerie', label: 'Galerie', icon: 'color-palette-outline' },
  { id: 'hotel', label: 'Hôtel', icon: 'bed-outline' },
  { id: 'all', label: 'Toutes', icon: 'grid-outline' },
];

type QuickSortPill = {
  id: ExplorerUiSort;
  label: string;
};

const QUICK_SORT_PILLS: QuickSortPill[] = [
  { id: 'relevance', label: 'À la une' },
  { id: 'nearest', label: 'Proches de moi' },
  { id: 'recent', label: 'Nouveaux' },
  { id: 'price_asc', label: 'Populaires' },
];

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
  const [viewMode, setViewMode] = useState<'featured' | 'grid'>('featured');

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

  const selectCategory = useCallback((id: EstablishmentType | 'all') => {
    setUiFilters((prev) => ({
      ...prev,
      establishmentType: prev.establishmentType === id ? 'all' : id,
    }));
  }, []);

  const selectQuickSort = useCallback(
    (sortId: ExplorerUiSort) => {
      if (sortId === 'nearest' && !gpsReady) {
        void visitorLoc.request();
      }
      setUiFilters((prev) => ({
        ...prev,
        sort: sortId,
        locationPreset: sortId === 'nearest' ? 'nearby' : 'none',
      }));
    },
    [gpsReady, visitorLoc],
  );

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
      { translateY: enterAnim.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) },
    ],
  };

  // Pair venues into 2-column rows when in grid mode
  const gridRows = useMemo(() => {
    const rows: PublishedVenue[][] = [];
    for (let i = 0; i < displayVenues.length; i += 2) {
      rows.push(displayVenues.slice(i, i + 2));
    }
    return rows;
  }, [displayVenues]);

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
  } else if (viewMode === 'grid') {
    resultsContent = (
      <Animated.View style={[styles.gridList, enterStyle]}>
        {gridRows.map((row, idx) => (
          <View key={`row-${idx}`} style={styles.gridRow}>
            {row.map((venue) => (
              <ExplorerVenueCard
                key={venue.id}
                venue={venue}
                variant="grid"
                distanceLabel={labelFor(venue)}
                onPress={() => openVenue(router, venue)}
              />
            ))}
            {row.length === 1 ? <View style={styles.gridSpacer} /> : null}
          </View>
        ))}
        {isFetchingNextPage ? (
          <View style={styles.loadMoreRow} accessibilityRole="progressbar">
            <ActivityIndicator color={LUX.gold} />
            <Text style={styles.loadMoreTxt}>Chargement…</Text>
          </View>
        ) : null}
      </Animated.View>
    );
  } else {
    resultsContent = (
      <Animated.View style={[styles.featuredList, enterStyle]}>
        {displayVenues.map((venue, idx) => (
          <ExplorerVenueCard
            key={venue.id}
            venue={venue}
            variant="featured"
            highlightLabel={idx === 0 ? 'Vedette' : idx === 1 ? 'Populaire' : undefined}
            distanceLabel={labelFor(venue)}
            onPress={() => openVenue(router, venue)}
          />
        ))}
        {isFetchingNextPage ? (
          <View style={styles.loadMoreRow} accessibilityRole="progressbar">
            <ActivityIndicator color={LUX.gold} />
            <Text style={styles.loadMoreTxt}>Chargement…</Text>
          </View>
        ) : null}
      </Animated.View>
    );
  }

  const activeCity = uiFilters.city.trim() || 'Dakar';
  const countLabel = formatExplorerResultCount(resultCount);
  const countSubtitle = [
    `${countLabel}${uiFilters.city.trim() ? ` à ${uiFilters.city.trim()}` : ''}`,
    usingPreview ? 'aperçu' : null,
    isRefetching && !usingPreview ? 'actualisation' : null,
    nearbyMain && gpsReady ? 'proximité' : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <View style={styles.root}>
      {/* Top editorial bar */}
      <View style={styles.topBar}>
        <PressableClean
          style={styles.cityBtn}
          onPress={() => setFiltersOpen(true)}
          pressedOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel={`Ville sélectionnée : ${activeCity}`}
        >
          <InvoraIon name="location-outline" size={16} color={LUX.goldBright} />
          <Text style={styles.cityTxt} numberOfLines={1}>
            {activeCity}
          </Text>
          <InvoraIon name="chevron-down" size={13} color={LUX.muted} />
        </PressableClean>

        <InvoraWordmark height={20} />

        <PressableClean
          style={styles.bellBtn}
          onPress={() => router.push('/(tabs)/compte/notifications' as never)}
          pressedOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Notifications"
        >
          <InvoraIon name="notifications-outline" size={20} color={LUX.ivory} />
          <View style={styles.bellDot} />
        </PressableClean>
      </View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {/* Editorial Hero Header */}
        <View style={styles.heroHeader}>
          <Text style={styles.heroTitle}>Découvrez les{'\n'}Établissements</Text>
          <Text style={styles.heroSub}>
            Musées, galeries, hôtels, lieux de loisirs et bien plus encore.
          </Text>
        </View>

        {/* Search Bar + Filter Sliders Button */}
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <InvoraIon name="search-outline" size={18} color={LUX.gold} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Rechercher un établissement ou code LIEU…"
              placeholderTextColor={LUX.muted}
              style={styles.searchInput}
              autoCorrect={false}
              returnKeyType="search"
              onSubmitEditing={submitSearch}
              accessibilityLabel="Rechercher un établissement ou saisir un code LIEU"
            />
            {query.length > 0 ? (
              <PressableClean
                onPress={() => setQuery('')}
                pressedOpacity={0.7}
                accessibilityLabel="Effacer la recherche"
              >
                <InvoraIon name="close-circle" size={17} color={LUX.muted} />
              </PressableClean>
            ) : null}
          </View>

          <PressableClean
            style={[styles.filterIconBtn, constrained && styles.filterIconBtnActive]}
            onPress={() => setFiltersOpen(true)}
            pressedOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Ouvrir les filtres"
          >
            <InvoraIon
              name="options-outline"
              size={20}
              color={constrained ? LUX.bg : LUX.goldBright}
            />
          </PressableClean>
        </View>

        {/* Category Square Tiles */}
        <View style={styles.catRow}>
          {CATEGORY_TILES.map((cat) => {
            const active = uiFilters.establishmentType === cat.id;
            return (
              <PressableClean
                key={cat.id}
                style={[styles.catTile, active && styles.catTileActive]}
                onPress={() => selectCategory(cat.id)}
                pressedOpacity={0.85}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <InvoraIon
                  name={cat.icon}
                  size={20}
                  color={active ? LUX.goldBright : LUX.gold}
                />
                <Text style={[styles.catLabel, active && styles.catLabelActive]} numberOfLines={1}>
                  {cat.label}
                </Text>
              </PressableClean>
            );
          })}
        </View>

        {/* Quick Sort Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pillsRow}
        >
          {QUICK_SORT_PILLS.map((pill) => {
            const active = uiFilters.sort === pill.id;
            return (
              <PressableClean
                key={pill.id}
                style={[styles.pill, active && styles.pillActive]}
                onPress={() => selectQuickSort(pill.id)}
                pressedOpacity={0.85}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.pillTxt, active && styles.pillTxtActive]}>
                  {pill.label}
                </Text>
              </PressableClean>
            );
          })}
          {constrained ? (
            <PressableClean
              style={styles.resetPill}
              onPress={handleReset}
              pressedOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Réinitialiser la recherche et les filtres"
            >
              <InvoraIon name="refresh-outline" size={13} color={LUX.goldBright} />
              <Text style={styles.resetPillTxt}>Réinitialiser</Text>
            </PressableClean>
          ) : null}
        </ScrollView>

        {!gpsReady && uiFilters.sort === 'nearest' ? (
          <PressableClean
            style={styles.locPrompt}
            onPress={() => void visitorLoc.request()}
            pressedOpacity={0.9}
            accessibilityRole="button"
            accessibilityLabel={nearbyGpsPrompt(gpsKind).actionLabel ?? 'Activer la localisation'}
          >
            <InvoraIon name="navigate-outline" size={15} color={LUX.goldBright} />
            <Text style={styles.locPromptTxt}>{nearbyGpsPrompt(gpsKind).title}</Text>
          </PressableClean>
        ) : null}

        {/* Section Header + Grid/List View Toggle (bridges left & right mockups) */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionHeaderLeft}>
            <Text style={styles.sectionTitle}>Tous les établissements</Text>
            <Text style={styles.sectionCount}>{countSubtitle}</Text>
          </View>
          <View style={styles.viewToggle}>
            <PressableClean
              style={[styles.toggleBtn, viewMode === 'grid' && styles.toggleBtnActive]}
              onPress={() => setViewMode('grid')}
              pressedOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Vue grille"
            >
              <InvoraIon
                name="grid-outline"
                size={16}
                color={viewMode === 'grid' ? LUX.bg : LUX.ivory}
              />
            </PressableClean>
            <PressableClean
              style={[styles.toggleBtn, viewMode === 'featured' && styles.toggleBtnActive]}
              onPress={() => setViewMode('featured')}
              pressedOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Vue éditoriale"
            >
              <InvoraIon
                name="list-outline"
                size={17}
                color={viewMode === 'featured' ? LUX.bg : LUX.ivory}
              />
            </PressableClean>
          </View>
        </View>

        {/* Venues Feed */}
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
  root: {
    flex: 1,
    backgroundColor: LUX.bg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 6,
    paddingBottom: 10,
    backgroundColor: LUX.bg,
  },
  cityBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    maxWidth: 120,
    paddingVertical: 6,
  },
  cityTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: LUX.ivory,
  },
  brandWordmark: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 18,
    letterSpacing: 3.5,
    color: LUX.ivory,
  },
  bellBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bellDot: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: LUX.goldBright,
  },
  scroll: {
    flex: 1,
    backgroundColor: LUX.bg,
  },
  body: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 124,
    gap: 16,
  },
  heroHeader: {
    gap: 6,
    paddingTop: 2,
  },
  heroTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 30,
    lineHeight: 36,
    color: LUX.ivory,
    letterSpacing: -0.3,
  },
  heroSub: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    color: LUX.muted,
    maxWidth: '88%',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    height: 46,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: LUX.ivory,
    paddingVertical: 0,
  },
  filterIconBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterIconBtnActive: {
    backgroundColor: LUX.goldBright,
    borderColor: LUX.goldBright,
  },
  catRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  catTile: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderRadius: 14,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  catTileActive: {
    backgroundColor: 'rgba(185,166,247,0.16)',
    borderColor: LUX.borderActive,
  },
  catLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: 'rgba(238,234,244,0.82)',
  },
  catLabelActive: {
    color: LUX.goldBright,
  },
  pillsRow: {
    gap: 8,
    paddingRight: 8,
  },
  pill: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
  },
  pillActive: {
    backgroundColor: LUX.goldBright,
    borderColor: LUX.goldBright,
  },
  pillTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: 'rgba(238,234,244,0.85)',
  },
  pillTxtActive: {
    fontFamily: fonts.sansSemiBold,
    color: LUX.bg,
  },
  resetPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: LUX.borderActive,
    backgroundColor: 'rgba(185,166,247,0.10)',
  },
  resetPillTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: LUX.goldBright,
  },
  locPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: LUX.border,
    backgroundColor: LUX.surface,
  },
  locPromptTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: LUX.ivory,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 2,
  },
  sectionHeaderLeft: {
    flex: 1,
    gap: 2,
  },
  sectionTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 21,
    lineHeight: 26,
    color: LUX.ivory,
  },
  sectionCount: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: LUX.muted,
  },
  viewToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 3,
    borderRadius: 12,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
    gap: 2,
  },
  toggleBtn: {
    width: 34,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleBtnActive: {
    backgroundColor: LUX.goldBright,
  },
  featuredList: {
    gap: 14,
  },
  gridList: {
    gap: 12,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 12,
  },
  gridSpacer: {
    flex: 1,
  },
  loadMoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  loadMoreTxt: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: LUX.muted,
  },
}));
