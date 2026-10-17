import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { PUBLISH_SUCCESS_COLORS as C, PUBLISH_SUCCESS_EASING as E, PUBLISH_SUCCESS_TOP as P } from '@/design/motion-system';

const APath = Animated.createAnimatedComponent(Path);

export function AnimatedCheck({
  size = 13,
  color = C.ink,
  strokeWidth = 3.2,
}: {
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  const off = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    const anim = Animated.timing(off, {
      toValue: 0,
      delay: P.check.delay,
      duration: P.check.duration,
      easing: E.inOut,
      useNativeDriver: false,
    });
    anim.start();
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduce) => {
        if (!reduce) return;
        anim.stop();
        off.setValue(0);
      })
      .catch(() => undefined);
    return () => anim.stop();
  }, [off]);

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <APath
        d="M20 6 9 17l-5-5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="24"
        strokeDashoffset={off as unknown as number}
      />
    </Svg>
  );
}
