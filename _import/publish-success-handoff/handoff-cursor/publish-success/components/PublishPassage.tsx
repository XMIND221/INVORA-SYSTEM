// Overlay « passage » : le portail INVORA s'ouvre, la lumière le traverse, une onde marque le franchissement.
// N'affecte pas le layout (absoluteFill + pointerEvents none). Une seule Animated.Value, native driver.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { PUBLISH_SUCCESS_COLORS as C, PUBLISH_SUCCESS_EASING as E, PUBLISH_SUCCESS_TOP as P } from './publishSuccessMotion';

// Géométrie officielle du symbole (viewBox 10 10 80 80)
const ARC_L = 'M35 12.92A40 40 0 0 0 35 87.08L35 78.27A32 32 0 0 1 35 21.73Z';
const ARC_R = 'M65 12.92A40 40 0 0 1 65 87.08L65 78.27A32 32 0 0 0 65 21.73Z';

type Props = {
  /** Centre vertical du symbole, en px depuis le haut de l'écran (aligner sur le badge « Publié »). */
  centerY?: number;
  /** Taille du symbole (les décalages sont dessinés pour 160 px et suivent l'échelle). */
  size?: number;
  /** Appelé au franchissement (500 ms) — ex. Haptics.notificationAsync(Success). */
  onCross?: () => void;
};

export function PublishPassage({ centerY = 300, size = 160, onCross }: Props) {
  const { width } = useWindowDimensions();
  const [active, setActive] = useState(Platform.OS !== 'web');
  const t = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (Platform.OS === 'web') return;
    let alive = true;
    let cross: ReturnType<typeof setTimeout> | undefined;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (!alive) return;
      if (reduce) { setActive(false); return; }
      Animated.timing(t, { toValue: P.total, duration: P.total, easing: Easing.linear, useNativeDriver: true }).start();
      cross = setTimeout(() => onCross?.(), P.passage.hapticAt);
    });
    return () => { alive = false; if (cross) clearTimeout(cross); t.stopAnimation(); };
  }, []);

  const a = useMemo(() => {
    const r = (inputRange: number[], outputRange: number[], easing?: (v: number) => number) =>
      t.interpolate({ inputRange, outputRange, easing, extrapolate: 'clamp' });
    const k = size / 160;
    const gin = r([0, 320], [0, 1], E.out);
    const push = r([520, 860], [0, 1], E.inOut);
    const lx = Animated.add(r([60, 420], [10, 0], E.outExp), r([380, 700], [0, -22], E.inOut));
    return {
      halo: r([420, 700, 800, 1600], [0, 0.3, 0.3, 0.1]),
      beamO: r([300, 530, 760], [0, 1, 0]),
      beamY: r([300, 760], [330, -330], E.inOut),
      ripO: r([499, 500, 1150], [0, 0.6, 0]),
      ripS: r([500, 1150], [0.5, 3.1], E.out),
      gateO: Animated.multiply(gin, Animated.subtract(1, push)),
      gateS: Animated.add(r([0, 320], [0.86, 1], E.out), r([520, 860], [0, 0.7], E.inOut)),
      left: Animated.multiply(lx, k),
      right: Animated.multiply(lx, -k),
      axis: r([80, 480], [0, 1], E.outExp),
    };
  }, [size]);

  if (!active) return null;
  const cx = width / 2;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View style={{ position: 'absolute', left: cx - 250, top: centerY - 250, width: 500, height: 500, opacity: a.halo }}>
        <Svg width={500} height={500}>
          <Defs>
            <RadialGradient id="ps-halo" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={C.copper} stopOpacity={0.55} />
              <Stop offset="0.62" stopColor={C.copper} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={250} cy={250} r={250} fill="url(#ps-halo)" />
        </Svg>
      </Animated.View>

      <Animated.View style={{ position: 'absolute', left: cx - 2, top: centerY - 130, width: 4, height: 260, opacity: a.beamO, transform: [{ translateY: a.beamY }] }}>
        <Svg width={4} height={260}>
          <Defs>
            <LinearGradient id="ps-beam" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={C.copperLight} stopOpacity={0} />
              <Stop offset="0.5" stopColor={C.beam} stopOpacity={0.95} />
              <Stop offset="1" stopColor={C.copperLight} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect width={4} height={260} rx={2} fill="url(#ps-beam)" />
        </Svg>
      </Animated.View>

      <Animated.View
        style={{
          position: 'absolute', left: cx - 60, top: centerY - 60, width: 120, height: 120, borderRadius: 60,
          borderWidth: 1.5, borderColor: C.copper, opacity: a.ripO, transform: [{ scale: a.ripS }],
        }}
      />

      <Animated.View style={{ position: 'absolute', left: cx - size / 2, top: centerY - size / 2, width: size, height: size, opacity: a.gateO, transform: [{ scale: a.gateS }] }}>
        <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: a.left }] }]}>
          <Svg width={size} height={size} viewBox="10 10 80 80"><Path d={ARC_L} fill={C.ivory} /></Svg>
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: a.right }] }]}>
          <Svg width={size} height={size} viewBox="10 10 80 80"><Path d={ARC_R} fill={C.ivory} /></Svg>
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ scaleY: a.axis }] }]}>
          <Svg width={size} height={size} viewBox="10 10 80 80"><Rect x={46} y={12.92} width={8} height={74.16} rx={4} fill={C.copperLight} /></Svg>
        </Animated.View>
      </Animated.View>
    </View>
  );
}
