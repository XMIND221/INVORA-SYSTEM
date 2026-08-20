import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import {
  ActivityIndicator,
  Animated,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { ExplorerFiltersSheet } from '@/components/visitor/ExplorerFiltersSheet';
import {
  ExplorerNearbySection,
  NearbyRadiusChips,
} from '@/components/visitor/ExplorerNearbySection';
import { ExplorerSortSheet } from '@/components/visitor/ExplorerSortSheet';
import { ExplorerVenueCard } from '@/components/visitor/ExplorerVenueCard';
import { PressableClean } from '@/components/PressableClean';
import { InvoraBrandMark } from '@/components/ux/InvoraBrandMark';
import { SearchField } from '@/components/ux/SearchField';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { useExplorerSearch } from '@/hooks/useExplorerSearch';
import { useVisitorLocation } from '@/hooks/useVisitorLocation';
import {
  advancedUiToSearchFilters,
  buildExplorerActiveChips,
  createDefaultAdvancedUiFilters,
  isAdvancedUiConstrained,
  removeExplorerChip,
  sortVenuesByRelevance,
  toggleQuickAvailable,
  toggleQuickFree,
  toggleQuickNearby,
  toggleQuickToday,
  toggleQuickWeekend,
  type ExplorerAdvancedUiFilters,
  type ExplorerUiSort,
} from '@/lib/explorer-advanced-filters';
import { isExplorerPreviewVenueId } from '@/lib/explorer-preview-venues';
import {
  formatExplorerResultCount,
  isRealExplorerVenue,
  resolveExplorerDisplayVenues,
} from '@/lib/explorer-ui';
import {
  buildNearbyRailFilters,
  classifyNearbyGps,
  formatVenueDistanceLabel,
  isNearbyGpsReady,
  isNearbyMainMode,
  nearbyEmptyDescription,
  nearbyEmptyTitle,
  nearbyGpsPrompt,
  nextNearbyRadius,
  shouldClientResortNearest,
  shouldShowNearbyRail,
} from '@/lib/explorer-nearby';
import { sortByDistanceAsc } from '@/lib/geo-distance';
import { openDirectionsTo } from '@/lib/open-directions';
import {
  publishedVenuePoint,
  type PublishedVenue,
} from '@/services/venue-discovery.service';
import { colors, fonts, gradients, radius, shadows, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

function openVenue(router: ReturnType<typeof useRouter>, venue: PublishedVenue) {
  if (isExplorerPreviewVenueId(venue.id)) return;
  router.push({
    pathname: '/(tabs)/explorer/etablissement/[eventId]' as never,
    params: { eventId: venue.id, title: venue.title },
  } as never);
}

function BrandHeroFallback() {
  useTheme();
  return (
    <View style={styles.heroFallbackShadow}>
      <View style={styles.heroFallback}>
        <LinearGradient
          colors={[...gradients.hero]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          colors={[...gradients.heroScrim]}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={styles.heroFallbackContent}>
          <InvoraBrandMark variant="lockup" height={36} luminous style={styles.brandMark} />
          <Text style={styles.brandTitle}>Explorer</Text>
          <Text style={styles.brandSub}>Lieux et expériences à vivre.</Text>
        </View>
      </View>
    </View>
  );
}

function Chip({
  label,
  active,
  onPress,
  dismissible,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
  dismissible?: boolean;
}) {
  return (
    <PressableClean
      style={[styles.chip, active && styles.chipActive]}
      onPress={onPress}
      pressedOpacity={0.9}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      accessibilityLabel={dismissible ? `Retirer le filtre ${label}` : label}
    >
      <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>
        {dismissible ? `${label} ×` : label}
      </Text>
    </PressableClean>
  );
}

export function VisitorExplorerWorkspace() {
  useTheme();
  const router = useRouter();
  const visitorLoc = useVisitorLocation({ autoRequest: true });
  const [query, setQuery] = useState('');
  const [uiFilters, setUiFilters] = useState<ExplorerAdvancedUiFilters>(
    createDefaultAdvancedUiFilters,
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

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
  const showNearbyRail = shouldShowNearbyRail(gpsKind, uiFilters, query);

  const nearbyRailFilters = useMemo(
    () => buildNearbyRailFilters(uiFilters.radiusKm, visitorLoc.coords ?? null),
    [uiFilters.radiusKm, visitorLoc.coords],
  );

  const nearbyQuery = useExplorerSearch(nearbyRailFilters, {
    attachSessionGps: false,
    enabled: showNearbyRail,
  });

  const previewGate = useMemo(
    () => ({ search: query, ui: uiFilters }),
    [query, uiFilters],
  );

  const { venues, usingPreview } = useMemo(
    () => resolveExplorerDisplayVenues(liveVenues, previewGate),
    [liveVenues, previewGate],
  );

  const enterAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    enterAnim.setValue(0);
    Animated.spring(enterAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 12,
      bounciness: 6,
    }).start();
  }, [venues, enterAnim]);

  const displayVenues = useMemo(() => {
    let list = venues;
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
  }, [venues, uiFilters.sort, query, visitorLoc.coords]);

  const nearbyRailVenues = useMemo(
    () => nearbyQuery.venues.filter((v) => isRealExplorerVenue(v)),
    [nearbyQuery.venues],
  );

  function labelFor(venue: PublishedVenue): string | null {
    return formatVenueDistanceLabel({
      distanceKm: venue.distanceKm,
      origin: visitorLoc.coords ?? null,
      venuePoint: publishedVenuePoint(venue),
    });
  }

  const featured = displayVenues[0] ?? null;
  const listVenues = useMemo(
    () => (displayVenues.length > 1 ? displayVenues.slice(1) : []),
    [displayVenues],
  );

  const constrained = isAdvancedUiConstrained(uiFilters, query);
  const activeChips = useMemo(() => buildExplorerActiveChips(uiFilters), [uiFilters]);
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
        {listVenues.map((venue) => (
          <ExplorerVenueCard
            key={venue.id}
            venue={venue}
            distanceLabel={labelFor(venue)}
            onPress={() => openVenue(router, venue)}
          />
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
    <>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {featured ? (
          <ExplorerVenueCard
            venue={featured}
            variant="hero"
            distanceLabel={labelFor(featured)}
            onPress={() => openVenue(router, featured)}
          />
        ) : (
          <BrandHeroFallback />
        )}

        <View style={styles.controls}>
          <SearchField
            value={query}
            onChangeText={setQuery}
            placeholder="Musée, parc, exposition…"
            autoCorrect={false}
            accessibilityLabel="Rechercher un établissement"
          />

          <View style={styles.actionRow}>
            <PressableClean
              style={styles.actionBtn}
              onPress={() => setFiltersOpen(true)}
              pressedOpacity={0.9}
              accessibilityRole="button"
              accessibilityLabel="Ouvrir les filtres avancés"
            >
              <Text style={styles.actionBtnTxt}>Filtres</Text>
            </PressableClean>
            <PressableClean
              style={styles.actionBtn}
              onPress={() => setSortOpen(true)}
              pressedOpacity={0.9}
              accessibilityRole="button"
              accessibilityLabel="Ouvrir le tri"
            >
              <Text style={styles.actionBtnTxt}>Trier</Text>
            </PressableClean>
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
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chips}
          >
            <Chip
              label="Aujourd'hui"
              active={uiFilters.datePreset === 'today'}
              onPress={() => setUiFilters((u) => toggleQuickToday(u))}
            />
            <Chip
              label="Ce week-end"
              active={uiFilters.datePreset === 'weekend'}
              onPress={() => setUiFilters((u) => toggleQuickWeekend(u))}
            />
            <Chip
              label="Gratuit"
              active={uiFilters.pricePreset === 'free'}
              onPress={() => setUiFilters((u) => toggleQuickFree(u))}
            />
            <Chip
              label="Disponible"
              active={uiFilters.availableOnly}
              onPress={() => setUiFilters((u) => toggleQuickAvailable(u))}
            />
            <Chip
              label="À proximité"
              active={uiFilters.locationPreset === 'nearby'}
              onPress={() => {
                setUiFilters((u) => {
                  const next = toggleQuickNearby(u);
                  if (next.locationPreset === 'nearby') {
                    next.sort = 'nearest';
                    if (!gpsReady) void visitorLoc.request();
                  } else if (u.sort === 'nearest') {
                    next.sort = 'relevance';
                  }
                  return next;
                });
              }}
            />
          </ScrollView>

          {activeChips.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chips}
            >
              {activeChips.map((chip) => (
                <Chip
                  key={chip.id}
                  label={chip.label}
                  active
                  dismissible
                  onPress={() => setUiFilters((u) => removeExplorerChip(u, chip.id))}
                />
              ))}
            </ScrollView>
          ) : null}

          {!gpsReady ? (
            <PressableClean
              style={styles.locPrompt}
              onPress={() => void visitorLoc.request()}
              pressedOpacity={0.9}
              accessibilityRole="button"
              accessibilityLabel={nearbyGpsPrompt(gpsKind).actionLabel ?? 'Activer la localisation'}
              accessibilityHint="Explorer reste utilisable sans position"
            >
              <Text style={styles.locPromptTxt}>{nearbyGpsPrompt(gpsKind).title}</Text>
            </PressableClean>
          ) : null}

          {nearbyMain && !gpsReady ? (
            <Text style={styles.locSoftHint}>
              Localisation nécessaire pour le filtre de proximité. Explorer reste utilisable sans GPS.
            </Text>
          ) : null}

          {nearbyMain && gpsReady ? (
            <NearbyRadiusChips
              radiusKm={uiFilters.radiusKm}
              onRadiusChange={(km) => setUiFilters((u) => ({ ...u, radiusKm: km }))}
            />
          ) : null}

          <View style={styles.contextRow}>
            <SectionEyebrow mono>
              {countSuffix ? `${countLabel} · ${countSuffix}` : countLabel}
            </SectionEyebrow>
          </View>
        </View>

        {showNearbyRail ? (
          <ExplorerNearbySection
            venues={nearbyRailVenues}
            loading={nearbyQuery.isLoading}
            error={!!nearbyQuery.error}
            radiusKm={uiFilters.radiusKm}
            onRadiusChange={(km) => setUiFilters((u) => ({ ...u, radiusKm: km }))}
            onIncreaseRadius={() => {
              const next = nextNearbyRadius(uiFilters.radiusKm);
              if (next) setUiFilters((u) => ({ ...u, radiusKm: next }));
            }}
            onResetFilters={handleReset}
            onOpenVenue={(venue) => openVenue(router, venue)}
            onDirections={(venue) => {
              const p = publishedVenuePoint(venue);
              if (p) void openDirectionsTo(p, venue.title);
            }}
            onRetry={() => void nearbyQuery.refresh()}
            distanceLabel={labelFor}
          />
        ) : null}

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
      <ExplorerSortSheet
        visible={sortOpen}
        value={uiFilters.sort}
        onClose={() => setSortOpen(false)}
        onApply={(sort: ExplorerUiSort) => setUiFilters((u) => ({ ...u, sort }))}
        gpsReady={visitorLoc.isReady}
        onRequestGps={requestGps}
      />
    </>
  );
}

const archRadius = {
  borderTopLeftRadius: radius.arch.topLeft,
  borderTopRightRadius: radius.arch.topRight,
  borderBottomLeftRadius: radius.arch.bottomLeft,
  borderBottomRightRadius: radius.arch.bottomRight,
} as const;

const styles = createThemedStyles(() => ({
  scroll: { flex: 1 },
  body: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.sm,
    paddingBottom: 120,
    gap: spacing.md,
  },
  controls: { gap: spacing.sm },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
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
    paddingHorizontal: spacing.sm,
    justifyContent: 'center',
  },
  actionBtnTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.goldSoft,
  },
  chips: { gap: spacing.sm, paddingVertical: 2, alignItems: 'center' },
  chip: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  chipActive: {
    borderColor: colors.gold,
    backgroundColor: `${colors.gold}22`,
  },
  chipTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textSecondary,
  },
  chipTxtActive: { color: colors.goldSoft },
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
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  locSoftHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
  },
  contextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  clearFilters: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.goldSoft,
  },
  results: { gap: spacing.md },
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
  heroFallbackShadow: { ...archRadius, ...shadows.e2 },
  heroFallback: {
    height: 220,
    ...archRadius,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  heroFallbackContent: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.md,
    gap: 4,
  },
  brandMark: {
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  brandTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 34,
    letterSpacing: -0.5,
    color: colors.textPrimary,
  },
  brandSub: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: 'rgba(242,239,234,0.78)',
  },
}));
