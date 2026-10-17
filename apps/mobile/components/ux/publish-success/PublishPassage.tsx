import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '@/hooks/useTheme';
import { PUBLISH_SUCCESS_COLORS as C, PUBLISH_SUCCESS_TOP as P } from '@/design/motion-system';

const ARC_L = 'M35 12.92A40 40 0 0 0 35 87.08L35 78.27A32 32 0 0 1 35 21.73Z';
const ARC_R = 'M65 12.92A40 40 0 0 1 65 87.08L65 78.27A32 32 0 0 0 65 21.73Z';

type Props = {
  size?: number;
  onCross?: () => void;
};

export function PublishPassage({ size = 160, onCross }: Props) {
  const { isDark } = useTheme();
  const [reduce, setReduce] = useState(false);
  const t = useRef(new Animated.Value(0)).current;
  const arcFill = isDark ? C.ivory : C.goldDeep;
  const halo = size * 1.7;

  useEffect(() => {
    t.setValue(0);
    const anim = Animated.timing(t, {
      toValue: P.total,
      duration: P.total,
      easing: Easing.linear,
      useNativeDriver: false,
    });
    anim.start();
    const cross = setTimeout(() => onCross?.(), P.passage.hapticAt);
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => {
        if (!v) return;
        setReduce(true);
        anim.stop();
        t.setValue(P.total);
      })
      .catch(() => undefined);
    return () => {
      anim.stop();
      clearTimeout(cross);
    };
  }, [onCross, t]);

  const a = useMemo(() => {
    const r = (inputRange: number[], outputRange: number[]) =>
      t.interpolate({ inputRange, outputRange, extrapolate: 'clamp' });
    const k = size / 160;
    return {
      halo: r([0, 280, 700, 800, 1700], [0, 0.5, 0.55, 0.28, 0]),
      beamO: r([180, 480, 820], [0, 1, 0]),
      beamY: r([180, 820], [size * 0.7, -size * 0.7]),
      ripO: r([470, 500, 1180], [0, 0.8, 0]),
      ripS: r([500, 1180], [0.5, 2.4]),
      gateO: r([0, 80, 280, 520, 980], [0, 1, 1, 1, 0]),
      gateS: r([0, 280, 520, 980], [0.88, 1, 1, 1.12]),
      left: r([0, 80, 380, 720], [16 * k, 8 * k, 0, -24 * k]),
      right: r([0, 80, 380, 720], [-16 * k, -8 * k, 0, 24 * k]),
      axis: r([40, 420], [0, 1]),
    };
  }, [size, t]);

  if (reduce) return null;

  return (
    <View style={[styles.mark, { width: halo, height: halo }]}>
      <Animated.View style={[styles.centerFill, { opacity: a.halo }]}>
        <Svg width={halo} height={halo}>
          <Defs>
            <RadialGradient id="ps-halo" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={C.gold} stopOpacity={isDark ? 0.7 : 0.35} />
              <Stop offset="1" stopColor={C.gold} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={halo / 2} cy={halo / 2} r={halo / 2} fill="url(#ps-halo)" />
        </Svg>
      </Animated.View>

      <Animated.View
        style={[
          styles.centerFill,
          { opacity: a.beamO, transform: [{ translateY: a.beamY }] },
        ]}
      >
        <Svg width={4} height={size * 1.35}>
          <Defs>
            <LinearGradient id="ps-beam" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={C.goldSoft} stopOpacity={0} />
              <Stop offset="0.5" stopColor={C.beam} stopOpacity={1} />
              <Stop offset="1" stopColor={C.goldSoft} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect width={4} height={size * 1.35} rx={2} fill="url(#ps-beam)" />
        </Svg>
      </Animated.View>

      <Animated.View style={styles.centerFill}>
        <Animated.View
          style={{
            width: size * 0.82,
            height: size * 0.82,
            borderRadius: size * 0.41,
            borderWidth: 1.5,
            borderColor: C.gold,
            opacity: a.ripO,
            transform: [{ scale: a.ripS }],
          }}
        />
      </Animated.View>

      <Animated.View
        style={{
          width: size,
          height: size,
          opacity: a.gateO,
          transform: [{ scale: a.gateS }],
        }}
      >
        <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: a.left }] }]}>
          <Svg width={size} height={size} viewBox="10 10 80 80">
            <Path d={ARC_L} fill={arcFill} />
          </Svg>
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: a.right }] }]}>
          <Svg width={size} height={size} viewBox="10 10 80 80">
            <Path d={ARC_R} fill={arcFill} />
          </Svg>
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ scaleY: a.axis }] }]}>
          <Svg width={size} height={size} viewBox="10 10 80 80">
            <Rect x={46} y={12.92} width={8} height={74.16} rx={4} fill={C.gold} />
          </Svg>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerFill: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
