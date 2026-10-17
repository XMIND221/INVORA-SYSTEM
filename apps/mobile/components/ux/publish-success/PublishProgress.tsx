import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { PUBLISH_SUCCESS_COLORS as C, PUBLISH_SUCCESS_TOP as P } from '@/design/motion-system';

function Done() {
  return (
    <View style={styles.done}>
      <Svg width={10} height={10} viewBox="0 0 24 24" fill="none">
        <Path d="M20 6 9 17l-5-5" stroke={C.ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}

export function PublishProgress({
  labels = ['CRÉATION', 'PUBLICATION', 'INVITÉS'],
}: {
  labels?: string[];
}) {
  useTheme();
  const t = useRef(new Animated.Value(0)).current;
  const [segW, setSegW] = useState(0);

  useEffect(() => {
    const anim = Animated.timing(t, {
      toValue: P.total,
      duration: P.total,
      easing: Easing.linear,
      useNativeDriver: false,
    });
    anim.start();
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduce) => {
        if (!reduce) return;
        anim.stop();
        t.setValue(P.total);
      })
      .catch(() => undefined);
    return () => anim.stop();
  }, [t]);

  const r = (inputRange: number[], outputRange: number[]) =>
    t.interpolate({ inputRange, outputRange, extrapolate: 'clamp' });
  const lit = r(P.progress.lit as unknown as number[], [0, 1]);
  const [p0, p1] = P.progress.pulse;

  return (
    <Animated.View
      style={{
        gap: 10,
        opacity: r(P.progress.appear as unknown as number[], [0, 1]),
        transform: [{ translateY: r([120, 520], [-8, 0]) }],
      }}
    >
      <View style={styles.row}>
        <Done />
        <View style={[styles.seg, { backgroundColor: C.gold }]} />
        <Done />
        <View
          style={[styles.seg, styles.track, { backgroundColor: colors.border }]}
          onLayout={(e) => setSegW(e.nativeEvent.layout.width)}
        >
          <Animated.View
            style={[
              styles.fill,
              { width: segW, transform: [{ translateX: r(P.progress.fill as unknown as number[], [-segW, 0]) }] },
            ]}
          />
        </View>
        <View style={styles.node}>
          <View style={[StyleSheet.absoluteFill, styles.ring, { borderColor: colors.borderStrong }]} />
          <Animated.View style={[StyleSheet.absoluteFill, styles.ring, { borderColor: C.goldDeep, opacity: lit }]} />
          <Animated.View style={[styles.dot, { opacity: lit }]} />
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              styles.ring,
              {
                borderColor: C.gold,
                opacity: r([p0 - 1, p0, p1], [0, 0.55, 0]),
                transform: [{ scale: r([p0, p1], [1, 2.1]) }],
              },
            ]}
          />
        </View>
      </View>
      <View style={styles.labels}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>{labels[0]}</Text>
        <Text style={[styles.label, { color: colors.textSecondary }]}>{labels[1]}</Text>
        <View>
          <Text style={[styles.label, { color: colors.textMuted }]}>{labels[2]}</Text>
          <Animated.Text style={[styles.label, StyleSheet.absoluteFill, { color: colors.textPrimary, opacity: lit }]}>
            {labels[2]}
          </Animated.Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  done: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: C.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seg: { flex: 1, height: 2 },
  track: { overflow: 'hidden' },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: C.gold },
  node: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  ring: { borderRadius: 9, borderWidth: 1.5 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.goldDeep },
  labels: { flexDirection: 'row', justifyContent: 'space-between' },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
});
