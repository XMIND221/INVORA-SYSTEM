import { StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { PressableClean } from '@/components/PressableClean';
import { FavoriteToggleButton } from '@/components/visitor/FavoriteToggleButton';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { SectionHeader } from '@/components/ux/SectionHeader';
import {
  EXPLORER_RADIUS_KM_OPTIONS,
  nearbyEmptyDescription,
  nearbyEmptyTitle,
  nearbyVenueA11y,
  nextNearbyRadius,
  type ExplorerRadiusKm,
} from '@/lib/explorer-nearby';
import { isExplorerPreviewVenueId } from '@/lib/explorer-preview-venues';
import { publishedVenuePoint, type PublishedVenue } from '@/services/venue-discovery.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  venues: PublishedVenue[];
  loading: boolean;
  error: boolean;
  radiusKm: ExplorerRadiusKm;
  onRadiusChange: (km: ExplorerRadiusKm) => void;
  onIncreaseRadius: () => void;
  onResetFilters: () => void;
  onOpenVenue: (venue: PublishedVenue) => void;
  onDirections: (venue: PublishedVenue) => void;
  onRetry: () => void;
  distanceLabel: (venue: PublishedVenue) => string | null;
};

export function ExplorerNearbySection({
  venues,
  loading,
  error,
  radiusKm,
  onRadiusChange,
  onIncreaseRadius,
  onResetFilters,
  onOpenVenue,
  onDirections,
  onRetry,
  distanceLabel,
}: Props) {
  useTheme();
  const next = nextNearbyRadius(radiusKm);
  const realVenues = venues.filter((v) => !isExplorerPreviewVenueId(v.id));

  return (
    <View style={styles.wrap}>
      <SectionHeader
        eyebrow="Autour de vous"
        title="À proximité"
        titleVariant="braise"
        monoEyebrow
      />
      <View style={styles.radii} accessibilityRole="tablist">
        {EXPLORER_RADIUS_KM_OPTIONS.map((km) => {
          const selected = km === radiusKm;
          return (
            <PressableClean
              key={km}
              onPress={() => onRadiusChange(km)}
              style={[styles.radiusChip, selected && styles.radiusChipOn]}
              pressedOpacity={0.9}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={`Rayon ${km} kilomètre${km > 1 ? 's' : ''}`}
            >
              <Text style={[styles.radiusTxt, selected && styles.radiusTxtOn]}>{km} km</Text>
            </PressableClean>
          );
        })}
      </View>

      {loading && realVenues.length === 0 ? (
        <LoadingState message="Recherche des lieux proches…" skeleton count={2} variant="list" />
      ) : error && realVenues.length === 0 ? (
        <ErrorState
          message="Impossible de charger les lieux à proximité. Vérifiez votre connexion."
          onRetry={onRetry}
        />
      ) : realVenues.length === 0 ? (
        <EmptyState
          icon="location"
          title={nearbyEmptyTitle()}
          description={nearbyEmptyDescription(radiusKm)}
          actionLabel={next ? `Essayer ${next} km` : 'Réinitialiser les filtres'}
          onAction={next ? onIncreaseRadius : onResetFilters}
        />
      ) : (
        <View style={styles.list}>
          {realVenues.map((venue) => {
            const dist = distanceLabel(venue);
            const point = publishedVenuePoint(venue);
            return (
              <View key={venue.id} style={styles.row}>
                <PressableClean
                  style={styles.rowMain}
                  onPress={() => onOpenVenue(venue)}
                  pressedOpacity={0.92}
                  accessibilityRole="button"
                  accessibilityLabel={nearbyVenueA11y(venue.title, dist)}
                >
                  <View style={styles.copy}>
                    <Text style={styles.title} numberOfLines={1}>
                      {venue.title}
                    </Text>
                    <Text style={styles.meta} numberOfLines={1}>
                      {[dist, venue.city].filter(Boolean).join(' · ') || 'Établissement'}
                    </Text>
                  </View>
                </PressableClean>
                {point ? (
                  <PressableClean
                    style={styles.goBtn}
                    onPress={() => onDirections(venue)}
                    pressedOpacity={0.88}
                    accessibilityRole="button"
                    accessibilityLabel={`S’y rendre, ${venue.title}`}
                  >
                    <Text style={styles.goTxt}>S’y rendre</Text>
                  </PressableClean>
                ) : null}
                <FavoriteToggleButton eventId={venue.id} title={venue.title} />
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

export function NearbyRadiusChips({
  radiusKm,
  onRadiusChange,
}: {
  radiusKm: ExplorerRadiusKm;
  onRadiusChange: (km: ExplorerRadiusKm) => void;
}) {
  return (
    <View style={styles.radii} accessibilityRole="tablist">
      <SectionEyebrow mono style={styles.radiusEyebrow}>
        Rayon
      </SectionEyebrow>
      {EXPLORER_RADIUS_KM_OPTIONS.map((km) => {
        const selected = km === radiusKm;
        return (
          <PressableClean
            key={km}
            onPress={() => onRadiusChange(km)}
            style={[styles.radiusChip, selected && styles.radiusChipOn]}
            pressedOpacity={0.9}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={`Rayon ${km} kilomètre${km > 1 ? 's' : ''}`}
          >
            <Text style={[styles.radiusTxt, selected && styles.radiusTxtOn]}>{km} km</Text>
          </PressableClean>
        );
      })}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.sm },
  radii: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  radiusEyebrow: { marginRight: 4 },
  radiusChip: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radiusChipOn: {
    borderColor: colors.gold,
    backgroundColor: `${colors.gold}22`,
  },
  radiusTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textSecondary,
  },
  radiusTxtOn: { color: colors.goldSoft },
  list: { gap: spacing.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    minHeight: 56,
    paddingRight: 4,
  },
  rowMain: {
    flex: 1,
    minHeight: 44,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  copy: { gap: 2 },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  meta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
  goBtn: {
    minHeight: 44,
    paddingHorizontal: 10,
    justifyContent: 'center',
  },
  goTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.goldSoft,
  },
}));
