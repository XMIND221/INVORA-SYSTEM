import type { StyleKit } from '@/lib/style-kits/types';
import { StyleSheet, View } from 'react-native';
import { colors, radius } from '@/constants/theme';

type Props = {
  kit: StyleKit;
  size?: number;
};

/** Silhouette layout — reflète hierarchy + photoZone + contentFlow */
export function SignatureLayoutThumb({ kit, size = 36 }: Props) {
  const w = size;
  const h = Math.round(size * 1.28);
  const pad = Math.max(3, Math.round(size * 0.08));

  return (
    <View
      style={[
        styles.frame,
        {
          width: w,
          height: h,
          backgroundColor: kit.palette.primary,
          borderColor: kit.palette.accent,
        },
      ]}
    >
      {renderLayout(kit, w, h, pad)}
      {kit.frame.style !== 'hairline' && kit.frame.style !== 'none' ? (
        <View style={[styles.frameAccent, { borderColor: kit.palette.accent }]} />
      ) : null}
      {kit.ornament.position === 'top-band' ? (
        <View style={[styles.topBand, { backgroundColor: kit.palette.accent }]} />
      ) : null}
      {kit.layout.hierarchy === 'neo-terminal' ? (
        <View style={[styles.neonRail, { backgroundColor: kit.palette.accent }]} />
      ) : null}
    </View>
  );
}

function renderLayout(kit: StyleKit, w: number, h: number, pad: number) {
  const { layout } = kit;
  const accent = kit.palette.accent;
  const text = kit.palette.text;

  if (layout.contentFlow === 'split' || layout.hierarchy === 'editorial-asymmetric') {
    return (
      <>
        <View style={[styles.splitLeft, { left: pad, top: pad, bottom: pad, width: w * 0.38, backgroundColor: accent, opacity: 0.75 }]} />
        <View style={[styles.bar, { right: pad + 2, top: h * 0.22, width: w * 0.48, backgroundColor: text }]} />
        <View style={[styles.barThin, { right: pad + 2, top: h * 0.38, width: w * 0.35, backgroundColor: text, opacity: 0.7 }]} />
      </>
    );
  }

  if (layout.hierarchy === 'swiss-grid') {
    return (
      <>
        <View style={[styles.bar, { left: pad, right: pad, top: pad + 2, height: 3, backgroundColor: text }]} />
        <View style={[styles.photo, { left: pad, right: pad, top: pad + 8, height: h * 0.42, backgroundColor: accent, opacity: 0.65 }]} />
        <View style={[styles.barThin, { left: pad, right: pad, bottom: pad + 6, height: 2, backgroundColor: text }]} />
      </>
    );
  }

  if (layout.photoZone === 'circle') {
    const d = w * 0.42;
    return (
      <>
        <View
          style={{
            position: 'absolute',
            top: pad + 4,
            left: (w - d) / 2,
            width: d,
            height: d,
            borderRadius: d / 2,
            backgroundColor: accent,
            opacity: 0.8,
          }}
        />
        <View style={[styles.bar, { left: pad, right: pad, bottom: h * 0.28, height: 3, backgroundColor: text }]} />
      </>
    );
  }

  if (layout.contentFlow === 'overlay' && layout.titleZone === 'bottom') {
    return (
      <>
        <View style={[StyleSheet.absoluteFillObject, { backgroundColor: accent, opacity: 0.35 }]} />
        <View style={[styles.bar, { left: pad, right: pad, bottom: pad + 4, height: 4, backgroundColor: text }]} />
        <View style={[styles.barThin, { left: pad + 4, right: pad + 4, bottom: pad + 12, height: 2, backgroundColor: text, opacity: 0.6 }]} />
      </>
    );
  }

  if (layout.photoZone === 'top-half') {
    return (
      <>
        <View style={[styles.photo, { left: pad, right: pad, top: pad, height: h * 0.45, backgroundColor: accent, opacity: 0.7 }]} />
        <View style={[styles.bar, { left: pad, right: pad, bottom: h * 0.32, height: 3, backgroundColor: text }]} />
        <View style={[styles.barThin, { left: pad, right: pad, bottom: pad + 4, height: 2, backgroundColor: text, opacity: 0.65 }]} />
      </>
    );
  }

  if (layout.hierarchy === 'neo-terminal') {
    return (
      <>
        <View style={[styles.photo, { left: pad, right: pad, top: pad, bottom: pad, backgroundColor: accent, opacity: 0.25 }]} />
        <View style={[styles.bar, { left: pad + 6, right: pad, top: pad + 6, height: 4, backgroundColor: text }]} />
      </>
    );
  }

  // monument-center default
  return (
    <>
      <View style={[styles.photo, { left: pad, right: pad, top: pad, bottom: pad, backgroundColor: accent, opacity: 0.3 }]} />
      <View style={[styles.bar, { left: pad + 4, right: pad + 4, top: h * 0.42, height: 4, backgroundColor: text }]} />
      <View style={[styles.barThin, { left: pad + 8, right: pad + 8, top: h * 0.52, height: 2, backgroundColor: text, opacity: 0.6 }]} />
    </>
  );
}

export function fontPairLabel(kit: StyleKit): string {
  return `${kit.typography.display.slug} · ${kit.typography.body.slug}`;
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: radius.sm,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  photo: { position: 'absolute', borderRadius: 2 },
  bar: { position: 'absolute', borderRadius: 1 },
  barThin: { position: 'absolute', borderRadius: 1 },
  splitLeft: { position: 'absolute', borderRadius: 2 },
  frameAccent: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 1.5,
    borderRadius: radius.sm,
    opacity: 0.35,
  },
  topBand: { position: 'absolute', top: 0, left: 0, right: 0, height: 4, opacity: 0.85 },
  neonRail: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, opacity: 0.9 },
});
