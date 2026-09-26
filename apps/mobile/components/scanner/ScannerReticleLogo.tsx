import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, type ViewStyle } from 'react-native';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';

/** Palette caméléon — même cycle que la coque scanner. */
export const SCANNER_CHROMA = [
  '#F6DE8B',
  '#EE8F5F',
  '#E4703A',
  '#D4AF37',
  '#C9A0E8',
  '#7AB8E8',
  '#6EE7C5',
  '#F6DE8B',
] as const;

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [
    Number.parseInt(h.slice(0, 2), 16),
    Number.parseInt(h.slice(2, 4), 16),
    Number.parseInt(h.slice(4, 6), 16),
  ];
}

function mixHex(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const u = Math.max(0, Math.min(1, t));
  const r = Math.round(ar + (br - ar) * u);
  const g = Math.round(ag + (bg - ag) * u);
  const bl = Math.round(ab + (bb - ab) * u);
  return `#${[r, g, bl].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
}

export function scannerChromaAt(progress: number): string {
  const n = SCANNER_CHROMA.length - 1;
  const scaled = ((((progress % 1) + 1) % 1) * n);
  const i = Math.min(n - 1, Math.floor(scaled));
  return mixHex(SCANNER_CHROMA[i]!, SCANNER_CHROMA[i + 1]!, scaled - i);
}

type Props = {
  size?: number;
  style?: ViewStyle;
};

/**
 * Logo viseur — couleur fluide + léger flottement lent.
 */
export function ScannerReticleLogo({ size = 72, style }: Props) {
  const chroma = useRef(new Animated.Value(0)).current;
  const drift = useRef(new Animated.Value(0)).current;
  const [tint, setTint] = useState<string>(SCANNER_CHROMA[0]);

  useEffect(() => {
    const listener = chroma.addListener(({ value }) => {
      setTint(scannerChromaAt(value));
    });
    const colorLoop = Animated.loop(
      Animated.timing(chroma, {
        toValue: 1,
        duration: 3800,
        easing: Easing.linear,
        useNativeDriver: false,
      }),
    );
    const driftLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(drift, {
          toValue: 1,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(drift, {
          toValue: 0,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    colorLoop.start();
    driftLoop.start();
    return () => {
      colorLoop.stop();
      driftLoop.stop();
      chroma.removeListener(listener);
    };
  }, [chroma, drift]);

  const translateY = drift.interpolate({
    inputRange: [0, 1],
    outputRange: [-5, 5],
  });
  const translateX = drift.interpolate({
    inputRange: [0, 1],
    outputRange: [-3, 3],
  });
  const scale = drift.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.04],
  });

  return (
    <Animated.View
      style={[
        styles.wrap,
        { width: size, height: size },
        style,
        {
          transform: [{ translateX }, { translateY }, { scale }],
        },
      ]}
      pointerEvents="none"
      accessible={false}
    >
      <Image
        source={INVORA_BRAND.symboleNoir}
        style={{
          width: size,
          height: size,
          tintColor: tint,
          opacity: 0.92,
        }}
        resizeMode="contain"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
