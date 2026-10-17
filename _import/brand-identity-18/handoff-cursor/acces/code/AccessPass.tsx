import React, { ReactNode, useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { ACCESS_STATUS, AccessStatus, AccessType, FONT, INK, MOTION, ND } from './accessTheme';
import { ACCESS_IMAGES } from './accessImages';
import { InvoraMark, InvoraWordmark } from './InvoraMark';
import { useReducedMotion } from './useReducedMotion';

export type PassData = {
  eventTitle: string;          // e.g. "Gala privé · Maison Diallo"
  eventWhen: string;           // e.g. "Sam. 21 juin 2026 · 20:00 · Dakar"
  holderName: string;          // e.g. "Awa Sarr"
  holderInitials: string;      // e.g. "AS"
  serial: string;              // e.g. "INV-4284" — from the real pass
  passNumber?: string;         // defaults to type.num
  status: AccessStatus;        // from the real pass
  qr: ReactNode;               // the app's EXISTING QR component (do not generate a new token here)
};

type Props = { type: AccessType; data: PassData; width?: number };

const QR_BOX = 212;
const QR_SIZE = 118;

export function AccessPass({ type, data, width = 360 }: Props) {
  const t = type.tokens;
  const reduce = useReducedMotion();
  const spin = useRef(new Animated.Value(0)).current;
  const st = ACCESS_STATUS[data.status] ?? ACCESS_STATUS.active;

  useEffect(() => {
    if (reduce) return;
    const loop = Animated.loop(Animated.timing(spin, { toValue: 1, duration: MOTION.qrRingPeriod, easing: Easing.linear, useNativeDriver: ND }));
    loop.start();
    return () => loop.stop();
  }, [reduce]);

  const gid = `pf-${type.key}`;
  const hid = `ph-${type.key}`;
  const gq = `pq-${type.key}`;

  return (
    <View style={[s.glow, { width, shadowColor: t.ink }]}>
      <LinearGradient style={s.rim} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        colors={[t.rimHi, t.rimLo, 'rgba(255,255,255,0.06)', t.rimHi]} locations={[0, 0.42, 0.6, 1]}>
        <LinearGradient style={s.inner} colors={t.passBg} locations={t.passBgLocations}>
          {/* Artwork: small and soft at the top — never stretched */}
          <View style={s.art} pointerEvents="none">
            <Image source={ACCESS_IMAGES[type.key]} style={[StyleSheet.absoluteFill, { opacity: 0.4 }]} resizeMode="cover" />
            <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
              <Defs>
                <RadialGradient id={gid} cx="50%" cy="30%" rx="60%" ry="70%" fx="50%" fy="30%">
                  <Stop offset="0.25" stopColor={t.passBg[0]} stopOpacity={0} />
                  <Stop offset="1" stopColor={t.passBg[0]} stopOpacity={1} />
                </RadialGradient>
              </Defs>
              <Rect width="100%" height="100%" fill={`url(#${gid})`} />
            </Svg>
          </View>
          <Svg style={s.topGlow} width="100%" height="100%" pointerEvents="none">
            <Defs>
              <RadialGradient id={hid} cx="50%" cy="0%" rx="85%" ry="100%" fx="50%" fy="0%">
                <Stop offset="0" stopColor={type.color} stopOpacity={0.2} />
                <Stop offset="0.7" stopColor={type.color} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Rect width="100%" height="100%" fill={`url(#${hid})`} />
          </Svg>

          <View style={s.content}>
            <View style={s.rowBetween}>
              <View style={s.brand}>
                <InvoraMark size={22} />
                <View style={{ gap: 2 }}>
                  <Text style={s.brandTitle}>INVORA</Text>
                  <Text style={[s.brandSub, { color: t.ink }]}>VERIFIED ACCESS</Text>
                </View>
              </View>
              <View style={s.version}><Text style={s.versionText}>v1.0</Text></View>
            </View>

            <View style={s.chips}>
              <View style={[s.chip, { backgroundColor: t.tint, borderColor: t.rimLo }]}>
                <View style={[s.chipDot, { backgroundColor: t.ink, shadowColor: t.ink }]} />
                <Text style={[s.chipText, { color: t.ink }]}>{type.label}</Text>
              </View>
              <View style={[s.chip, { borderColor: 'rgba(255,255,255,0.16)' }]}>
                <Text style={[s.chipText, { color: 'rgba(255,255,255,0.82)' }]}>ZONE {type.zone}</Text>
              </View>
            </View>

            <View style={s.identity}>
              <View style={[s.iconBox, { backgroundColor: t.tint, borderColor: t.rimLo, shadowColor: type.color }]}>
                <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
                  <Path d={type.icon} stroke={t.ink} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
                </Svg>
              </View>
              <View style={{ flex: 1, minWidth: 0, gap: 5 }}>
                <Text style={s.name} numberOfLines={2}>{type.name}</Text>
                <Text style={s.passNo}>PASS N° {data.passNumber ?? type.num}</Text>
              </View>
            </View>

            <View style={{ gap: 8 }}>
              <View style={s.rowBetween}>
                <Text style={s.kicker}>NIVEAU D’ACCÈS</Text>
                <Text style={[s.kicker, { color: t.ink }]}>LVL {type.level} · {type.tier}</Text>
              </View>
              <View style={s.bars}>
                {[1, 2, 3, 4, 5].map((k) => {
                  const on = k <= type.level;
                  return <View key={k} style={[s.bar, on ? { backgroundColor: t.barOn, shadowColor: t.barGlow, shadowOpacity: 1, shadowRadius: 5 } : { backgroundColor: 'rgba(255,255,255,0.1)' }]} />;
                })}
              </View>
            </View>

            <View style={s.eventBox}>
              <Text style={s.kickerSm}>ÉVÉNEMENT</Text>
              <Text style={s.eventTitle}>{data.eventTitle}</Text>
              <Text style={s.eventWhen}>{data.eventWhen}</Text>
            </View>

            <View style={s.holder}>
              <View style={[s.avatar, { backgroundColor: t.tint, borderColor: t.rimLo }]}>
                <Text style={[s.avatarText, { color: t.ink }]}>{data.holderInitials}</Text>
              </View>
              <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
                <Text style={s.kickerSm}>TITULAIRE</Text>
                <Text style={s.holderName} numberOfLines={1}>{data.holderName}</Text>
              </View>
              <Text style={s.nominatif}>NOMINATIF</Text>
            </View>

            <View style={s.qrWrap}>
              <Svg style={s.qrHalo} width={QR_BOX + 20} height={QR_BOX + 20} pointerEvents="none">
                <Defs>
                  <RadialGradient id={gq} cx="50%" cy="50%" r="50%">
                    <Stop offset="0" stopColor={t.ink} stopOpacity={0.55} />
                    <Stop offset="0.66" stopColor={t.ink} stopOpacity={0} />
                  </RadialGradient>
                </Defs>
                <Circle cx={(QR_BOX + 20) / 2} cy={(QR_BOX + 20) / 2} r={(QR_BOX + 20) / 2} fill={`url(#${gq})`} />
              </Svg>
              <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }]} pointerEvents="none">
                <Svg width={QR_BOX} height={QR_BOX}>
                  <Circle cx={QR_BOX / 2} cy={QR_BOX / 2} r={QR_BOX / 2 - 4} stroke={t.rimHi} strokeOpacity={0.7} strokeWidth={1.5} strokeDasharray="5 6" fill="none" />
                </Svg>
              </Animated.View>
              <View style={[s.qrDisc, { borderColor: t.ink, shadowColor: t.ink }]}>
                <View style={{ width: QR_SIZE, height: QR_SIZE, alignItems: 'center', justifyContent: 'center' }}>{data.qr}</View>
              </View>
            </View>

            <View style={s.stats}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={s.kickerXs}>SÉRIE</Text>
                <Text style={s.statVal}>{data.serial}</Text>
              </View>
              <View style={{ flex: 1, gap: 4, alignItems: 'center' }}>
                <Text style={s.kickerXs}>STATUT</Text>
                <View style={s.statusRow}>
                  <View style={[s.statusDot, { backgroundColor: st.color, shadowColor: st.color }]} />
                  <Text style={[s.statVal, { color: st.color }]}>{st.label}</Text>
                </View>
              </View>
              <View style={{ flex: 1, gap: 4, alignItems: 'flex-end' }}>
                <Text style={s.kickerXs}>SÉCURITÉ</Text>
                <Text style={s.statVal}>CHIFFRÉ</Text>
              </View>
            </View>

            <View style={s.footer}>
              <View style={s.brand}>
                <InvoraMark size={14} />
                <InvoraWordmark height={11} />
              </View>
              <Text style={s.tagline}>THE NEW ERA OF DIGITAL ACCESS</Text>
            </View>
          </View>
        </LinearGradient>
      </LinearGradient>
    </View>
  );
}

const s = StyleSheet.create({
  glow: { borderRadius: 30, shadowOpacity: 0.45, shadowRadius: 24, shadowOffset: { width: 0, height: 12 }, elevation: 14 },
  rim: { borderRadius: 30, padding: 1.5 },
  inner: { borderRadius: 28.5, overflow: 'hidden' },
  art: { position: 'absolute', top: 0, alignSelf: 'center', width: 300, aspectRatio: 1.27 },
  topGlow: { position: 'absolute', left: 0, right: 0, top: 0, height: 260 },
  content: { paddingTop: 22, paddingHorizontal: 22, paddingBottom: 20, gap: 18 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandTitle: { fontFamily: FONT.bold, fontSize: 13, letterSpacing: 2.9, color: '#FFFFFF' },
  brandSub: { fontFamily: FONT.mono, fontSize: 9, letterSpacing: 2.3 },
  version: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' },
  versionText: { fontFamily: FONT.mono, fontSize: 10, letterSpacing: 1.2, color: 'rgba(255,255,255,0.7)' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  chipDot: { width: 6, height: 6, borderRadius: 3, shadowOpacity: 1, shadowRadius: 4, shadowOffset: { width: 0, height: 0 } },
  chipText: { fontFamily: FONT.monoSemi, fontSize: 10.5, letterSpacing: 1.5 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  iconBox: { width: 58, height: 58, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center', shadowOpacity: 0.35, shadowRadius: 13, shadowOffset: { width: 0, height: 0 } },
  name: { fontFamily: FONT.heavy, fontSize: 32, lineHeight: 34, letterSpacing: -0.96, color: '#FFFFFF' },
  passNo: { fontFamily: FONT.mono, fontSize: 10, letterSpacing: 2, color: 'rgba(255,255,255,0.6)' },
  kicker: { fontFamily: FONT.mono, fontSize: 10, letterSpacing: 2, color: 'rgba(255,255,255,0.55)' },
  kickerSm: { fontFamily: FONT.mono, fontSize: 9.5, letterSpacing: 2.1, color: 'rgba(255,255,255,0.5)' },
  kickerXs: { fontFamily: FONT.mono, fontSize: 9, letterSpacing: 1.8, color: 'rgba(255,255,255,0.5)' },
  bars: { flexDirection: 'row', gap: 5 },
  bar: { flex: 1, height: 6, borderRadius: 3, shadowOffset: { width: 0, height: 0 } },
  eventBox: { gap: 5, paddingVertical: 13, paddingHorizontal: 15, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.045)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.09)' },
  eventTitle: { fontFamily: FONT.semibold, fontSize: 17, color: '#FFFFFF' },
  eventWhen: { fontFamily: FONT.regular, fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  holder: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: FONT.bold, fontSize: 14 },
  holderName: { fontFamily: FONT.semibold, fontSize: 16, color: '#FFFFFF' },
  nominatif: { fontFamily: FONT.mono, fontSize: 9.5, letterSpacing: 1.7, color: 'rgba(255,255,255,0.55)' },
  qrWrap: { width: QR_BOX, height: QR_BOX, alignSelf: 'center', marginTop: 2, alignItems: 'center', justifyContent: 'center' },
  qrHalo: { position: 'absolute', left: -10, top: -10 },
  qrDisc: { position: 'absolute', left: 14, top: 14, right: 14, bottom: 14, borderRadius: (QR_BOX - 28) / 2, backgroundColor: INK.qrPaper, borderWidth: 3, alignItems: 'center', justifyContent: 'center', shadowOpacity: 0.55, shadowRadius: 17, shadowOffset: { width: 0, height: 0 }, elevation: 8 },
  stats: { flexDirection: 'row', gap: 8 },
  statVal: { fontFamily: FONT.monoSemi, fontSize: 12, color: '#FFFFFF' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusDot: { width: 6, height: 6, borderRadius: 3, shadowOpacity: 1, shadowRadius: 4, shadowOffset: { width: 0, height: 0 } },
  footer: { alignItems: 'center', gap: 8, paddingTop: 14, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' },
  tagline: { fontFamily: FONT.mono, fontSize: 8.5, letterSpacing: 2.7, color: 'rgba(255,255,255,0.55)' },
});
