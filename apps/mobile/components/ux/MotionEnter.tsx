import { useEffect, useRef, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, type ViewStyle } from 'react-native';
import { FLOW_MOTION, motionForPreset, type MotionPreset } from '@/design/motion-system';

export type MotionEnterSpring = {
  damping: number;
  stiffness: number;
  mass?: number;
  overshootClamping?: boolean;
};

type Props = {
  children: ReactNode;
  delay?: number;
  style?: ViewStyle;
  preset?: MotionPreset;
  fromY?: number;
  spring?: MotionEnterSpring;
};

/** Point d'entrée unique pour les animations d'écran INVORA. */
export function MotionEnter({
  children,
  delay = 0,
  style,
  preset = FLOW_MOTION.card,
  fromY,
  spring,
}: Props) {
  const spec = motionForPreset(preset);
  const native = Platform.OS !== 'web';
  const startY = fromY ?? spec.translateY;
  const opacity = useRef(new Animated.Value(spec.opacity)).current;
  const translateY = useRef(new Animated.Value(startY)).current;
  const scale = useRef(new Animated.Value(spring ? 1 : spec.scale)).current;

  useEffect(() => {
    let alive = true;

    const run = (reduce: boolean) => {
      if (!alive) return;
      if (reduce) {
        opacity.setValue(1);
        translateY.setValue(0);
        scale.setValue(1);
        return;
      }
      if (spring) {
        Animated.parallel([
          Animated.spring(translateY, {
            toValue: 0,
            delay,
            damping: spring.damping,
            stiffness: spring.stiffness,
            mass: spring.mass,
            overshootClamping: spring.overshootClamping,
            useNativeDriver: native,
          }),
          Animated.timing(opacity, {
            toValue: 1,
            delay,
            duration: 320,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: native,
          }),
        ]).start();
        return;
      }
      const totalDelay = delay + spec.delay;
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: spec.duration,
          delay: totalDelay,
          useNativeDriver: native,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          delay: totalDelay,
          damping: spec.spring.damping,
          stiffness: spec.spring.stiffness,
          useNativeDriver: native,
        }),
        Animated.spring(scale, {
          toValue: 1,
          delay: totalDelay,
          damping: spec.spring.damping,
          stiffness: spec.spring.stiffness,
          useNativeDriver: native,
        }),
      ]).start();
    };

    AccessibilityInfo.isReduceMotionEnabled().then(run).catch(() => run(false));
    return () => {
      alive = false;
    };
  }, [delay, native, opacity, scale, spec, spring, translateY]);

  return (
    <Animated.View style={[{ opacity, transform: [{ translateY }, { scale }] }, style]}>
      {children}
    </Animated.View>
  );
}
