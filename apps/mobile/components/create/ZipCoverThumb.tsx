import { memo, useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import {
  peekAssetModuleLocalUri,
  resolveAssetModuleLocalUri,
} from '@/lib/perf/list-cover-source';
import { radius } from '@/constants/theme';

type Props = {
  /** Module Metro `require(jpg)` du pack ZIP. */
  assetModule?: number | null;
  accent: string;
  accentSoft: string;
  icon?: InvoraIconName;
  style?: StyleProp<ViewStyle>;
  width?: number;
  height?: number;
  /** Remplit le parent (couverture plein cadre). */
  fill?: boolean;
  borderRadius?: number;
};

/** Alias — même cache que la liste événements (pas de double downloadAsync). */
export function resolveCoverModuleUri(assetModule: number): Promise<string | null> {
  return resolveAssetModuleLocalUri(assetModule);
}

export function coverSourceForModule(assetModule: number): ImageSourcePropType {
  const cached = peekAssetModuleLocalUri(assetModule);
  return cached ? { uri: cached } : assetModule;
}

/**
 * Vignette couverture ZIP.
 * Sur Expo Go, `source={requireId}` peut rester noir via Metro LAN —
 * on force `Asset.downloadAsync` → `localUri` fichier local (cache partagé).
 */
function ZipCoverThumbInner({
  assetModule,
  accent,
  accentSoft,
  icon = 'sparkles',
  style,
  width = 48,
  height = 68,
  fill = false,
  borderRadius,
}: Props) {
  const [source, setSource] = useState<ImageSourcePropType | null>(() => {
    if (assetModule == null || !Number.isFinite(assetModule)) return null;
    const cached = peekAssetModuleLocalUri(assetModule);
    return cached ? { uri: cached } : assetModule;
  });

  useEffect(() => {
    let cancelled = false;

    if (assetModule == null || !Number.isFinite(assetModule)) {
      setSource(null);
      return;
    }

    const cached = peekAssetModuleLocalUri(assetModule);
    if (cached) {
      setSource({ uri: cached });
      return;
    }

    setSource(assetModule);

    void resolveAssetModuleLocalUri(assetModule).then((uri) => {
      if (!cancelled && uri) setSource({ uri });
    });

    return () => {
      cancelled = true;
    };
  }, [assetModule]);

  return (
    <View
      style={[
        styles.wrap,
        fill ? styles.fill : { width, height },
        {
          borderColor: `${accent}55`,
          borderRadius: borderRadius ?? (fill ? 0 : radius.sm),
        },
        style,
      ]}
    >
      <LinearGradient
        colors={[accent, accentSoft]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {source ? (
        <Image
          source={source}
          style={styles.img}
          contentFit="cover"
          cachePolicy="memory-disk"
          recyclingKey={String(assetModule)}
        />
      ) : (
        <View style={styles.iconCenter} pointerEvents="none">
          <InvoraIcon name={icon} size={fill ? 28 : 18} color="#FFFFFF" variant="filled" />
        </View>
      )}
    </View>
  );
}

export const ZipCoverThumb = memo(ZipCoverThumbInner);

export function prefetchFamilyCoverModules(modules: Array<number | null | undefined>): void {
  for (const mod of modules) {
    if (mod == null || !Number.isFinite(mod)) continue;
    void resolveAssetModuleLocalUri(mod);
  }
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radius.sm,
    overflow: 'hidden',
    borderWidth: 1,
    backgroundColor: '#121212',
  },
  fill: {
    ...StyleSheet.absoluteFillObject,
    width: undefined,
    height: undefined,
    borderWidth: 0,
  },
  img: {
    ...StyleSheet.absoluteFillObject,
  },
  iconCenter: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
