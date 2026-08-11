import { memo, useMemo, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ExplorerFadeCarousel } from '@/components/visitor/ExplorerFadeCarousel';
import { PressableClean } from '@/components/PressableClean';
import { resolveExplorerGallery } from '@/lib/explorer-venue-gallery';
import type { PublishedVenue } from '@/services/venue-discovery.service';
import { ESTABLISHMENT_TYPE_LABEL, type EstablishmentType } from '@/types/professional-application';
import { colors, fonts, gradients, radius, shadows, spacing } from '@/constants/theme';

type Variant = 'hero' | 'list';

type Props = {
  venue: PublishedVenue;
  variant?: Variant;
  onPress: () => void;
  /** Ex. « 1,2 km » — calculé hors carte (source unique GPS). */
  distanceLabel?: string | null;
};

function typeLabel(type: string | null): string | null {
  if (!type) return null;
  return (ESTABLISHMENT_TYPE_LABEL as Record<string, string>)[type as EstablishmentType] ?? type;
}

function ExplorerVenueCardInner({ venue, variant = 'list', onPress, distanceLabel }: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const gallery = useMemo(() => resolveExplorerGallery(venue), [
    venue.id,
    venue.coverUrl,
    venue.establishmentType,
  ]);
  const category = typeLabel(venue.establishmentType);
  const isHero = variant === 'hero';
  /** Décalage léger pour que les cartes ne fondent pas en sync. */
  const holdMs = isHero ? 4200 : 3200 + (venue.id.charCodeAt(venue.id.length - 1) % 5) * 280;

  const pressScale = {
    onPressIn: () =>
      Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 40, bounciness: 6 }).start(),
    onPressOut: () =>
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 8 }).start(),
  };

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
        accessibilityLabel={venue.title}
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
              <Text style={styles.brandEyebrow}>INVORA</Text>
              <Text style={styles.brandTitle}>Explorer</Text>
              <Text style={styles.brandSub}>Lieux et expériences à vivre.</Text>
            </View>
            <View style={styles.heroBottom}>
              <Text style={styles.featuredLabel}>À la une</Text>
              <Text style={styles.venueTitleHero} numberOfLines={2}>
                {venue.title}
              </Text>
              <Text style={styles.venueMeta} numberOfLines={1}>
                {[distanceLabel, venue.city, category].filter(Boolean).join(' · ') || 'Établissement'}
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.listContent}>
            {category ? <Text style={styles.featuredLabel}>{category}</Text> : null}
            <Text style={styles.venueTitleList} numberOfLines={2}>
              {venue.title}
            </Text>
            <Text style={styles.venueMeta} numberOfLines={1}>
              {[distanceLabel, venue.city || venue.locationAddress || '—'].filter(Boolean).join(' · ')}
            </Text>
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
    a.distanceLabel === b.distanceLabel
  );
});

const archRadius = {
  borderTopLeftRadius: radius.arch.topLeft,
  borderTopRightRadius: radius.arch.topRight,
  borderBottomLeftRadius: radius.arch.bottomLeft,
  borderBottomRightRadius: radius.arch.bottomRight,
} as const;

const styles = StyleSheet.create({
  heroShadow: {
    ...archRadius,
    ...shadows.e2,
  },
  listShadow: {
    ...archRadius,
    ...shadows.card,
  },
  heroCard: {
    height: 260,
    ...archRadius,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  listCard: {
    height: 188,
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
  listContent: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.md,
    gap: 2,
    zIndex: 1,
  },
});
