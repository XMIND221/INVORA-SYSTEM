import { Image, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import type { GeoPoint } from '@/lib/geo-distance';
import { distanceLabelBetween, isValidGeoPoint } from '@/lib/geo-distance';
import {
  openAddressInMaps,
  openDirectionsTo,
  staticMapImageUrl,
} from '@/lib/open-directions';
import { feedback } from '@/lib/feedback';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  title: string;
  address?: string | null;
  city?: string | null;
  locationLat?: number | null;
  locationLng?: number | null;
  visitorCoords?: GeoPoint | null;
  /** Sous l’identité — carte compacte, CTA secondaire. */
  compact?: boolean;
};

/**
 * Section Localisation — fiche établissement visiteur.
 * Carte statique OSM si coords ; sinon adresse seule.
 */
export function VenueLocationSection({
  title,
  address,
  city,
  locationLat,
  locationLng,
  visitorCoords,
  compact = false,
}: Props) {
  useTheme();
  const point =
    locationLat != null && locationLng != null
      ? { lat: locationLat, lng: locationLng }
      : null;
  const hasCoords = isValidGeoPoint(point);
  const placeLine = [address, city].filter(Boolean).join(' · ') || null;
  const distanceLabel =
    hasCoords && visitorCoords
      ? distanceLabelBetween(visitorCoords, point)
      : null;

  if (!placeLine && !hasCoords) {
    return null;
  }

  async function onDirections() {
    if (hasCoords && point) {
      const res = await openDirectionsTo(point, title);
      if (!res.opened) {
        feedback.error(res.error ?? 'Itinéraire indisponible');
      }
      return;
    }
    if (placeLine) {
      const ok = await openAddressInMaps(placeLine);
      if (!ok) feedback.error('Impossible d’ouvrir Maps');
    }
  }

  return (
    <SurfaceCard elevated hairline style={styles.wrap}>
      {compact ? null : <SectionEyebrow mono>Localisation</SectionEyebrow>}

      {hasCoords && point ? (
        <PressableClean
          onPress={() => void onDirections()}
          pressedOpacity={0.96}
          accessibilityRole="button"
          accessibilityLabel={`Carte de ${title}. S’y rendre`}
        >
          <View style={[styles.mapFrame, compact && styles.mapFrameCompact]}>
            <Image
              source={{ uri: staticMapImageUrl(point) }}
              style={[styles.map, compact && styles.mapCompact]}
              accessibilityLabel={`Carte de ${title}`}
            />
          </View>
        </PressableClean>
      ) : null}

      {compact ? null : (
        <View style={styles.copy}>
          <View style={styles.addrRow}>
            <InvoraIcon name="location" size={16} color={colors.goldSoft} />
            <View style={styles.addrText}>
              <Text style={styles.title} numberOfLines={2}>
                {title}
              </Text>
              {placeLine ? (
                <Text style={styles.address} numberOfLines={3}>
                  {placeLine}
                </Text>
              ) : null}
            </View>
          </View>

          {distanceLabel ? (
            <Text
              style={styles.distance}
              accessibilityLabel={`Distance ${distanceLabel} de vous`}
            >
              {distanceLabel} de vous
            </Text>
          ) : null}
        </View>
      )}

      <CtaButton
        label="S’y rendre"
        variant={compact ? 'glass' : 'braise'}
        onPress={() => void onDirections()}
        style={styles.cta}
        icon={
          <InvoraIcon
            name="compass"
            size={18}
            color={compact ? colors.goldSoft : colors.background}
          />
        }
      />

      {!hasCoords && placeLine ? (
        <PressableClean
          onPress={() => void openAddressInMaps(placeLine)}
          pressedOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Ouvrir l’adresse dans Maps"
        >
          <Text style={styles.fallbackLink}>Ouvrir l’adresse dans Maps</Text>
        </PressableClean>
      ) : null}
    </SurfaceCard>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.sm },
  mapFrame: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  mapFrameCompact: {
    borderRadius: radius.md,
  },
  map: {
    width: '100%',
    height: 160,
    backgroundColor: colors.surfaceElevated,
  },
  mapCompact: {
    height: 112,
  },
  copy: { gap: spacing.xs },
  addrRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  addrText: { flex: 1, minWidth: 0, gap: 2 },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: -0.2,
    color: colors.textPrimary,
  },
  address: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  distance: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    letterSpacing: 0.4,
    color: colors.goldSoft,
    marginLeft: 28,
  },
  cta: { marginTop: spacing.xs },
  fallbackLink: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
  },
}));
