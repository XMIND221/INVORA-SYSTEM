import { StyleSheet, View } from 'react-native';
import { PremiumTextureOverlay } from '@/lib/kits/premium-texture-overlay';
import type { StudioColorPackMeta } from '@/lib/studio/studio-tune';

const PREVIEW_W = 64;
const PREVIEW_H = 44;

type Props = {
  pack: StudioColorPackMeta;
};

/** Mini aperçu texture + couleurs pour le rail de packs */
export function ColorPackPreview({ pack }: Props) {
  const palette = pack.palette ?? {
    primary: pack.swatch[0],
    accent: pack.swatch[1],
    surface: pack.swatch[2],
    text: pack.contrastMode === 'dark' ? '#C9C9C9' : '#4A4A4A',
    ink: pack.contrastMode === 'dark' ? '#FFFFFF' : '#111111',
  };

  return (
    <View style={styles.wrap}>
      <View style={[styles.base, { backgroundColor: palette.surface }]}>
        {pack.textureKind !== 'none' ? (
          <PremiumTextureOverlay
            width={PREVIEW_W}
            height={PREVIEW_H}
            textureId={pack.textureId}
            textureKind={pack.textureKind}
            palette={palette}
            opacity={pack.textureOpacity}
          />
        ) : null}
        <View style={styles.stripes}>
          <View style={[styles.stripe, { backgroundColor: palette.primary }]} />
          <View style={[styles.stripe, { backgroundColor: palette.accent }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  base: {
    width: PREVIEW_W,
    height: PREVIEW_H,
    position: 'relative',
    overflow: 'hidden',
  },
  stripes: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    height: 6,
  },
  stripe: { flex: 1 },
});
