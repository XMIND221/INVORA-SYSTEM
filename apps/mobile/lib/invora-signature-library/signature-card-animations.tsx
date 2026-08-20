import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, View, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { FormFamily } from './types';

type OverlayProps = {
  width: number;
  height: number;
  accent?: string;
  text?: string;
};

/** Brillance traversante — équivalent web `.inv-shine` */
export function CardShineOverlay({ width }: OverlayProps) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(progress, {
          toValue: 1,
          duration: 2800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.delay(1400),
        Animated.timing(progress, { toValue: 0, duration: 0, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [progress]);

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-width * 1.2, width * 1.2],
  });

  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      <Animated.View
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          width: width * 0.55,
          transform: [{ translateX }, { rotate: '18deg' }],
        }}
      >
        <LinearGradient
          colors={['transparent', 'rgba(255,255,255,0.14)', 'rgba(255,255,255,0.28)', 'rgba(255,255,255,0.14)', 'transparent']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </Animated.View>
  );
}

/** Iridescence holographique — `.inv-holo-sheen` */
export function HoloSheenOverlay() {
  const shift = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(shift, {
          toValue: 1,
          duration: 7000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(shift, {
          toValue: 0,
          duration: 7000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [shift]);

  const opacity = shift.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.35, 0.75, 0.35] });
  const translateX = shift.interpolate({ inputRange: [0, 1], outputRange: [-30, 30] });

  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity, transform: [{ translateX }] }]}>
      <LinearGradient
        colors={[
          'transparent',
          'rgba(255,0,170,0.18)',
          'rgba(0,200,255,0.18)',
          'rgba(120,255,180,0.16)',
          'rgba(255,220,0,0.14)',
          'transparent',
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  );
}

/** Ligne de scan — `.inv-scanline` */
export function ScanlineOverlay({ accent = '#3ad1c4' }: { accent?: string }) {
  const y = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(y, {
        toValue: 1,
        duration: 2600,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [y]);

  const translateY = y.interpolate({ inputRange: [0, 1], outputRange: ['-8%', '108%'] });

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        height: 2,
        transform: [{ translateY }],
        backgroundColor: accent,
        opacity: 0.55,
        shadowColor: accent,
        shadowOpacity: 0.8,
        shadowRadius: 8,
      }}
    />
  );
}

/** Point actif pulsant — `.inv-live-dot` */
export function PulseDot({ color, size }: { color: string; size: number }) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1.15] });
  const opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.45, 1] });

  return (
    <Animated.View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        transform: [{ scale }],
        opacity,
        shadowColor: color,
        shadowOpacity: 0.9,
        shadowRadius: size,
      }}
    />
  );
}

/** Entrée carte — `.inv-rise` */
export function CardEntrance({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 580,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [anim]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: anim,
          transform: [
            {
              translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }),
            },
            {
              scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.985, 1] }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

export function overlaysForFamily(family: FormFamily): ('shine' | 'holo' | 'scanline')[] {
  if (family === 'holographic') return ['shine', 'holo'];
  if (family === 'access') return ['shine', 'scanline'];
  return ['shine'];
}
