import { memo, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PressableClean } from '@/components/PressableClean';
import { formatExplorerMinPrice } from '@/lib/explorer-advanced-filters';
import { formatDistanceA11y } from '@/lib/explorer-nearby';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import type { PublishedVenue } from '@/services/venue-discovery.service';
import { ESTABLISHMENT_TYPE_LABEL, type EstablishmentType } from '@/types/professional-application';
import { colors, fonts, gradients, radius, shadows, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  venue: PublishedVenue;
  onPress: () => void;
  /** Ex. « 1,2 km » — calculé hors carte (source unique GPS). */
  distanceLabel?: string | null;
  /** Affiche badge Disponible si true et donnée présente. */
  showAvailabilityBadge?: boolean;
  /** Grille Explorer — cartes larges lisibles (plus de tuiles 2 col). */
  compact?: boolean;
};

function typeLabel(type: string | null): string | null {
  if (!type) return null;
  return (ESTABLISHMENT_TYPE_LABEL as Record<string, string>)[type as EstablishmentType] ?? type;
}

function ExplorerVenueCardInner({
  venue,
  onPress,
  distanceLabel,
  showAvailabilityBadge = true,
  compact = false,
}: Props) {
  useTheme();
  const scale = useRef(new Animated.Value(1)).current;
  const coverUri = resolveEventCoverUri(venue.coverUrl);
  const category = typeLabel(venue.establishmentType);
  const priceLabel = formatExplorerMinPrice(venue.minPriceCents);

  const pressScale = {
    onPressIn: () =>
      Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 40, bounciness: 6 }).start(),
    onPressOut: () =>
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 8 }).start(),
  };

  const city = venue.city || venue.locationAddress || null;
  const lieuCode = venue.discoveryCode?.trim() || null;

  return (
    <Animated.View style={[styles.shadow, { transform: [{ scale }] }]}>
      <PressableClean
        style={[styles.card, compact && styles.cardCompact]}
        onPress={onPress}
        pressedOpacity={0.96}
        accessibilityRole="button"
        accessibilityLabel={[
          venue.title,
          category,
          city,
          priceLabel,
          showAvailabilityBadge && venue.hasAvailableOffer ? 'Disponible' : null,
          formatDistanceA11y(distanceLabel),
        ]
          .filter(Boolean)
          .join(', ')}
        {...pressScale}
      >
        {coverUri ? (
          <Image source={{ uri: coverUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.fallback]} />
        )}
        <LinearGradient
          colors={[...gradients.heroScrim]}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={[styles.content, compact && styles.contentCompact]}>
          {category ? <Text style={styles.kicker}>{category}</Text> : null}
          <Text style={[styles.title, compact && styles.titleCompact]} numberOfLines={2}>
            {venue.title}
          </Text>
          <Text style={styles.meta} numberOfLines={2}>
            {[distanceLabel, city].filter(Boolean).join(' · ') || '—'}
          </Text>
          <View style={styles.badges}>
            {lieuCode ? <Text style={styles.codeBadge}>{lieuCode}</Text> : null}
            {priceLabel ? <Text style={styles.badge}>{priceLabel}</Text> : null}
            {showAvailabilityBadge && venue.hasAvailableOffer ? (
              <Text style={styles.badge}>Disponible</Text>
            ) : null}
          </View>
        </View>
      </PressableClean>
    </Animated.View>
  );
}

export const ExplorerVenueCard = memo(ExplorerVenueCardInner, (a, b) => {
  return (
    a.venue.id === b.venue.id &&
    a.venue.title === b.venue.title &&
    a.venue.coverUrl === b.venue.coverUrl &&
    a.venue.city === b.venue.city &&
    a.venue.establishmentType === b.venue.establishmentType &&
    a.venue.minPriceCents === b.venue.minPriceCents &&
    a.venue.hasAvailableOffer === b.venue.hasAvailableOffer &&
    a.venue.discoveryCode === b.venue.discoveryCode &&
    a.distanceLabel === b.distanceLabel &&
    a.showAvailabilityBadge === b.showAvailabilityBadge &&
    a.compact === b.compact
  );
});

const archRadius = {
  borderTopLeftRadius: radius.arch.topLeft,
  borderTopRightRadius: radius.arch.topRight,
  borderBottomLeftRadius: radius.arch.bottomLeft,
  borderBottomRightRadius: radius.arch.bottomRight,
} as const;

const styles = createThemedStyles(() => ({
  shadow: {
    ...archRadius,
    ...shadows.card,
  },
  card: {
    height: 280,
    ...archRadius,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  cardCompact: {
    height: 220,
  },
  titleCompact: {
    fontSize: 20,
    lineHeight: 24,
  },
  fallback: {
    backgroundColor: colors.surfaceElevated,
  },
  content: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: 6,
    zIndex: 1,
  },
  contentCompact: {
    paddingHorizontal: spacing.md,
    gap: 4,
  },
  kicker: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: 'rgba(245,236,216,0.82)',
  },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.3,
    color: '#F5ECD8',
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  meta: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 20,
    color: 'rgba(245,236,216,0.9)',
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  badge: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    letterSpacing: 0.4,
    color: '#F5ECD8',
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  codeBadge: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    letterSpacing: 0.8,
    color: colors.gold,
    backgroundColor: 'rgba(11,14,19,0.62)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.42)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
}));
