// INVORA — ouverture de l'app avec le logo final (décembre 2026), en or comme le logo officiel.
// Symbole qui se pose, halo doux, puis le mot INVORA. ~2,6 s, toucher pour passer.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, View } from 'react-native';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';

export const BRAND_OPENING_VERSION = 'logo-final-or-2026-12';

const session = globalThis as { __invoraBrandOpening?: string };
export async function hasPlayedBrandOpening(): Promise<boolean> {
  return session.__invoraBrandOpening === BRAND_OPENING_VERSION;
}
export async function markBrandOpeningPlayed(): Promise<void> {
  session.__invoraBrandOpening = BRAND_OPENING_VERSION;
}

const BG = '#0B0E13';
const HOLD_MS = 2600;
const SAFETY_MS = 8000;

type Props = { onFinished: () => void; onReady?: () => void };

export default function InvoraBrandOpening({ onFinished, onReady }: Props) {
  const sym = useRef(new Animated.Value(0)).current;
  const halo = useRef(new Animated.Value(0)).current;
  const word = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const done = useRef(false);
  const closed = useRef(false);

  /** Ferme une seule fois, même si l'animation ne tourne pas (onglet caché, navigateur en arrière-plan). */
  const close = () => {
    if (closed.current) return;
    closed.current = true;
    onFinished();
  };

  const finish = () => {
    if (done.current) return;
    done.current = true;
    Animated.timing(fade, { toValue: 0, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(
      () => close(),
    );
    setTimeout(close, 600);
  };

  useEffect(() => {
    onReady?.();
    Animated.parallel([
      Animated.timing(sym, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.sequence([
        Animated.delay(250),
        Animated.timing(halo, { toValue: 1, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.delay(900),
        Animated.timing(word, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
    ]).start();
    const t = setTimeout(finish, HOLD_MS);
    const safety = setTimeout(close, SAFETY_MS);
    return () => {
      clearTimeout(t);
      clearTimeout(safety);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une seule lecture
  }, []);

  return (
    <Animated.View style={[styles.root, { opacity: fade }]}>
      <Pressable style={styles.center} onPress={finish} accessibilityLabel="INVORA">
        <View style={styles.markWrap}>
          <Animated.View
            style={[
              styles.halo,
              {
                opacity: halo.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0.16, 0.07] }),
                transform: [{ scale: halo.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.25] }) }],
              },
            ]}
          />
          <Animated.Image
            source={INVORA_BRAND.symbole}
            resizeMode="contain"
            style={[
              styles.symbol,
              {
                opacity: sym,
                transform: [{ scale: sym.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }],
              },
            ]}
          />
        </View>
        <Animated.View
          style={{
            opacity: word,
            transform: [{ translateY: word.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }],
          }}
        >
          <Image source={INVORA_BRAND.typographieNuit} resizeMode="contain" style={styles.word} />
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

export { InvoraBrandOpening };

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, backgroundColor: BG, zIndex: 9999, elevation: 9999 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 28 },
  markWrap: { width: 168, height: 168, alignItems: 'center', justifyContent: 'center' },
  halo: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#9D88E6',
  },
  symbol: { width: 156, height: 156 },
  word: { width: 176, height: 36 },
});
