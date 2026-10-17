// Fil « Création ✓ — Publication ✓ — Invités » : le dernier segment se remplit, « Invités » s'allume.
// OPTIONNEL — seul élément qui ajoute quelque chose à la composition de l'écran. À valider avant intégration.
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { PUBLISH_SUCCESS_COLORS as C, PUBLISH_SUCCESS_EASING as E, PUBLISH_SUCCESS_TOP as P } from './publishSuccessMotion';

const Done = () => (
  <View style={s.done}>
    <Svg width={10} height={10} viewBox="0 0 24 24" fill="none">
      <Path d="M20 6 9 17l-5-5" stroke={C.ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  </View>
);

export function PublishProgress({ labels = ['CRÉATION', 'PUBLICATION', 'INVITÉS'] }: { labels?: [string, string, string] | string[] }) {
  const t = useRef(new Animated.Value(Platform.OS === 'web' ? P.total : 0)).current;
  const [segW, setSegW] = useState(0);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (!alive) return;
      if (reduce) t.setValue(P.total);
      else Animated.timing(t, { toValue: P.total, duration: P.total, easing: Easing.linear, useNativeDriver: true }).start();
    });
    return () => { alive = false; t.stopAnimation(); };
  }, []);

  const r = (inputRange: number[], outputRange: number[], easing?: (v: number) => number) =>
    t.interpolate({ inputRange, outputRange, easing, extrapolate: 'clamp' });
  const lit = r(P.progress.lit as unknown as number[], [0, 1]);
  const [p0, p1] = P.progress.pulse;

  return (
    <Animated.View style={{ gap: 10, opacity: r(P.progress.appear as unknown as number[], [0, 1], E.out), transform: [{ translateY: r([120, 520], [-8, 0], E.outExp) }] }}>
      <View style={s.row}>
        <Done />
        <View style={[s.seg, { backgroundColor: C.copper }]} />
        <Done />
        <View style={[s.seg, s.track]} onLayout={(e) => setSegW(e.nativeEvent.layout.width)}>
          <Animated.View style={[s.fill, { width: segW, transform: [{ translateX: r(P.progress.fill as unknown as number[], [-segW, 0], E.inOut) }] }]} />
        </View>
        <View style={s.node}>
          <View style={[StyleSheet.absoluteFill, s.ring, { borderColor: 'rgba(243,238,230,0.25)' }]} />
          <Animated.View style={[StyleSheet.absoluteFill, s.ring, { borderColor: C.copperLight, opacity: lit }]} />
          <Animated.View style={[s.dot, { opacity: lit }]} />
          <Animated.View style={[StyleSheet.absoluteFill, s.ring, { borderColor: C.copperLight, opacity: r([p0 - 1, p0, p1], [0, 0.7, 0]), transform: [{ scale: r([p0, p1], [1, 2.3], E.out) }] }]} />
        </View>
      </View>
      <View style={s.labels}>
        <Text style={s.label}>{labels[0]}</Text>
        <Text style={s.label}>{labels[1]}</Text>
        <View>
          <Text style={[s.label, { color: '#6B707B' }]}>{labels[2]}</Text>
          <Animated.Text style={[s.label, StyleSheet.absoluteFill, { color: C.copperLight, opacity: lit }]}>{labels[2]}</Animated.Text>
        </View>
      </View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  done: { width: 18, height: 18, borderRadius: 9, backgroundColor: C.copper, alignItems: 'center', justifyContent: 'center' },
  seg: { flex: 1, height: 2 },
  track: { backgroundColor: 'rgba(243,238,230,0.12)', overflow: 'hidden' },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: C.copper },
  node: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  ring: { borderRadius: 9, borderWidth: 1.5 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.copperLight },
  labels: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { fontSize: 10, letterSpacing: 1.6, color: '#9A9EA8' }, // garder la police mono existante du projet
});
