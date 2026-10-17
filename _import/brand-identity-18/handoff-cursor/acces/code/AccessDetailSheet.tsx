import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { AccessType, FONT, INK, MOTION, ND } from './accessTheme';
import { AccessPass, PassData } from './AccessPass';
import { useReducedMotion } from './useReducedMotion';

type Props = {
  types: AccessType[];
  index: number | null;                     // null = closed
  onIndexChange: (i: number) => void;
  onClose: () => void;
  getPassData: (type: AccessType) => PassData;
  onAssign?: (type: AccessType) => void;     // keep the app's existing assign flow / route
};

export function AccessDetailSheet({ types, index, onIndexChange, onClose, getPassData, onAssign }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(index !== null);
  const [shownIndex, setShownIndex] = useState(index ?? 0);
  const a = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (index !== null) {
      setShownIndex(index);
      if (!mounted) setMounted(true);
      if (reduce) { a.setValue(1); return; }
      Animated.parallel([
        Animated.timing(a, { toValue: 1, duration: MOTION.sheetIn.backdrop, easing: Easing.out(Easing.cubic), useNativeDriver: ND }),
      ]).start();
    } else if (mounted) {
      Animated.timing(a, { toValue: 0, duration: reduce ? 0 : MOTION.sheetOut.duration, easing: Easing.in(Easing.cubic), useNativeDriver: ND })
        .start(() => setMounted(false));
    }
  }, [index]);

  if (!mounted) return null;
  const type = types[shownIndex];
  const t = type.tokens;
  const n = types.length;
  const go = (d: number) => { Haptics.selectionAsync().catch(() => {}); onIndexChange((shownIndex + d + n) % n); };
  const passW = Math.min(360, width - 40);

  return (
    <Modal visible transparent statusBarTranslucent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[StyleSheet.absoluteFill, s.backdrop, { opacity: a }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fermer" />
      </Animated.View>

      <Animated.View
        pointerEvents="box-none"
        style={[StyleSheet.absoluteFill, {
          opacity: a,
          transform: [
            { translateY: a.interpolate({ inputRange: [0, 1], outputRange: [MOTION.sheetIn.translateY, 0] }) },
            { scale: a.interpolate({ inputRange: [0, 1], outputRange: [MOTION.sheetIn.scaleFrom, 1] }) },
          ],
        }]}
      >
        <View style={[s.topBar, { paddingTop: insets.top + 10 }]}>
          <View style={s.navGroup}>
            <RoundBtn onPress={() => go(-1)} label="Accès précédent" d="M15 6l-6 6 6 6" />
            <Text style={s.counter}>{type.num} / {String(n).padStart(2, '0')}</Text>
            <RoundBtn onPress={() => go(1)} label="Accès suivant" d="M9 6l6 6-6 6" />
          </View>
          <RoundBtn onPress={onClose} label="Fermer" d="M18 6 6 18M6 6l12 12" />
        </View>

        <ScrollView contentContainerStyle={[s.scroll, { paddingBottom: insets.bottom + 32 }]} showsVerticalScrollIndicator={false}>
          <View style={{ alignItems: 'center' }}>
            <AccessPass type={type} data={getPassData(type)} width={passW} />
          </View>

          <View style={s.details}>
            <View style={{ gap: 12 }}>
              <Text style={s.title}>{type.name}</Text>
              <View style={s.chips}>
                <View style={[s.chip, { backgroundColor: t.tint }]}><Text style={[s.chipText, { color: t.ink }]}>{type.label}</Text></View>
                {type.metal ? <View style={[s.chip, { borderWidth: 1, borderColor: t.rimTile }]}><Text style={[s.chipText, { color: INK.text }]}>FINITION {type.metal.label}</Text></View> : null}
              </View>
            </View>

            <Text style={s.desc}>{type.description}</Text>

            <View style={{ gap: 12 }}>
              <Text style={s.kicker}>ZONES AUTORISÉES</Text>
              <View style={s.chips}>
                {type.zones.map((z) => (
                  <View key={z} style={s.zone}><View style={[s.zoneDot, { backgroundColor: t.dot }]} /><Text style={s.zoneText}>{z}</Text></View>
                ))}
              </View>
            </View>

            <View style={{ gap: 12 }}>
              <Text style={s.kicker}>PRIVILÈGES</Text>
              <View style={{ gap: 10 }}>
                {type.perks.map((p) => (
                  <View key={p} style={s.perk}>
                    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none"><Path d="M20 6 9 17l-5-5" stroke={t.ink} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
                    <Text style={s.perkText}>{p}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={s.note}>
              <View style={[s.noteDot, { backgroundColor: t.dot, shadowColor: t.glow }]} />
              <Text style={s.noteText}>Au contrôle, le scanner affiche cette couleur et le nom du titulaire, en une seconde. Une seule entrée par pass.</Text>
            </View>

            <View style={s.actions}>
              {onAssign ? (
                <Pressable onPress={() => onAssign(type)} style={({ pressed }) => [s.primary, { backgroundColor: t.ink, opacity: pressed ? 0.88 : 1 }]} accessibilityRole="button">
                  <Text style={s.primaryText}>Attribuer cet accès</Text>
                </Pressable>
              ) : null}
              <Pressable onPress={onClose} style={({ pressed }) => [s.secondary, pressed && { backgroundColor: 'rgba(255,255,255,0.08)' }]} accessibilityRole="button">
                <Text style={s.secondaryText}>Fermer</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}

function RoundBtn({ onPress, label, d }: { onPress: () => void; label: string; d: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={8}
      style={({ pressed }) => [s.round, pressed && { backgroundColor: 'rgba(255,255,255,0.14)' }]}>
      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none"><Path d={d} stroke="#F3F4F7" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
    </Pressable>
  );
}

const s = StyleSheet.create({
  backdrop: { backgroundColor: 'rgba(4,5,8,0.86)' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 10 },
  navGroup: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  counter: { fontFamily: FONT.mono, fontSize: 12, letterSpacing: 1.4, color: INK.sub, minWidth: 64, textAlign: 'center' },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.07)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingHorizontal: 20, paddingTop: 8, gap: 28 },
  details: { gap: 24, maxWidth: 560, width: '100%', alignSelf: 'center' },
  title: { fontFamily: FONT.heavy, fontSize: 30, letterSpacing: -0.9, color: INK.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  chipText: { fontFamily: FONT.monoSemi, fontSize: 11, letterSpacing: 1.5 },
  desc: { fontFamily: FONT.regular, fontSize: 17, lineHeight: 26, color: INK.sub },
  kicker: { fontFamily: FONT.mono, fontSize: 11, letterSpacing: 2.4, color: INK.muted },
  zone: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  zoneDot: { width: 7, height: 7, borderRadius: 4 },
  zoneText: { fontFamily: FONT.medium, fontSize: 14, color: INK.text },
  perk: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  perkText: { flex: 1, fontFamily: FONT.medium, fontSize: 15, color: '#E4E7ED' },
  note: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  noteDot: { width: 36, height: 36, borderRadius: 18, shadowOpacity: 1, shadowRadius: 12, shadowOffset: { width: 0, height: 0 } },
  noteText: { flex: 1, fontFamily: FONT.regular, fontSize: 14, lineHeight: 20, color: INK.sub },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  primary: { height: 52, paddingHorizontal: 24, borderRadius: 26, alignItems: 'center', justifyContent: 'center', flexGrow: 1 },
  primaryText: { fontFamily: FONT.bold, fontSize: 15, color: INK.night },
  secondary: { height: 52, paddingHorizontal: 24, borderRadius: 26, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontFamily: FONT.semibold, fontSize: 15, color: INK.text },
});
