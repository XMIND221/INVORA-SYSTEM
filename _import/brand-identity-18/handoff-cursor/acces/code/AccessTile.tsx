import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { AccessType, FONT, MOTION, ND } from './accessTheme';
import { ACCESS_IMAGES } from './accessImages';
import { InvoraMark } from './InvoraMark';
import { useReducedMotion, useSkipEntry } from './useReducedMotion';

type Props = {
  type: AccessType;
  index?: number;
  onPress: (type: AccessType) => void;
};

const R = 26;

export function AccessTile({ type, index = 0, onPress }: Props) {
  const t = type.tokens;
  const reduce = useReducedMotion();
  const skipEntry = useSkipEntry();
  const enter = useRef(new Animated.Value(skipEntry ? 1 : 0)).current;
  const press = useRef(new Animated.Value(1)).current;
  const sheen = useRef(new Animated.Value(0)).current;
  const [w, setW] = useState(0);

  useEffect(() => {
    if (skipEntry) { enter.setValue(1); return; }
    Animated.timing(enter, {
      toValue: 1,
      duration: MOTION.tileEnter.duration,
      delay: index * MOTION.tileEnter.stagger,
      easing: Easing.bezier(0.2, 0.8, 0.2, 1),
      useNativeDriver: ND,
    }).start();
  }, [skipEntry]);

  // Metallic tiles only: one soft light sweep every ~9 s, offset per tile.
  useEffect(() => {
    if (!type.metal || reduce || !w) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(sheen, { toValue: 1, duration: MOTION.sheen.travel, easing: Easing.bezier(0.45, 0, 0.2, 1), useNativeDriver: ND }),
      Animated.delay(MOTION.sheen.rest),
      Animated.timing(sheen, { toValue: 0, duration: 0, useNativeDriver: ND }),
    ]));
    const id = setTimeout(() => loop.start(), (index * 700) % 6000);
    return () => { clearTimeout(id); loop.stop(); };
  }, [type.metal, reduce, w]);

  const onLayout = (e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width);
  const pressIn = () => Animated.spring(press, { toValue: MOTION.tilePress.scale, useNativeDriver: ND, speed: 40, bounciness: 0 }).start();
  const pressOut = () => Animated.spring(press, { toValue: 1, useNativeDriver: ND, speed: 30, bounciness: 4 }).start();
  const handlePress = () => { Haptics.selectionAsync().catch(() => {}); onPress(type); };

  const gid = `fade-${type.key}`;

  return (
    <Animated.View
      style={{
        opacity: enter,
        transform: [
          { translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [MOTION.tileEnter.translateY, 0] }) },
          { scale: press },
        ],
      }}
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
          {/* Artwork: kept at ~native size on the right, faded into the edge color (never upscaled) */}
          <View style={s.artBox}>
            <Image source={ACCESS_IMAGES[type.key]} style={StyleSheet.absoluteFill} resizeMode="cover" />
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

          <LinearGradient pointerEvents="none" style={StyleSheet.absoluteFill} colors={['rgba(7,9,13,0)', 'rgba(7,9,13,0.12)', 'rgba(7,9,13,0.78)']} locations={[0.36, 0.54, 1]} />
          <LinearGradient pointerEvents="none" style={StyleSheet.absoluteFill} colors={['rgba(7,9,13,0.5)', 'rgba(7,9,13,0)']} locations={[0, 0.26]} />

          {t.foil ? (
            <>
              <LinearGradient pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: 0.14 }]} start={{ x: 0, y: 0.2 }} end={{ x: 1, y: 0.8 }}
                colors={['rgba(255,255,255,0)', t.foil[0], t.foil[1], t.foil[2], 'rgba(255,255,255,0)']} locations={[0.28, 0.44, 0.52, 0.6, 0.76]} />
              {w > 0 ? (
                <Animated.View pointerEvents="none" style={[s.sheen, { width: w * 0.55, transform: [{ translateX: sheen.interpolate({ inputRange: [0, 1], outputRange: [-w * 0.6, w * 1.05] }) }, { skewX: '-18deg' }] }]}>
                  <LinearGradient style={StyleSheet.absoluteFill} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} colors={['rgba(255,240,214,0)', 'rgba(255,240,214,0.16)', 'rgba(255,255,255,0.05)', 'rgba(255,240,214,0)']} locations={[0, 0.45, 0.55, 1]} />
                </Animated.View>
              ) : null}
            </>
          ) : null}

          <View pointerEvents="none" style={[StyleSheet.absoluteFill, s.rim, { borderColor: t.rimTile }]} />
          <View pointerEvents="none" style={s.topLight} />

          <View style={s.header}>
            <View style={s.brand}>
              <InvoraMark size={15} opacity={0.92} />
              <Text style={s.brandText}>INVORA</Text>
            </View>
            {type.metal ? (
              <View style={[s.finish, { borderColor: t.rimTile }]}>
                <View style={[s.finishDot, { backgroundColor: t.ink }]} />
                <Text style={[s.finishText, { color: t.ink }]}>{type.metal.label}</Text>
              </View>
            ) : null}
          </View>

          <LinearGradient style={s.panel} colors={['rgba(14,17,24,0.62)', 'rgba(9,11,16,0.78)']}>
            <View style={{ flex: 1, minWidth: 0, gap: 5 }}>
              <View style={s.nameRow}>
                <Text style={[s.num, { color: t.ink }]}>{type.num}</Text>
                <Text style={s.name} numberOfLines={2}>{type.name}</Text>
              </View>
              <Text style={s.label} numberOfLines={1}>{type.label}</Text>
            </View>
            <View style={s.chev}>
              <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
                <Path d="M9 6l6 6-6 6" stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </View>
          </LinearGradient>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  shadow: { borderRadius: R, shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 25, shadowOffset: { width: 0, height: 22 }, elevation: 10 },
  card: { aspectRatio: 1.55, borderRadius: R, overflow: 'hidden' },
  artBox: { position: 'absolute', right: 0, top: '7%', height: '86%', aspectRatio: 1.27 },
  sheen: { position: 'absolute', top: -20, bottom: -20, left: 0 },
  rim: { borderRadius: R, borderWidth: 1 },
  topLight: { position: 'absolute', top: 0, left: R, right: R, height: 1, backgroundColor: 'rgba(255,255,255,0.16)' },
  header: { position: 'absolute', left: 18, right: 16, top: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandText: { fontFamily: FONT.mono, fontSize: 10, letterSpacing: 2.4, color: 'rgba(255,255,255,0.78)' },
  finish: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1, backgroundColor: 'rgba(9,11,16,0.62)' },
  finishDot: { width: 5, height: 5, borderRadius: 3 },
  finishText: { fontFamily: FONT.monoSemi, fontSize: 9.5, letterSpacing: 1.7 },
  panel: { position: 'absolute', left: 12, right: 12, bottom: 12, paddingVertical: 12, paddingRight: 12, paddingLeft: 16, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.13)', flexDirection: 'row', alignItems: 'center', gap: 12 },
  nameRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10, minWidth: 0 },
  num: { fontFamily: FONT.mono, fontSize: 12 },
  name: { flexShrink: 1, fontFamily: FONT.bold, fontSize: 22, lineHeight: 24, letterSpacing: -0.44, color: '#FFFFFF' },
  label: { fontFamily: FONT.monoSemi, fontSize: 10, letterSpacing: 1.6, color: 'rgba(255,255,255,0.72)' },
  chev: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' },
});
