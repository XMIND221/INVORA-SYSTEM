import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { EmptyState } from '@/components/states/EmptyState';
import { ExplorerVenueCard } from '@/components/visitor/ExplorerVenueCard';
import { PressableClean } from '@/components/PressableClean';
import { SearchField } from '@/components/ux/SearchField';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { useVisitorLocation } from '@/hooks/useVisitorLocation';
import {
  EXPLORER_PREVIEW_VENUES,
  filterExplorerPreviewVenues,
  isExplorerPreviewVenueId,
} from '@/lib/explorer-preview-venues';
import {
  distanceLabelBetween,
  sortByDistanceAsc,
} from '@/lib/geo-distance';
import {
  listPublishedVenues,
  publishedVenuePoint,
  type PublishedVenue,
} from '@/services/venue-discovery.service';
import {
  ESTABLISHMENT_TYPES,
  ESTABLISHMENT_TYPE_LABEL,
  type EstablishmentType,
} from '@/types/professional-application';
import { colors, fonts, gradients, radius, shadows, spacing } from '@/constants/theme';

type SortMode = 'recent' | 'nearest';

function openVenue(router: ReturnType<typeof useRouter>, venue: PublishedVenue) {
  if (isExplorerPreviewVenueId(venue.id)) return;
  router.push({
    pathname: '/(tabs)/explorer/etablissement/[eventId]' as never,
    params: { eventId: venue.id, title: venue.title },
  } as never);
}

function BrandHeroFallback() {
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
          <Text style={styles.brandEyebrow}>INVORA</Text>
          <Text style={styles.brandTitle}>Explorer</Text>
          <Text style={styles.brandSub}>Lieux et expériences à vivre.</Text>
        </View>
      </View>
    </View>
  );
}

function padVenuesWithPreview(
  live: PublishedVenue[],
  search: string | undefined,
  categoryId: EstablishmentType | 'all',
): { venues: PublishedVenue[]; mixedPreview: boolean } {
  const preview = filterExplorerPreviewVenues({
    search,
    establishmentType: categoryId,
  });
  if (live.length === 0) {
    return { venues: preview, mixedPreview: preview.length > 0 };
  }
  if (live.length >= 5) {
    return { venues: live, mixedPreview: false };
  }
  const taken = new Set(live.map((v) => v.title.trim().toLowerCase()));
  const extras = preview.filter((p) => !taken.has(p.title.trim().toLowerCase()));
  return {
    venues: [...live, ...extras].slice(0, 8),
    mixedPreview: extras.length > 0,
  };
}

export function VisitorExplorerWorkspace() {
  const router = useRouter();
  const visitorLoc = useVisitorLocation({ autoRequest: true });
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [categoryId, setCategoryId] = useState<EstablishmentType | 'all'>('all');
  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [venues, setVenues] = useState<PublishedVenue[]>(EXPLORER_PREVIEW_VENUES);
  const [usingPreview, setUsingPreview] = useState(true);

  const enterAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (visitorLoc.isReady && sortMode === 'recent') {
      // Ne force pas le tri — l’utilisateur choisit « Plus proche ».
    }
  }, [visitorLoc.isReady, sortMode]);

  const applyPreviewFilter = useCallback(() => {
    setUsingPreview(true);
    setVenues(
      filterExplorerPreviewVenues({
        search: debouncedQuery || undefined,
        establishmentType: categoryId,
      }),
    );
  }, [debouncedQuery, categoryId]);

  const load = useCallback(async () => {
    applyPreviewFilter();

    try {
      const rows = await Promise.race([
        listPublishedVenues({
          search: debouncedQuery || undefined,
          establishmentType: categoryId !== 'all' ? categoryId : undefined,
          limit: 30,
        }),
        new Promise<PublishedVenue[]>((resolve) => {
          setTimeout(() => resolve([]), 2500);
        }),
      ]);

      const padded = padVenuesWithPreview(
        rows,
        debouncedQuery || undefined,
        categoryId,
      );
      setVenues(padded.venues);
      setUsingPreview(padded.mixedPreview || rows.length === 0);
    } catch {
      applyPreviewFilter();
    }
  }, [debouncedQuery, categoryId, applyPreviewFilter]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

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
    if (sortMode === 'nearest' && visitorLoc.coords) {
      return sortByDistanceAsc(venues, publishedVenuePoint, visitorLoc.coords);
    }
    return venues;
  }, [venues, sortMode, visitorLoc.coords]);

  const nearbyVenues = useMemo(() => {
    if (!visitorLoc.coords) return [];
    return sortByDistanceAsc(
      venues.filter((v) => publishedVenuePoint(v) && !isExplorerPreviewVenueId(v.id)),
      publishedVenuePoint,
      visitorLoc.coords,
    ).slice(0, 5);
  }, [venues, visitorLoc.coords]);

  function labelFor(venue: PublishedVenue): string | null {
    if (!visitorLoc.coords) return null;
    const p = publishedVenuePoint(venue);
    if (!p) return null;
    return distanceLabelBetween(visitorLoc.coords, p);
  }

  const featured = displayVenues[0] ?? null;
  const listVenues = useMemo(
    () => (displayVenues.length > 1 ? displayVenues.slice(1) : []),
    [displayVenues],
  );
  const hasFilter = debouncedQuery.length > 0 || categoryId !== 'all';
  const resultCount = displayVenues.length;

  const enterStyle = {
    opacity: enterAnim,
    transform: [
      { translateY: enterAnim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) },
    ],
  };

  let resultsContent: React.ReactNode;
  if (displayVenues.length === 0) {
    resultsContent = (
      <EmptyState
        icon="search"
        title="Aucun résultat"
        description="Aucun établissement ne correspond à cette recherche."
        actionLabel="Réinitialiser"
        onAction={() => {
          setQuery('');
          setCategoryId('all');
        }}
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
      </Animated.View>
    );
  }

  return (
    <ScrollView
      style={styles.scroll}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.body}
      keyboardShouldPersistTaps="handled"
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
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          <Chip label="Tous" active={categoryId === 'all'} onPress={() => setCategoryId('all')} />
          {ESTABLISHMENT_TYPES.map((type) => (
            <Chip
              key={type}
              label={ESTABLISHMENT_TYPE_LABEL[type]}
              active={categoryId === type}
              onPress={() => setCategoryId(type)}
            />
          ))}
        </ScrollView>

        <View style={styles.sortRow}>
          <Chip
            label="Récents"
            active={sortMode === 'recent'}
            onPress={() => setSortMode('recent')}
          />
          <Chip
            label="Plus proche"
            active={sortMode === 'nearest'}
            onPress={() => {
              if (!visitorLoc.isReady) {
                void visitorLoc.request().then((s) => {
                  if (s.status === 'granted') setSortMode('nearest');
                });
                return;
              }
              setSortMode('nearest');
            }}
          />
        </View>

        {!visitorLoc.isReady &&
        visitorLoc.status !== 'granted' &&
        visitorLoc.status !== 'requesting' ? (
          <PressableClean
            style={styles.locPrompt}
            onPress={() => void visitorLoc.request()}
            pressedOpacity={0.9}
            accessibilityRole="button"
            accessibilityLabel="Autoriser la localisation"
            accessibilityHint="Pour voir les établissements près de vous"
          >
            <Text style={styles.locPromptTxt}>
              {visitorLoc.status === 'denied'
                ? 'Autoriser la localisation pour voir ce qui est près de vous'
                : 'Activer la localisation'}
            </Text>
          </PressableClean>
        ) : visitorLoc.status === 'requesting' ? (
          <Text style={styles.locPromptTxt}>Localisation…</Text>
        ) : null}

        <View style={styles.contextRow}>
          <SectionEyebrow mono>
            {resultCount === 0
              ? 'Aucun lieu'
              : `${String(resultCount).padStart(2, '0')} lieu${resultCount > 1 ? 'x' : ''}${
                  usingPreview ? ' · aperçu' : ''
                }${sortMode === 'nearest' && visitorLoc.isReady ? ' · proximité' : ''}`}
          </SectionEyebrow>
          {hasFilter ? (
            <PressableClean
              onPress={() => {
                setQuery('');
                setCategoryId('all');
              }}
              pressedOpacity={0.7}
            >
              <Text style={styles.clearFilters}>Effacer</Text>
            </PressableClean>
          ) : null}
        </View>
      </View>

      {nearbyVenues.length > 0 ? (
        <View style={styles.nearbyBlock}>
          <SectionEyebrow mono style={styles.nearbyEyebrow}>
            Près de vous
          </SectionEyebrow>
          {nearbyVenues.map((venue) => {
            const dist = labelFor(venue);
            return (
              <PressableClean
                key={`near-${venue.id}`}
                style={styles.nearbyRow}
                onPress={() => openVenue(router, venue)}
                pressedOpacity={0.92}
                accessibilityRole="button"
                accessibilityLabel={`${venue.title}${dist ? `, ${dist}` : ''}`}
              >
                <View style={styles.nearbyCopy}>
                  <Text style={styles.nearbyTitle} numberOfLines={1}>
                    {venue.title}
                  </Text>
                  {venue.city ? (
                    <Text style={styles.nearbyCity} numberOfLines={1}>
                      {venue.city}
                    </Text>
                  ) : null}
                </View>
                {dist ? <Text style={styles.nearbyDist}>{dist}</Text> : null}
              </PressableClean>
            );
          })}
        </View>
      ) : null}

      {resultsContent}
    </ScrollView>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <PressableClean
      style={[styles.chip, active && styles.chipActive]}
      onPress={onPress}
      pressedOpacity={0.9}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
    >
      <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>{label}</Text>
    </PressableClean>
  );
}

const archRadius = {
  borderTopLeftRadius: radius.arch.topLeft,
  borderTopRightRadius: radius.arch.topRight,
  borderBottomLeftRadius: radius.arch.bottomLeft,
  borderBottomRightRadius: radius.arch.bottomRight,
} as const;

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  body: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.sm,
    paddingBottom: 120,
    gap: spacing.md,
  },
  controls: { gap: spacing.sm },
  chips: { gap: spacing.sm, paddingVertical: 2 },
  sortRow: { flexDirection: 'row', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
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
  },
  locPromptTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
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
  nearbyBlock: { gap: spacing.xs },
  nearbyEyebrow: { marginBottom: spacing.xs },
  nearbyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  nearbyCopy: { flex: 1, minWidth: 0, gap: 2 },
  nearbyTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  nearbyCity: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
  nearbyDist: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.goldSoft,
  },
  results: { gap: spacing.md },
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
  brandEyebrow: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    letterSpacing: 2.2,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.72)',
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
});
