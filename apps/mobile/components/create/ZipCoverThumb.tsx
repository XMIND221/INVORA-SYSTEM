import { memo } from 'react';
import { Image, StyleSheet, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { packCoverSource } from '@/lib/mother-cards/cover-module';
import { motherCardImageSource } from '@/lib/mother-cards/resolve-asset-uri';
import { radius } from '@/constants/theme';

type Props = {
  /** Module Metro `require(jpg)` du pack ZIP. */
  assetModule?: unknown;
  fallbackUri?: string | null;
  accent: string;
  accentSoft: string;
  icon?: InvoraIconName;
  style?: StyleProp<ViewStyle>;
  width?: number;
  height?: number;
  fill?: boolean;
  borderRadius?: number;
};

export function resolveCoverModuleUri(_assetModule: number): Promise<string | null> {
  return Promise.resolve(null);
}

export function coverSourceForModule(assetModule: unknown) {
  return packCoverSource(assetModule);
}

function ZipCoverThumbInner({
  assetModule,
  fallbackUri,
  accent,
  accentSoft,
  icon = 'sparkles',
  style,
  width = 48,
  height = 68,
  fill = false,
  borderRadius,
}: Props) {
  const source =
    packCoverSource(assetModule) ?? motherCardImageSource(fallbackUri) ?? null;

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
          key={coverKey(source)}
          source={source}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.iconCenter} pointerEvents="none">
          <InvoraIcon name={icon} size={fill ? 28 : 18} color="#FFFFFF" variant="filled" />
        </View>
      )}
    </View>
  );
}

function coverKey(source: ImageSourcePropType): string {
  if (typeof source === 'number') return `mod-${source}`;
  if (typeof source === 'object' && source && 'uri' in source && typeof source.uri === 'string') {
    return source.uri;
  }
  return 'cover';
}

export const ZipCoverThumb = memo(ZipCoverThumbInner);

export function prefetchFamilyCoverModules(_modules: Array<unknown>): void {
  // Les JPG pack sont bundlés — pas de prefetch réseau.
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
    borderWidth: 0,
    borderRadius: 0,
  },
  iconCenter: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
