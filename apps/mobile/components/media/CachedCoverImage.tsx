import { memo, useCallback, useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ImageStyle,
  type ViewStyle,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { motherCardImageSource } from '@/lib/mother-cards/resolve-asset-uri';
import {
  listCoverPackModule,
  peekAssetModuleLocalUri,
  resolveAssetModuleLocalUri,
} from '@/lib/perf/list-cover-source';
import { prefetchCoverUri } from '@/lib/perf/cover-prefetch';

type Props = {
  uri?: string | null;
  source?: ImageSourcePropType | null;
  /** Module pack à matérialiser en file:// (Expo Go). */
  packModule?: number | null;
  style?: StyleProp<ImageStyle | ViewStyle>;
  placeholderColors?: readonly string[];
  contentFit?: 'cover' | 'contain' | 'fill';
  recyclingKey?: string;
  absoluteFill?: boolean;
  priority?: 'low' | 'normal' | 'high';
};

function asExpoSource(src: ImageSourcePropType | null): ImageSourcePropType | null {
  return src ?? null;
}

/**
 * Couverture liste — placeholder gradient → pack local / URI cache expo-image.
 * Jamais de re-download si déjà en mémoire-disque expo-image ou file:// pack.
 */
function CachedCoverImageInner({
  uri,
  source: sourceProp,
  packModule,
  style,
  placeholderColors = ['#1a1520', '#0c0a09'],
  contentFit = 'cover',
  recyclingKey,
  absoluteFill = true,
  priority = 'normal',
}: Props) {
  const [resolved, setResolved] = useState<ImageSourcePropType | null>(() => {
    if (typeof sourceProp === 'number') {
      const local = peekAssetModuleLocalUri(sourceProp);
      return local ? { uri: local } : sourceProp;
    }
    if (sourceProp) return sourceProp;
    if (packModule != null) {
      const local = peekAssetModuleLocalUri(packModule);
      return local ? { uri: local } : packModule;
    }
    return motherCardImageSource(uri) ?? null;
  });

  useEffect(() => {
    let cancelled = false;
    const mod = packModule ?? (typeof sourceProp === 'number' ? sourceProp : null);

    if (mod != null) {
      const peek = peekAssetModuleLocalUri(mod);
      setResolved(peek ? { uri: peek } : mod);
      void resolveAssetModuleLocalUri(mod).then((local) => {
        if (!cancelled && local) setResolved({ uri: local });
      });
      return () => {
        cancelled = true;
      };
    }

    const fromUri = motherCardImageSource(uri) ?? sourceProp ?? null;
    setResolved(fromUri);

    const http = typeof uri === 'string' && /^https?:\/\//i.test(uri.trim()) ? uri.trim() : null;
    if (http) {
      void prefetchCoverUri(http);
    }

    return () => {
      cancelled = true;
    };
  }, [uri, sourceProp, packModule]);

  const onError = useCallback(() => {
    setResolved(null);
  }, []);

  const layoutStyle = absoluteFill ? styles.fill : undefined;
  const gradientColors =
    placeholderColors.length >= 2
      ? ([placeholderColors[0], placeholderColors[placeholderColors.length - 1]] as [
          string,
          string,
        ])
      : (['#1a1520', '#0c0a09'] as [string, string]);

  const expoSource = asExpoSource(resolved);

  return (
    <View style={[layoutStyle, style as ViewStyle, !absoluteFill && styles.clip]}>
      <LinearGradient colors={gradientColors} style={StyleSheet.absoluteFill} />
      {expoSource ? (
        <Image
          source={expoSource}
          style={styles.fill}
          contentFit={contentFit === 'contain' ? 'contain' : contentFit === 'fill' ? 'fill' : 'cover'}
          cachePolicy="memory-disk"
          recyclingKey={recyclingKey}
          priority={priority}
          transition={180}
          onError={onError}
        />
      ) : null}
    </View>
  );
}

export const CachedCoverImage = memo(CachedCoverImageInner);

export { listCoverPackModule };

const styles = StyleSheet.create({
  fill: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  clip: {
    overflow: 'hidden',
  },
});
