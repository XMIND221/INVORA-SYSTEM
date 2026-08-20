import { memo, useMemo, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ExplorerFadeCarousel } from '@/components/visitor/ExplorerFadeCarousel';
import { PressableClean } from '@/components/PressableClean';
import { InvoraBrandMark } from '@/components/ux/InvoraBrandMark';
import { formatExplorerMinPrice } from '@/lib/explorer-advanced-filters';
import { formatDistanceA11y } from '@/lib/explorer-nearby';
import { resolveExplorerGallery } from '@/lib/explorer-venue-gallery';
import type { PublishedVenue } from '@/services/venue-discovery.service';
import { ESTABLISHMENT_TYPE_LABEL, type EstablishmentType } from '@/types/professional-application';
import { colors, fonts, gradients, radius, shadows, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Variant = 'hero' | 'list';

type Props = {
  venue: PublishedVenue;
  variant?: Variant;
  onPress: () => void;
  /** Ex. « 1,2 km » — calculé hors carte (source unique GPS). */
  distanceLabel?: string | null;
  /** Affiche badge Disponible si true et donnée présente. */
  showAvailabilityBadge?: boolean;
};

function typeLabel(type: string | null): string | null {
  if (!type) return null;
  return (ESTABLISHMENT_TYPE_LABEL as Record<string, string>)[type as EstablishmentType] ?? type;
}

function formatStartsAt(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  try {
    return d.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
    });
  } catch {
    return null;
  }
}

function ExplorerVenueCardInner({
  venue,
  variant = 'list',
  onPress,
  distanceLabel,
  showAvailabilityBadge = true,
}: Props) {
  useTheme();
  const scale = useRef(new Animated.Value(1)).current;
  const gallery = useMemo(() => resolveExplorerGallery(venue), [
    venue.id,
    venue.coverUrl,
    venue.establishmentType,
  ]);
  const category = typeLabel(venue.establishmentType);
  const priceLabel = formatExplorerMinPrice(venue.minPriceCents);
  const dateLabel = formatStartsAt(venue.startsAt);
  const isHero = variant === 'hero';
  const holdMs = isHero ? 4200 : 3200 + (venue.id.charCodeAt(venue.id.length - 1) % 5) * 280;

  const pressScale = {
    onPressIn: () =>
      Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 40, bounciness: 6 }).start(),
    onPressOut: () =>
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 8 }).start(),
  };

  const metaParts = [distanceLabel, venue.city || venue.locationAddress || null, category].filter(
    Boolean,
  );

  return (
    <Animated.View
      style={[
        isHero ? styles.heroShadow : styles.listShadow,
        { transform: [{ scale }] },
      ]}
    >
      <PressableClean
        style={isHero ? styles.heroCard : styles.listCard}
        onPress={onPress}
        pressedOpacity={0.96}
        accessibilityRole="button"
        accessibilityLabel={[
          venue.title,
          priceLabel,
          showAvailabilityBadge && venue.hasAvailableOffer ? 'Disponible' : null,
          formatDistanceA11y(distanceLabel),
        ]
          .filter(Boolean)
          .join(', ')}
        {...pressScale}
      >
        <ExplorerFadeCarousel
          uris={gallery}
          recyclingKey={venue.id}
          priority={isHero ? 'high' : 'normal'}
          holdMs={holdMs}
          fadeMs={isHero ? 1500 : 1200}
        />
        <LinearGradient
          colors={[...gradients.heroScrim]}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        {isHero ? (
          <View style={styles.heroContent}>
            <View style={styles.heroTop}>
              <InvoraBrandMark variant="lockup" height={36} luminous style={styles.brandMark} />
              <Text style={styles.brandTitle}>Explorer</Text>
              <Text style={styles.brandSub}>Lieux et expériences à vivre.</Text>
            </View>
            <View style={styles.heroBottom}>
              <Text style={styles.featuredLabel}>À la une</Text>
              <Text style={styles.venueTitleHero} numberOfLines={2}>
                {venue.title}
              </Text>
              <Text style={styles.venueMeta} numberOfLines={1}>
                {metaParts.join(' · ') || 'Établissement'}
              </Text>
              <View style={styles.badges}>
                {priceLabel ? <Text style={styles.badge}>{priceLabel}</Text> : null}
                {showAvailabilityBadge && venue.hasAvailableOffer ? (
                  <Text style={styles.badge}>Disponible</Text>
                ) : null}
                {dateLabel ? <Text style={styles.badge}>{dateLabel}</Text> : null}
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.listContent}>
            {category ? <Text style={styles.featuredLabel}>{category}</Text> : null}
            <Text style={styles.venueTitleList} numberOfLines={2}>
              {venue.title}
            </Text>
            <Text style={styles.venueMeta} numberOfLines={1}>
              {metaParts.filter((p) => p !== category).join(' · ') || '—'}
            </Text>
            <View style={styles.badges}>
              {priceLabel ? <Text style={styles.badge}>{priceLabel}</Text> : null}
              {showAvailabilityBadge && venue.hasAvailableOffer ? (
                <Text style={styles.badge}>Disponible</Text>
              ) : null}
              {dateLabel ? <Text style={styles.badge}>{dateLabel}</Text> : null}
            </View>
          </View>
        )}
      </PressableClean>
    </Animated.View>
  );
}

export const ExplorerVenueCard = memo(ExplorerVenueCardInner, (a, b) => {
  return (
    a.variant === b.variant &&
    a.venue.id === b.venue.id &&
    a.venue.title === b.venue.title &&
    a.venue.coverUrl === b.venue.coverUrl &&
    a.venue.city === b.venue.city &&
    a.venue.establishmentType === b.venue.establishmentType &&
    a.venue.minPriceCents === b.venue.minPriceCents &&
    a.venue.hasAvailableOffer === b.venue.hasAvailableOffer &&
    a.venue.startsAt === b.venue.startsAt &&
    a.distanceLabel === b.distanceLabel &&
    a.showAvailabilityBadge === b.showAvailabilityBadge
  );
});

const archRadius = {
  borderTopLeftRadius: radius.arch.topLeft,
  borderTopRightRadius: radius.arch.topRight,
  borderBottomLeftRadius: radius.arch.bottomLeft,
  borderBottomRightRadius: radius.arch.bottomRight,
} as const;

const styles = createThemedStyles(() => ({
  heroShadow: {
    ...archRadius,
    ...shadows.e2,
  },
  listShadow: {
    ...archRadius,
    ...shadows.card,
  },
  heroCard: {
    height: 280,
    ...archRadius,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  listCard: {
    height: 200,
    ...archRadius,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  heroContent: {
    flex: 1,
    justifyContent: 'space-between',
    padding: spacing.md,
    zIndex: 1,
  },
  heroTop: { gap: 4, maxWidth: '88%' },
  brandMark: {
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  brandTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: -0.6,
    color: colors.textPrimary,
  },
  brandSub: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 19,
    color: 'rgba(255,255,255,0.82)',
    marginTop: 2,
  },
  heroBottom: { gap: 2 },
  featuredLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.7)',
  },
  venueTitleHero: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.2,
    color: colors.textPrimary,
  },
  venueTitleList: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  venueMeta: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: 'rgba(255,255,255,0.78)',
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  badge: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 0.4,
    color: 'rgba(255,255,255,0.92)',
    backgroundColor: 'rgba(0,0,0,0.35)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  listContent: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.md,
    gap: 2,
    zIndex: 1,
  },
}));
