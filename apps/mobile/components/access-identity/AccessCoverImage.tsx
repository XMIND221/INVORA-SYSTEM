import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View, type ImageStyle, type StyleProp } from 'react-native';
import { Image } from 'expo-image';
import { prefetchCoverUri, isCoverPrefetched } from '@/lib/perf/cover-prefetch';

type Props = {
  uri: string | null | undefined;
  style?: StyleProp<ImageStyle>;
  /** Affiché tant que la couverture n'est pas prête (art SVG officiel, etc.). */
  fallback?: ReactNode;
};

/** Précharge une URI pour les passes / Supports. */
export function prefetchAccessCover(uri: string | null | undefined): void {
  void prefetchCoverUri(uri);
}

/**
 * Couverture événement progressive :
 * 1. affiche immédiatement le fallback (art officiel)
 * 2. précharge l'URI
 * 3. crossover vers la photo dès qu'elle est prête
 */
export function AccessCoverImage({ uri, style, fallback }: Props) {
  const clean = uri?.trim() || null;
  const [ready, setReady] = useState(() => (clean ? isCoverPrefetched(clean) : false));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    if (!clean) {
      setReady(false);
      return;
    }
    if (isCoverPrefetched(clean)) {
      setReady(true);
      return;
    }
    let cancelled = false;
    setReady(false);
    void prefetchCoverUri(clean).then((ok) => {
      if (cancelled) return;
      if (ok) setReady(true);
      else setFailed(true);
    });
    return () => {
      cancelled = true;
    };
  }, [clean]);

  const showPhoto = Boolean(clean && ready && !failed);

  return (
    <View style={styles.shell} pointerEvents="none">
      {!showPhoto ? fallback : null}
      {clean && !failed ? (
        <Image
          source={{ uri: clean }}
          style={[styles.image, style, !showPhoto && styles.hidden]}
          contentFit="cover"
          cachePolicy="memory-disk"
          recyclingKey={clean}
          onLoad={() => setReady(true)}
          onError={() => setFailed(true)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    ...StyleSheet.absoluteFillObject,
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  hidden: {
    opacity: 0,
  },
});
