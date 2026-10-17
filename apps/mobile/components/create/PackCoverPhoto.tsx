import { Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import { packCoverSource } from '@/lib/mother-cards/cover-module';
import { motherCardImageSource } from '@/lib/mother-cards/resolve-asset-uri';

type Props = {
  assetModule?: unknown;
  fallbackUri?: string | null;
};

/** Sans width/height du JPG — sinon RN pose l’Image à 2000px. */
function displaySource(
  assetModule: unknown,
  fallbackUri?: string | null,
): ImageSourcePropType | null {
  const raw = packCoverSource(assetModule) ?? motherCardImageSource(fallbackUri) ?? null;
  if (raw == null) return null;
  if (typeof raw === 'number') return raw;
  if (typeof raw === 'object' && raw && 'uri' in raw) {
    const uri = (raw as { uri?: string }).uri;
    if (typeof uri === 'string' && uri.trim()) return { uri };
  }
  return raw;
}

function sourceKey(source: ImageSourcePropType): string {
  if (typeof source === 'number') return `mod-${source}`;
  if (typeof source === 'object' && source && 'uri' in source && typeof source.uri === 'string') {
    return source.uri;
  }
  return 'cover';
}

/** Couverture propre au fichier du pack — une vue par asset, pas de recyclage. */
export function PackCoverPhoto({ assetModule, fallbackUri }: Props) {
  const source = displaySource(assetModule, fallbackUri);
  if (!source) return null;
  return (
    <View style={styles.slot} pointerEvents="none" collapsable={false}>
      <Image key={sourceKey(source)} source={source} style={styles.img} resizeMode="cover" />
    </View>
  );
}

const styles = StyleSheet.create({
  slot: {
    ...StyleSheet.absoluteFillObject,
  },
  img: {
    width: '100%',
    height: '100%',
  },
});
