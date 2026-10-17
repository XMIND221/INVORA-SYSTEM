// Tuile d'accès INVORA — grille « Types d'accès ». Appui => onPress(type) ouvre AccessDetailSheet.
import React from 'react';
import { Pressable, View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Defs, LinearGradient as SvgGrad, Stop, RadialGradient, Rect } from 'react-native-svg';
import { AccessType, accessTheme, GATE_PATH } from './accessTheme';
import InvoraSymbol from './InvoraSymbol'; // ← brancher le symbole officiel existant (props size, color)

export default function AccessTile({ type, onPress }: { type: AccessType; onPress: (t: AccessType) => void }) {
  const th = accessTheme(type);
  const num = String(type.order).padStart(2, '0');
  const k = type.key;
  return (
    <Pressable onPress={() => onPress(type)} accessibilityRole="button" accessibilityLabel={`Accès ${type.name}, voir le détail`}
      style={({ pressed }) => [s.tile, { borderColor: th.rim, transform: [{ scale: pressed ? 0.985 : 1 }] }]}>
      <LinearGradient colors={th.tileBg} locations={[0, 0.34, 0.72, 1]} start={{ x: 0, y: 0.2 }} end={{ x: 1, y: 0.8 }} style={StyleSheet.absoluteFill} />
      {/* halo coloré derrière l'emblème */}
      <Svg style={StyleSheet.absoluteFill}>
        <Defs><RadialGradient id={`h-${k}`} cx="78%" cy="42%" rx="60%" ry="75%"><Stop offset="0" stopColor={th.glow} /><Stop offset="1" stopColor={th.glow} stopOpacity={0} /></RadialGradient></Defs>
        <Rect width="100%" height="100%" fill={`url(#h-${k})`} />
      </Svg>
      {/* porte INVORA : arcs ouverts + axe coupé */}
      <Svg viewBox="0 0 100 100" style={s.gate}>
        <Defs><SvgGrad id={`g-${k}`} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={th.stops[0]} /><Stop offset="0.5" stopColor={th.stops[1]} /><Stop offset="1" stopColor={th.stops[2]} stopOpacity={0.4} /></SvgGrad></Defs>
        <Path d={GATE_PATH} stroke={`url(#g-${k})`} strokeWidth={1.1} strokeLinecap="round" fill="none" />
      </Svg>
      {/* emblème du rôle */}
      <Svg viewBox="0 0 24 24" style={s.emblem}>
        <Defs><SvgGrad id={`e-${k}`} x1="0" y1="0" x2="1" y2="1">{th.stops.map((c, i) => <Stop key={i} offset={[0, 0.35, 0.6, 1][i]} stopColor={c} />)}</SvgGrad></Defs>
        <Path d={type.iconPath} stroke={`url(#e-${k})`} strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </Svg>
      {/* voile de lisibilité côté texte */}
      <LinearGradient colors={['rgba(7,9,13,0.62)', 'rgba(7,9,13,0.18)', 'rgba(7,9,13,0)']} locations={[0, 0.46, 0.64]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={['rgba(7,9,13,0)', 'rgba(7,9,13,0.5)']} locations={[0.58, 1]} style={StyleSheet.absoluteFill} />
      {/* découpe de ticket */}
      <View style={s.perf} />
      <View style={[s.notch, { top: -9, borderColor: th.rim }]} />
      <View style={[s.notch, { bottom: -9, borderColor: th.rim }]} />
      <View style={s.content}>
        <View style={s.brand}><InvoraSymbol size={15} color="#FFFFFF" /><Text style={s.brandTxt}>INVORA ACCESS</Text></View>
        <View style={{ flex: 1 }} />
        <Text style={[s.num, { color: th.ink }]}>{num}</Text>
        <View style={s.row}>
          <View style={{ flexShrink: 1 }}>
            <Text style={s.name} numberOfLines={1}>{type.name}</Text>
            <Text style={s.label}>{type.label}</Text>
          </View>
          <View style={s.chev}><Svg width={14} height={14} viewBox="0 0 24 24"><Path d="M9 6l6 6-6 6" stroke="#FFF" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg></View>
        </View>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  tile: { aspectRatio: 1.9, borderRadius: 22, overflow: 'hidden', borderWidth: 1, backgroundColor: '#07090D' },
  gate: { position: 'absolute', right: '-2%', top: '-3%', width: '48%', height: '90%', opacity: 0.85 },
  emblem: { position: 'absolute', right: '9%', top: '18%', width: '26%', height: '48%' },
  perf: { position: 'absolute', left: '54%', top: 16, bottom: 16, borderLeftWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.16)' },
  notch: { position: 'absolute', left: '54%', marginLeft: -9, width: 18, height: 18, borderRadius: 9, backgroundColor: '#07090D', borderWidth: 1 }, // = couleur du fond de l'écran
  content: { ...StyleSheet.absoluteFillObject, paddingLeft: 18, paddingRight: 16, paddingTop: 16, paddingBottom: 15 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandTxt: { fontFamily: 'GeistMono_500Medium', fontSize: 10, letterSpacing: 2.4, color: 'rgba(255,255,255,0.7)' },
  num: { fontFamily: 'GeistMono_500Medium', fontSize: 13, letterSpacing: 0.8 },
  row: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10, marginTop: 2 },
  name: { fontFamily: 'Geist_700Bold', fontSize: 22, lineHeight: 24, letterSpacing: -0.3, color: '#FFF' },
  label: { fontFamily: 'GeistMono_600SemiBold', fontSize: 10.5, letterSpacing: 1.5, color: 'rgba(255,255,255,0.78)', marginTop: 5 },
  chev: { width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' },
});
