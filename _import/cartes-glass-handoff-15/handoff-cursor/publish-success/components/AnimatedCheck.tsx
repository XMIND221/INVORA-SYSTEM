// Coche du badge « Publié », dessinée trait par trait (760 → 1020 ms).
// strokeDashoffset n'est pas supporté par le native driver : animation très courte, sur le thread JS.
import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Platform } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { PUBLISH_SUCCESS_COLORS as C, PUBLISH_SUCCESS_EASING as E, PUBLISH_SUCCESS_TOP as P } from './publishSuccessMotion';

const APath = Animated.createAnimatedComponent(Path);

export function AnimatedCheck({ size = 13, color = C.ink, strokeWidth = 3.2 }: { size?: number; color?: string; strokeWidth?: number }) {
  const skip = Platform.OS === 'web';
  const off = useRef(new Animated.Value(skip ? 0 : 24)).current;

  useEffect(() => {
    if (skip) return;
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (!alive) return;
      if (reduce) off.setValue(0);
      else Animated.timing(off, { toValue: 0, delay: P.check.delay, duration: P.check.duration, easing: E.inOut, useNativeDriver: false }).start();
    });
    return () => { alive = false; off.stopAnimation(); };
  }, []);

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <APath d="M20 6 9 17l-5-5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="24" strokeDashoffset={off as unknown as number} />
    </Svg>
  );
}
