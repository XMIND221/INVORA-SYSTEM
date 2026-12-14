import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { ACCESS_IMAGES } from '@/lib/access-catalog/accessImages';
import { accessTypeMark, AccessType, FONT, MOTION, ND } from '@/lib/access-catalog/accessTheme';
import { hapticSelection } from '@/lib/haptics';
import { InvoraAccessSymbol } from '@/components/access-catalog/InvoraAccessSymbol';
import { useReducedMotion, useSkipEntry } from '@/components/access-catalog/useReducedMotion';
import { InvoraWordmark } from '@/components/ux/InvoraWordmark';

type Props = {
  type: AccessType;
  index?: number;
  /** Nombre d’accès de cette carte. Remplace le numéro de catalogue en haut à droite. */
  count?: number;
  onPress: (type: AccessType) => void;
};

const R = 26;

export function AccessTile({ type, index = 0, count, onPress }: Props) {
  const t = type.tokens;
  const reduce = useReducedMotion();
  const skipEntry = useSkipEntry();
  const enter = useRef(new Animated.Value(skipEntry ? 1 : 0)).current;
  const press = useRef(new Animated.Value(1)).current;
  const sheen = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(reduce ? 1 : 0)).current;
  const [box, setBox] = useState({ w: 0, h: 0 });
  const artH = box.h * 0.86;
  const artW = artH * 1.27;
  const w = box.w;

  useEffect(() => {
    if (skipEntry) {
      enter.setValue(1);
      return;
    }
    Animated.timing(enter, {
      toValue: 1,
      duration: MOTION.tileEnter.duration,
      delay: index * MOTION.tileEnter.stagger,
      easing: Easing.bezier(0.2, 0.8, 0.2, 1),
      useNativeDriver: ND,
    }).start();
  }, [enter, skipEntry, index]);

  useEffect(() => {
    if (reduce || !w) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(sheen, {
          toValue: 1,
          duration: MOTION.sheen.travel + 800,
          easing: Easing.bezier(0.4, 0, 0.2, 1),
          useNativeDriver: ND,
        }),
        Animated.delay(MOTION.sheen.rest + 600),
        Animated.timing(sheen, { toValue: 0, duration: 0, useNativeDriver: ND }),
      ]),
    );
    const id = setTimeout(() => loop.start(), (index * 900) % 7000);
    return () => {
      clearTimeout(id);
      loop.stop();
    };
  }, [reduce, w, sheen, index]);

  useEffect(() => {
    if (reduce) {
      glow.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 1,
          duration: 980,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: ND,
        }),
        Animated.timing(glow, {
          toValue: 0,
          duration: 980,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: ND,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [reduce, glow]);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setBox((prev) => (prev.w === width && prev.h === height ? prev : { w: width, h: height }));
  };
  const pressIn = () =>
    Animated.spring(press, { toValue: MOTION.tilePress.scale, useNativeDriver: ND, speed: 40, bounciness: 0 }).start();
  const pressOut = () => Animated.spring(press, { toValue: 1, useNativeDriver: ND, speed: 30, bounciness: 4 }).start();
  const handlePress = () => {
    hapticSelection();
    onPress(type);
  };

  const gid = `fade-${type.key}`;
  const art = ACCESS_IMAGES[type.key];
  const foil = t.foil;
  const compact = w > 0 && w < 240;

  return (
    <Animated.View
      style={[
        s.wrap,
        {
          opacity: enter,
          transform: [
            { translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [MOTION.tileEnter.translateY, 0] }) },
            { scale: press },
          ],
        },
      ]}
    >
      <Pressable
        onPress={handlePress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        accessibilityRole="button"
        accessibilityLabel={`${type.name}, ${type.label}`}
        accessibilityHint="Ouvre le détail de l’accès"
        style={s.shadow}
      >
        <View style={[s.card, { backgroundColor: t.edge }]} onLayout={onLayout}>
          {art && artH > 0 ? (
            <View
              pointerEvents="none"
              style={[s.artBox, { width: artW, height: artH, top: (box.h - artH) / 2 }]}
            >
              <Image source={art} style={{ width: artW, height: artH }} resizeMode="contain" />
              <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
                <Defs>
                  <RadialGradient id={gid} cx="62%" cy="50%" rx="62%" ry="70%" fx="62%" fy="50%">
                    <Stop offset="0.55" stopColor={t.edge} stopOpacity={0} />
                    <Stop offset="1" stopColor={t.edge} stopOpacity={1} />
                  </RadialGradient>
                </Defs>
                <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${gid})`} />
              </Svg>
            </View>
          ) : null}

          <LinearGradient
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
            colors={['rgba(7,9,13,0)', 'rgba(7,9,13,0.12)', 'rgba(7,9,13,0.78)']}
            locations={[0.36, 0.54, 1]}
          />
          <LinearGradient
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
            colors={['rgba(7,9,13,0.5)', 'rgba(7,9,13,0)']}
            locations={[0, 0.26]}
          />

          {foil ? (
            <LinearGradient
              pointerEvents="none"
              style={[StyleSheet.absoluteFill, { opacity: 0.12 }]}
              start={{ x: 0, y: 0.2 }}
              end={{ x: 1, y: 0.8 }}
              colors={['rgba(255,255,255,0)', foil[0]!, foil[1]!, foil[2]!, 'rgba(255,255,255,0)']}
              locations={[0.28, 0.44, 0.52, 0.6, 0.76]}
            />
          ) : null}
          {w > 0 ? (
            <Animated.View
              pointerEvents="none"
              style={[
                s.sheen,
                {
                  width: w * 0.42,
                  opacity: 0.85,
                  transform: [
                    { translateX: sheen.interpolate({ inputRange: [0, 1], outputRange: [-w * 0.7, w * 1.15] }) },
                    { skewX: '-16deg' },
                  ],
                },
              ]}
            >
              <LinearGradient
                style={StyleSheet.absoluteFill}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                colors={['rgba(255,248,236,0)', 'rgba(255,248,236,0.1)', 'rgba(255,255,255,0.04)', 'rgba(255,248,236,0)']}
                locations={[0, 0.42, 0.55, 1]}
              />
            </Animated.View>
          ) : null}

          <View pointerEvents="none" style={[StyleSheet.absoluteFill, s.rim, { borderColor: t.rimTile }]} />
          <View pointerEvents="none" style={s.topLight} />

          <View style={s.header}>
            <View style={s.brandCol}>
              <View style={s.brand}>
                <InvoraAccessSymbol size={15} opacity={0.92} />
                <InvoraWordmark height={11} />
              </View>
              <Text style={[s.mark, compact && s.markCompact, { color: t.ink }]} numberOfLines={1}>
                {accessTypeMark(type.key, type.name)}
              </Text>
            </View>
            <Text style={[s.cornerNum, compact && s.cornerNumCompact, { color: t.ink }]}>
              {count != null ? String(count) : type.num}
            </Text>
          </View>

          <LinearGradient
            style={[s.panel, compact && s.panelCompact]}
            colors={['rgba(14,17,24,0.62)', 'rgba(9,11,16,0.78)']}
          >
            <View style={{ flex: 1, minWidth: 0, gap: compact ? 3 : 5 }}>
              <View style={s.nameRow}>
                <Text style={[s.name, compact && s.nameCompact]} numberOfLines={2}>
                  {type.name}
                </Text>
              </View>
              <Text style={[s.label, compact && s.labelCompact]} numberOfLines={1}>
                {type.label}
              </Text>
            </View>
            <View style={[s.chev, compact && s.chevCompact]}>
              <Animated.View
                pointerEvents="none"
                style={[
                  s.glow,
                  compact && s.glowCompact,
                  {
                    opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.12, 0.9] }),
                    transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.72, 1.35] }) }],
                  },
                ]}
              />
              <Animated.View style={{ opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.45, 1] }) }}>
                <InvoraAccessSymbol size={compact ? 16 : 20} />
              </Animated.View>
            </View>
          </LinearGradient>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  wrap: { width: '100%' },
  shadow: { width: '100%', borderRadius: R, shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 25, shadowOffset: { width: 0, height: 22 }, elevation: 10 },
  card: { width: '100%', aspectRatio: 1.55, borderRadius: R, overflow: 'hidden' },
  artBox: { position: 'absolute', right: 0, overflow: 'hidden' },
  sheen: { position: 'absolute', top: -20, bottom: -20, left: 0 },
  rim: { borderRadius: R, borderWidth: 1 },
  topLight: { position: 'absolute', top: 0, left: R, right: R, height: 1, backgroundColor: 'rgba(255,255,255,0.16)' },
  header: {
    position: 'absolute',
    left: 18,
    right: 16,
    top: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  brandCol: { flex: 1, minWidth: 0, gap: 4 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandText: { fontFamily: FONT.mono, fontSize: 10, letterSpacing: 2.4, color: 'rgba(255,255,255,0.78)' },
  mark: { fontFamily: FONT.monoSemi, fontSize: 11, letterSpacing: 1.8 },
  markCompact: { fontSize: 9, letterSpacing: 1.2 },
  cornerNum: { fontFamily: FONT.mono, fontSize: 18, letterSpacing: 0.4 },
  cornerNumCompact: { fontSize: 14 },
  finish: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    backgroundColor: 'rgba(9,11,16,0.62)',
  },
  finishDot: { width: 5, height: 5, borderRadius: 3 },
  finishText: { fontFamily: FONT.monoSemi, fontSize: 9.5, letterSpacing: 1.7 },
  panel: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    paddingVertical: 12,
    paddingRight: 12,
    paddingLeft: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.13)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  panelCompact: {
    left: 8,
    right: 8,
    bottom: 8,
    paddingVertical: 8,
    paddingRight: 8,
    paddingLeft: 10,
    borderRadius: 14,
    gap: 8,
  },
  nameRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10, minWidth: 0 },
  name: { flexShrink: 1, fontFamily: FONT.bold, fontSize: 22, lineHeight: 24, letterSpacing: -0.44, color: '#FFFFFF' },
  nameCompact: { fontSize: 15, lineHeight: 17, letterSpacing: -0.3 },
  label: { fontFamily: FONT.monoSemi, fontSize: 10, letterSpacing: 1.6, color: 'rgba(255,255,255,0.72)' },
  labelCompact: { fontSize: 8, letterSpacing: 1.2 },
  chev: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevCompact: { width: 28, height: 28, borderRadius: 14 },
  glow: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
  },
  glowCompact: { width: 22, height: 22, borderRadius: 11 },
});
