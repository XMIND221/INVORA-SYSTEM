import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

/**
 * Reflet doux qui traverse un bouton rond (symbole INVORA) de temps en temps.
 * À placer en enfant d'un conteneur `overflow: 'hidden'` de taille `size`.
 */
export function LogoGlint({ size, delay = 0, period = 3600 }: { size: number; delay?: number; period?: number }) {
  const t = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(t, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.delay(Math.max(0, period - 1100 - delay)),
        Animated.timing(t, { toValue: 0, duration: 0, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [t, delay, period]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.band,
        {
          width: size * 0.55,
          height: size * 2,
          top: -size / 2,
          transform: [
            { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [-size, size * 1.2] }) },
            { rotate: '20deg' },
          ],
        },
      ]}
    >
      <LinearGradient
        colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.22)', 'rgba(255,255,255,0)']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  );
}

/** Respiration lente (échelle 1 → 1.04) pour un bouton au repos. */
export function useBreath(enabled = true, period = 2800) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!enabled) {
      v.stopAnimation();
      v.setValue(0);
      return;
    }
    const half = period / 2;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: half, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: half, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [enabled, period, v]);
  return v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] });
}

const styles = StyleSheet.create({
  band: { position: 'absolute', left: 0 },
});
