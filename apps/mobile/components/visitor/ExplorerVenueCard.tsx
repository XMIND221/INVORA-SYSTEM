import { memo, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { FavoriteToggleButton } from '@/components/visitor/FavoriteToggleButton';
import { formatExplorerMinPrice } from '@/lib/explorer-advanced-filters';
import { formatDistanceA11y } from '@/lib/explorer-nearby';
import { isExplorerPreviewVenueId } from '@/lib/explorer-preview-venues';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import type { PublishedVenue } from '@/services/venue-discovery.service';
import { ESTABLISHMENT_TYPE_LABEL, type EstablishmentType } from '@/types/professional-application';
import { fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const LUX = {
  bg: '#100F17',
  surface: '#1C1A28',
  gold: '#B9A6F7',
  goldBright: '#CFC3FA',
  ivory: '#EEEAF4',
  muted: '#9C96B0',
  border: 'rgba(185,166,247,0.20)',
} as const;

type Props = {
  venue: PublishedVenue;
  onPress: () => void;
  /** Ex. « 1,2 km » — calculé hors carte (source unique GPS). */
  distanceLabel?: string | null;
  /** Affiche badge Vedette / Disponible si true et donnée présente. */
  showAvailabilityBadge?: boolean;
  /** Mode grille 2 colonnes (maquette droite) vs grande carte éditoriale (maquette gauche). */
  variant?: 'featured' | 'grid';
  /** Compatibilité props existants. */
  compact?: boolean;
  /** Libellé du badge supérieur gauche (ex. « Vedette », « Populaire »). */
  highlightLabel?: string | null;
};

function typeLabel(type: string | null): string | null {
  if (!type) return null;
  return (ESTABLISHMENT_TYPE_LABEL as Record<string, string>)[type as EstablishmentType] ?? type;
}

function shortPrice(priceLabel: string | null): string | null {
  if (!priceLabel) return null;
  return priceLabel.replace(/FCFA/gi, 'F').trim();
}

function initialOf(title: string): string {
  const clean = title.replace(/^(le|la|les|l’|l')\s+/i, '').trim();
  return (clean[0] ?? title[0] ?? 'I').toUpperCase();
}

function ExplorerVenueCardInner({
  venue,
  onPress,
  distanceLabel,
  showAvailabilityBadge = true,
  variant,
  compact = false,
  highlightLabel,
}: Props) {
  useTheme();
  const mode = variant ?? (compact ? 'grid' : 'featured');
  const scale = useRef(new Animated.Value(1)).current;
  const coverUri = resolveEventCoverUri(venue.coverUrl);
  const logoUri = resolveEventCoverUri(venue.logoUrl ?? null);
  const category = typeLabel(venue.establishmentType);
  const priceLabel = shortPrice(formatExplorerMinPrice(venue.minPriceCents));
  const isPreview = isExplorerPreviewVenueId(venue.id);

  const pressScale = {
    onPressIn: () =>
      Animated.spring(scale, { toValue: 0.975, useNativeDriver: true, speed: 42, bounciness: 5 }).start(),
    onPressOut: () =>
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 32, bounciness: 7 }).start(),
  };

  const locationLine = [venue.city, venue.locationAddress].filter(Boolean).join(', ') || null;
  const badgeText = highlightLabel ?? (showAvailabilityBadge && venue.hasAvailableOffer ? 'Vedette' : null);

  const a11y = [
    venue.title,
    category,
    locationLine,
    priceLabel,
    showAvailabilityBadge && venue.hasAvailableOffer ? 'Disponible' : null,
    formatDistanceA11y(distanceLabel),
  ]
    .filter(Boolean)
    .join(', ');

  if (mode === 'grid') {
    return (
      <Animated.View style={[styles.gridWrap, { transform: [{ scale }] }]}>
        <PressableClean
          style={styles.gridCard}
          onPress={onPress}
          pressedOpacity={0.95}
          accessibilityRole="button"
          accessibilityLabel={a11y}
          {...pressScale}
        >
          <View style={styles.gridPhotoBox}>
            {coverUri ? (
              <Image source={{ uri: coverUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
            ) : (
              <View style={[StyleSheet.absoluteFill, styles.fallback]} />
            )}
            <LinearGradient
              colors={['rgba(11,14,19,0.08)', 'rgba(11,14,19,0.55)']}
              locations={[0.45, 1]}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
          </View>

          <View style={styles.gridBody}>
            <View style={styles.titleRow}>
              <Text style={styles.gridTitle} numberOfLines={1}>
                {venue.title}
              </Text>
              <InvoraIon name="checkmark-circle" size={13} color={LUX.goldBright} />
            </View>
            {category ? (
              <Text style={styles.gridSub} numberOfLines={1}>
                {category}
              </Text>
            ) : null}
            <View style={styles.gridFooter}>
              <View style={styles.gridLocRow}>
                <InvoraIon name="location-outline" size={12} color={LUX.gold} />
                <Text style={styles.gridLocTxt} numberOfLines={1}>
                  {distanceLabel ?? venue.city ?? '—'}
                </Text>
              </View>
              {priceLabel ? (
                <View style={styles.gridPricePill}>
                  <Text style={styles.gridPriceTxt} numberOfLines={1}>
                    {priceLabel}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        </PressableClean>
        {/* Hors du bouton de la carte : un <button> ne peut pas en contenir un autre (web). */}
        {!isPreview ? (
          <View style={styles.gridHeartWrap}>
            <FavoriteToggleButton eventId={venue.id} title={venue.title} variant="compact" />
          </View>
        ) : null}
      </Animated.View>
    );
  }

  // Featured editorial card (left mockup)
  return (
    <Animated.View style={[styles.featWrap, { transform: [{ scale }] }]}>
      <PressableClean
        style={styles.featCard}
        onPress={onPress}
        pressedOpacity={0.96}
        accessibilityRole="button"
        accessibilityLabel={a11y}
        {...pressScale}
      >
        {coverUri ? (
          <Image source={{ uri: coverUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.fallback]} />
        )}
        <LinearGradient
          colors={['rgba(11,14,19,0.18)', 'rgba(11,14,19,0.35)', 'rgba(11,14,19,0.94)']}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        {/* Top row: gold badge + favorite heart */}
        <View style={styles.featTopRow}>
          {badgeText ? (
            <View style={styles.featBadge}>
              <InvoraIon name="star" size={11} color={LUX.bg} />
              <Text style={styles.featBadgeTxt}>{badgeText}</Text>
            </View>
          ) : (
            <View />
          )}
        </View>

        {/* Bottom editorial overlay */}
        <View style={styles.featBottom}>
          <View style={styles.featLogoRing}>
            {logoUri ? (
              <Image source={{ uri: logoUri }} style={styles.featLogoImg} resizeMode="cover" />
            ) : (
              <Text style={styles.featLogoMonogram}>{initialOf(venue.title)}</Text>
            )}
          </View>

          <View style={styles.featInfo}>
            <View style={styles.titleRow}>
              <Text style={styles.featTitle} numberOfLines={1}>
                {venue.title}
              </Text>
              <InvoraIon name="checkmark-circle" size={14} color={LUX.goldBright} />
            </View>
            {category ? (
              <Text style={styles.featSub} numberOfLines={1}>
                {category}
              </Text>
            ) : null}
            <View style={styles.featMetaRow}>
              {locationLine ? (
                <View style={styles.featMetaItem}>
                  <InvoraIon name="location-outline" size={12} color={LUX.gold} />
                  <Text style={styles.featMetaTxt} numberOfLines={1}>
                    {locationLine}
                  </Text>
                </View>
              ) : null}
              {distanceLabel ? (
                <View style={styles.featMetaItem}>
                  <InvoraIon name="navigate-outline" size={11} color={LUX.gold} />
                  <Text style={styles.featMetaTxt}>{distanceLabel}</Text>
                </View>
              ) : null}
            </View>
          </View>

          {priceLabel ? (
            <View style={styles.featPriceBox}>
              <Text style={styles.featPriceTxt} numberOfLines={2}>
                {priceLabel}
              </Text>
            </View>
          ) : null}
        </View>
      </PressableClean>
      {!isPreview ? (
        <View style={styles.featHeartWrap}>
          <FavoriteToggleButton eventId={venue.id} title={venue.title} variant="compact" />
        </View>
      ) : null}
    </Animated.View>
  );
}

export const ExplorerVenueCard = memo(ExplorerVenueCardInner, (a, b) => {
  return (
    a.venue.id === b.venue.id &&
    a.venue.title === b.venue.title &&
    a.venue.coverUrl === b.venue.coverUrl &&
    a.venue.logoUrl === b.venue.logoUrl &&
    a.venue.city === b.venue.city &&
    a.venue.establishmentType === b.venue.establishmentType &&
    a.venue.minPriceCents === b.venue.minPriceCents &&
    a.venue.hasAvailableOffer === b.venue.hasAvailableOffer &&
    a.venue.discoveryCode === b.venue.discoveryCode &&
    a.distanceLabel === b.distanceLabel &&
    a.showAvailabilityBadge === b.showAvailabilityBadge &&
    a.variant === b.variant &&
    a.compact === b.compact &&
    a.highlightLabel === b.highlightLabel
  );
});

const styles = createThemedStyles(() => ({
  fallback: {
    backgroundColor: '#242133',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  /* ── Featured card (left mockup) ── */
  featWrap: {
    borderRadius: 18,
    overflow: 'hidden',
  },
  featCard: {
    height: 218,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
    justifyContent: 'space-between',
    padding: 12,
  },
  featTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 2,
  },
  featBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: LUX.goldBright,
  },
  featBadgeTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    color: LUX.bg,
    letterSpacing: 0.2,
  },
  featHeartWrap: {
    position: 'absolute',
    top: 13,
    right: 13,
    zIndex: 3,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(11,14,19,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featBottom: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    zIndex: 2,
  },
  featLogoRing: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: LUX.bg,
    borderWidth: 1.5,
    borderColor: LUX.gold,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  featLogoImg: {
    width: '100%',
    height: '100%',
  },
  featLogoMonogram: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    color: LUX.goldBright,
  },
  featInfo: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  featTitle: {
    flexShrink: 1,
    fontFamily: fonts.displaySemiBold,
    fontSize: 19,
    lineHeight: 23,
    color: LUX.ivory,
  },
  featSub: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: 'rgba(238,234,244,0.78)',
  },
  featMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  featMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    maxWidth: '72%',
  },
  featMetaTxt: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: 'rgba(238,234,244,0.75)',
  },
  featPriceBox: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(11,14,19,0.72)',
    borderWidth: 1,
    borderColor: 'rgba(185,166,247,0.50)',
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: 92,
  },
  featPriceTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    lineHeight: 14,
    color: LUX.goldBright,
    textAlign: 'center',
  },

  /* ── 2-column grid card (right mockup) ── */
  gridWrap: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  gridCard: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
  },
  gridPhotoBox: {
    height: 120,
    width: '100%',
    backgroundColor: '#242133',
    position: 'relative',
  },
  gridHeartWrap: {
    position: 'absolute',
    zIndex: 3,
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(11,14,19,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridBody: {
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 3,
  },
  gridTitle: {
    flexShrink: 1,
    fontFamily: fonts.displaySemiBold,
    fontSize: 15,
    lineHeight: 19,
    color: LUX.ivory,
  },
  gridSub: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: LUX.muted,
  },
  gridFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginTop: 6,
  },
  gridLocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    flex: 1,
    minWidth: 0,
  },
  gridLocTxt: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: 'rgba(238,234,244,0.75)',
  },
  gridPricePill: {
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(11,14,19,0.65)',
    borderWidth: 1,
    borderColor: 'rgba(185,166,247,0.45)',
  },
  gridPriceTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    color: LUX.goldBright,
  },
}));
