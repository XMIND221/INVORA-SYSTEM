// Détail d'un accès — s'ouvre au toucher d'une AccessTile.
// Mobile : pass en haut, fiche en dessous (défilement). À partir de 820 pt : pass à gauche, fiche à droite.
import React, { useEffect, useRef } from 'react';
import { Modal, View, Text, Pressable, ScrollView, Animated, StyleSheet, useWindowDimensions, AccessibilityInfo, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Defs, LinearGradient as SvgGrad, Stop } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { AccessType, accessTheme, GATE_PATH } from './accessTheme';
import InvoraSymbol from './InvoraSymbol';
import AccessQR from './AccessQR'; // ← brancher le QR réel du pass (token signé). Jamais de faux QR en production.

type Props = {
  type: AccessType | null;
  holder?: { name: string; event: string };
  token?: string;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onAssign?: (t: AccessType) => void;
};

export default function AccessDetailSheet({ type, holder, token, onClose, onPrev, onNext, onAssign }: Props) {
  const { width } = useWindowDimensions();
  const wide = width >= 820;
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!type) return;
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    if (Platform.OS === 'web') { a.setValue(1); return; }
    AccessibilityInfo.isReduceMotionEnabled().then(rm => {
      a.setValue(rm ? 1 : 0);
      if (!rm) Animated.spring(a, { toValue: 1, damping: 22, stiffness: 220, mass: 1, useNativeDriver: true }).start();
    });
  }, [type?.key]);
  if (!type) return null;
  const th = accessTheme(type);
  const num = String(type.order).padStart(2, '0');
  const anim = {
    opacity: a,
    transform: [
      { translateY: a.interpolate({ inputRange: [0, 1], outputRange: [28, 0] }) },
      { scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) },
    ],
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill}>
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(4,5,8,0.76)' }]} onPress={onClose} accessibilityLabel="Fermer" />
      </BlurView>
      <ScrollView contentContainerStyle={s.scroll}>
        <Animated.View style={[s.panel, { borderColor: th.rim }, anim]}>
          <View style={s.nav}>
            {onPrev && <Round onPress={onPrev} d="M15 6l-6 6 6 6" label="Accès précédent" />}
            {onNext && <Round onPress={onNext} d="M9 6l6 6-6 6" label="Accès suivant" />}
            <Round onPress={onClose} d="M6 6l12 12M18 6L6 18" label="Fermer" />
          </View>
          <View style={[s.body, wide && { flexDirection: 'row', paddingTop: 40 }]}>
            {/* PASS */}
            <View style={[s.pass, { borderColor: th.rim }]}>
              <LinearGradient colors={th.passBg} locations={[0, 0.48, 1]} style={StyleSheet.absoluteFill} />
              <Svg viewBox="0 0 100 100" style={s.passGate}>
                <Defs><SvgGrad id="pg" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={th.stops[0]} /><Stop offset="0.5" stopColor={th.stops[1]} /><Stop offset="1" stopColor={th.stops[2]} stopOpacity={0.4} /></SvgGrad></Defs>
                <Path d={GATE_PATH} stroke="url(#pg)" strokeWidth={1} strokeLinecap="round" fill="none" />
              </Svg>
              <Svg viewBox="0 0 24 24" style={s.passIcon}>
                <Defs><SvgGrad id="pi" x1="0" y1="0" x2="1" y2="1">{th.stops.map((c, i) => <Stop key={i} offset={[0, 0.35, 0.6, 1][i]} stopColor={c} />)}</SvgGrad></Defs>
                <Path d={type.iconPath} stroke="url(#pi)" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </Svg>
              <View style={s.passTop}>
                <View style={s.brand}><InvoraSymbol size={16} color="#FFF" /><Text style={s.brandTxt}>INVORA ACCESS</Text></View>
                <Text style={[s.mono12, { color: th.ink }]}>{num}</Text>
              </View>
              <View style={s.passName}>
                <Text style={s.passTitle}>{type.name}</Text>
                <Text style={[s.passLabel, { color: th.ink }]}>{type.label}</Text>
              </View>
              <View style={s.passPerf} />
              <View style={[s.passNotch, { left: -10, borderColor: th.rim }]} />
              <View style={[s.passNotch, { right: -10, borderColor: th.rim }]} />
              <View style={s.passFoot}>
                <View style={{ flexShrink: 1 }}>
                  <Text style={s.kick}>TITULAIRE</Text>
                  <Text style={s.holder}>{holder?.name ?? '—'}</Text>
                  <Text style={s.event}>{holder?.event ?? ''}</Text>
                </View>
                <View style={s.qrBox}><AccessQR value={token} size={68} /></View>
              </View>
            </View>
            {/* FICHE */}
            <View style={{ flex: 1, gap: 24 }}>
              <View style={{ gap: 12, paddingRight: wide ? 150 : 0 }}>
                <Text style={[s.mono12, { color: th.ink, letterSpacing: 2.9 }]}>ACCÈS {num}</Text>
                <Text style={s.title}>{type.name}</Text>
                <View style={s.chips}>
                  <Text style={[s.chip, { backgroundColor: th.tint, color: th.ink }]}>{type.label}</Text>
                  {th.finish && <Text style={[s.chip, { borderWidth: 1, borderColor: th.rim, color: '#F3F4F7' }]}>FINITION {th.finish}</Text>}
                </View>
              </View>
              <Text style={s.desc}>{type.description}</Text>
              <Section title="ZONES AUTORISÉES">
                <View style={s.chips}>
                  {type.zones.map(z => (
                    <View key={z} style={s.zone}><View style={[s.dot, { backgroundColor: th.dot }]} /><Text style={s.zoneTxt}>{z}</Text></View>
                  ))}
                </View>
              </Section>
              <Section title="PRIVILÈGES">
                {type.perks.map(p => (
                  <View key={p} style={s.perk}>
                    <Svg width={18} height={18} viewBox="0 0 24 24"><Path d="M20 6 9 17l-5-5" stroke={th.ink} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
                    <Text style={s.perkTxt}>{p}</Text>
                  </View>
                ))}
              </Section>
              <View style={s.scan}>
                <View style={[s.halo, { backgroundColor: th.dot, shadowColor: th.dot }]} />
                <Text style={s.scanTxt}>Au contrôle, le scanner affiche cette couleur et le nom du titulaire, en une seconde. Une seule entrée par pass.</Text>
              </View>
              <View style={s.chips}>
                {onAssign && (
                  <Pressable onPress={() => onAssign(type)} style={({ pressed }) => [s.btn, { backgroundColor: th.ink, opacity: pressed ? 0.85 : 1 }]}>
                    <Text style={s.btnDark}>Attribuer cet accès</Text>
                  </Pressable>
                )}
                <Pressable onPress={onClose} style={({ pressed }) => [s.btn, s.btnGhost, pressed && { backgroundColor: 'rgba(255,255,255,0.08)' }]}>
                  <Text style={s.btnLight}>Fermer</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </Modal>
  );
}

const Round = ({ onPress, d, label }: { onPress: () => void; d: string; label: string }) => (
  <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6} style={s.round}>
    <Svg width={16} height={16} viewBox="0 0 24 24"><Path d={d} stroke="#F3F4F7" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
  </Pressable>
);
const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <View style={{ gap: 12 }}><Text style={s.kick2}>{title}</Text>{children}</View>
);

const s = StyleSheet.create({
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  panel: { width: '100%', maxWidth: 980, alignSelf: 'center', borderRadius: 30, overflow: 'hidden', backgroundColor: '#0C0F15', borderWidth: 1 },
  nav: { position: 'absolute', right: 20, top: 20, flexDirection: 'row', gap: 8, zIndex: 2 },
  round: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)', backgroundColor: 'rgba(255,255,255,0.06)', alignItems: 'center', justifyContent: 'center' },
  body: { padding: 28, paddingTop: 76, gap: 36 },
  pass: { width: 300, height: 480, alignSelf: 'center', borderRadius: 24, overflow: 'hidden', borderWidth: 1 },
  passGate: { position: 'absolute', left: 40, top: 44, width: 220, height: 220 },
  passIcon: { position: 'absolute', left: 100, top: 104, width: 100, height: 100 },
  passTop: { position: 'absolute', left: 20, right: 20, top: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  passName: { position: 'absolute', left: 0, right: 0, top: 282, alignItems: 'center', gap: 6 },
  passTitle: { fontFamily: 'Geist_700Bold', fontSize: 30, letterSpacing: -0.6, color: '#FFF' },
  passLabel: { fontFamily: 'GeistMono_600SemiBold', fontSize: 11, letterSpacing: 2 },
  passPerf: { position: 'absolute', left: 18, right: 18, top: 350, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.18)' },
  passNotch: { position: 'absolute', top: 341, width: 20, height: 20, borderRadius: 10, backgroundColor: '#0C0F15', borderWidth: 1 }, // = couleur du panneau
  passFoot: { position: 'absolute', left: 20, right: 20, bottom: 20, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 },
  qrBox: { width: 84, height: 84, borderRadius: 12, backgroundColor: '#F6F4EF', padding: 8 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandTxt: { fontFamily: 'GeistMono_500Medium', fontSize: 10, letterSpacing: 2.4, color: 'rgba(255,255,255,0.75)' },
  mono12: { fontFamily: 'GeistMono_500Medium', fontSize: 12 },
  kick: { fontFamily: 'GeistMono_500Medium', fontSize: 9.5, letterSpacing: 1.9, color: 'rgba(255,255,255,0.55)' },
  kick2: { fontFamily: 'GeistMono_500Medium', fontSize: 11, letterSpacing: 2.4, color: '#8C93A1' },
  holder: { fontFamily: 'Geist_600SemiBold', fontSize: 16, color: '#FFF', marginTop: 4 },
  event: { fontFamily: 'Geist_400Regular', fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  title: { fontFamily: 'Geist_800ExtraBold', fontSize: 44, lineHeight: 46, letterSpacing: -1.5, color: '#FFF' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, overflow: 'hidden', fontFamily: 'GeistMono_600SemiBold', fontSize: 11, letterSpacing: 1.5 },
  desc: { fontFamily: 'Geist_400Regular', fontSize: 17, lineHeight: 26, color: '#C9CDD6' },
  zone: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  dot: { width: 7, height: 7, borderRadius: 4 },
  zoneTxt: { fontFamily: 'Geist_500Medium', fontSize: 14, color: '#F3F4F7' },
  perk: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  perkTxt: { fontFamily: 'Geist_500Medium', fontSize: 15, color: '#E4E7ED' },
  scan: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  halo: { width: 36, height: 36, borderRadius: 18, shadowOpacity: 0.8, shadowRadius: 12, shadowOffset: { width: 0, height: 0 } },
  scanTxt: { flex: 1, fontFamily: 'Geist_400Regular', fontSize: 14, lineHeight: 20, color: '#C9CDD6' },
  btn: { height: 52, paddingHorizontal: 24, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  btnGhost: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  btnDark: { fontFamily: 'Geist_700Bold', fontSize: 15, color: '#0B0E13' },
  btnLight: { fontFamily: 'Geist_600SemiBold', fontSize: 15, color: '#F3F4F7' },
});
