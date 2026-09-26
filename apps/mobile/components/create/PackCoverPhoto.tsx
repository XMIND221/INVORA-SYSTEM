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

/** Remplit le cadre de la tuile (`cover`), à la taille du cadre pas du fichier. */
export function PackCoverPhoto({ assetModule, fallbackUri }: Props) {
  const source = displaySource(assetModule, fallbackUri);
  if (!source) return null;
  return (
    <View style={styles.slot} pointerEvents="none">
      <Image source={source} style={styles.img} resizeMode="cover" />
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
