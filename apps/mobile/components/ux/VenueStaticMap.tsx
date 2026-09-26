import { useMemo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';
import { cartoDarkTileUrl, clampTileY, latLngToTile, wrapTileX } from '@/lib/web-mercator';

const ZOOM = 15;
const COLS = 3;
const ROWS = 3;
const NIGHT = '#0B0E13';
const GOLD = '#D4AF37';
const MEDAL = 44;
const TIP = 7;

type Props = {
  lat: number;
  lng: number;
  height?: number;
  accessibilityLabel?: string;
};

/** Carte INVORA — tuiles nuit, cachet faucon au point GPS. */
export function VenueStaticMap({ lat, lng, height = 148, accessibilityLabel }: Props) {
  const mosaic = useMemo(() => {
    const { x, y, n } = latLngToTile(lat, lng, ZOOM);
    const x0 = Math.floor(x) - 1;
    const y0 = Math.floor(y) - 1;
    const tiles: { key: string; uri: string; row: number }[] = [];
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const tx = wrapTileX(x0 + col, n);
        const ty = clampTileY(y0 + row, n);
        tiles.push({
          key: `${tx}-${ty}-${row}-${col}`,
          uri: cartoDarkTileUrl(ZOOM, tx, ty),
          row,
        });
      }
    }
    return {
      tiles,
      pinLeft: ((x - x0) / COLS) * 100,
      pinTop: ((y - y0) / ROWS) * 100,
    };
  }, [lat, lng]);

  return (
    <View
      style={[styles.frame, { height }]}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="image"
    >
      <View style={styles.grid}>
        {Array.from({ length: ROWS }, (_, row) => (
          <View key={row} style={styles.row}>
            {mosaic.tiles
              .filter((t) => t.row === row)
              .map((t) => (
                <Image key={t.key} source={{ uri: t.uri }} style={styles.tile} />
              ))}
          </View>
        ))}
      </View>
      <LinearGradient
        colors={['rgba(11,14,19,0.22)', 'rgba(11,14,19,0.08)', 'rgba(11,14,19,0.42)']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View pointerEvents="none" style={styles.goldEdge} />
      <View
        pointerEvents="none"
        style={[
          styles.pin,
          {
            left: `${mosaic.pinLeft}%`,
            top: `${mosaic.pinTop}%`,
          },
        ]}
      >
        <View style={styles.medal}>
          <View style={styles.medalInner}>
            <Image
              source={INVORA_BRAND.symboleCard}
              style={styles.falcon}
              resizeMode="contain"
              accessible={false}
            />
          </View>
        </View>
        <View style={styles.tip} />
      </View>
      <Text style={styles.attr}>© OpenStreetMap</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: NIGHT,
  },
  grid: {
    ...StyleSheet.absoluteFillObject,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
  },
  tile: {
    flex: 1,
    height: '100%',
  },
  goldEdge: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(212,175,55,0.28)',
  },
  pin: {
    position: 'absolute',
    width: MEDAL,
    alignItems: 'center',
    marginLeft: -MEDAL / 2,
    marginTop: -(MEDAL + TIP - 1),
  },
  medal: {
    width: MEDAL,
    height: MEDAL,
    borderRadius: MEDAL / 2,
    backgroundColor: NIGHT,
    borderWidth: 1.5,
    borderColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 10,
    elevation: 8,
  },
  medalInner: {
    width: MEDAL - 10,
    height: MEDAL - 10,
    borderRadius: (MEDAL - 10) / 2,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(212,175,55,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  falcon: {
    width: MEDAL * 0.58,
    height: MEDAL * 0.58,
  },
  tip: {
    width: 0,
    height: 0,
    marginTop: -1,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: TIP,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: GOLD,
  },
  attr: {
    position: 'absolute',
    right: 6,
    bottom: 4,
    fontSize: 8,
    letterSpacing: 0.3,
    color: 'rgba(212,175,55,0.55)',
  },
});
