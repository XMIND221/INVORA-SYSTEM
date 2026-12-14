import { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, View, type ViewStyle } from 'react-native';
import { INVORA_BRAND, INVORA_BRAND_COLORS } from '@/lib/invora-brand-assets';

type Props = {
  /** Diamètre du médaillon. */
  size?: number;
  style?: ViewStyle;
  /** Onde lumineuse : coupée pendant la validation / le résultat. */
  active?: boolean;
};

const GOLD = INVORA_BRAND_COLORS.gold;

/**
 * Médaillon central du viseur : logo INVORA dans un disque nuit, anneau or,
 * onde douce qui s’élargit (écho du logo au centre des QR INVORA).
 */
export function ScannerReticleLogo({ size = 76, style, active = true }: Props) {
  const wave = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!active) {
      wave.stopAnimation();
      wave.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.timing(wave, {
        toValue: 1,
        duration: 2400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [active, wave]);

  const ring = (delay: number) => {
    const t = wave.interpolate({
      inputRange: [0, delay, 1],
      outputRange: [0, 0, 1],
      extrapolate: 'clamp',
    });
    return {
      opacity: t.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.5, 0] }),
      transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [1, 1.55] }) }],
    };
  };

  const r = size / 2;

  return (
    <View
      style={[styles.wrap, { width: size, height: size }, style]}
      pointerEvents="none"
      accessible={false}
    >
      <Animated.View style={[styles.wave, { width: size, height: size, borderRadius: r }, ring(0)]} />
      <Animated.View style={[styles.wave, { width: size, height: size, borderRadius: r }, ring(0.35)]} />
      <View style={[styles.disc, { width: size, height: size, borderRadius: r }]}>
        <View style={[styles.innerRing, { width: size - 8, height: size - 8, borderRadius: r - 4 }]} />
        <Image
          source={INVORA_BRAND.symbole}
          style={{ width: size * 0.56, height: size * 0.56 }}
          resizeMode="contain"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  wave: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: GOLD,
  },
  disc: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(11,14,19,0.78)',
    borderWidth: 2,
    borderColor: GOLD,
    shadowColor: GOLD,
    shadowOpacity: 0.45,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
  innerRing: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.35)',
  },
});
