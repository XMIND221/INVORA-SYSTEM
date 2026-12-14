import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, LinearGradient as SvgLinear, Path, Rect, Stop } from 'react-native-svg';
import { InvoraAccessSymbol } from '@/components/access-catalog/InvoraAccessSymbol';
import { ACCESS_IMAGES } from '@/lib/access-catalog/accessImages';
import { accessTypeMark, ND, type AccessType } from '@/lib/access-catalog/accessTheme';
import { hapticSelection } from '@/lib/haptics';
import { fonts } from '@/constants/theme';
import { InvoraWordmark } from '@/components/ux/InvoraWordmark';

const R = 24;
export const PASS_ASPECT = 1.58;

/** Couleurs du pass pour un accès officiel ou sur mesure. */
function palette(type: AccessType | null, accent?: string) {
  if (type) {
    const t = type.tokens;
    const metal = type.metal;
    return {
      bg: [t.edge, '#0B0C10'] as const,
      ink: t.ink,
      foil: metal ? [metal.lo, metal.hi, metal.mid, metal.hi, metal.lo] : t.foil ?? ['#524375', '#B4A2DC', '#6B569C', '#C6B8E5', '#524375'],
      rim: t.rimTile,
      tone: type.color,
      glint: type.key === 'vvip' ? '#DCDCE6' : '#A492CE',
    };
  }
  const a = accent ?? '#3E8E86';
  return {
    bg: [a, '#0B0C10'] as const,
    ink: '#F3E7C8',
    foil: ['#524375', '#B4A2DC', '#6B569C', '#C6B8E5', '#524375'],
    rim: 'rgba(255,255,255,0.14)',
    tone: a,
    glint: '#A492CE',
  };
}

function formatDay(date?: string | null) {
  if (!date) return '';
  const d = new Date(`${date}T12:00:00`);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).replace('.', '').toUpperCase();
}

/**
 * Pass d’accès façon carte premium : laque, guilloché, bande de dorure,
 * talon détachable avec QR d’aperçu. Pensé pour être empilé (l’en-tête
 * reste lisible quand seule la tête de la carte dépasse).
 */
export function AccessPassCard({
  type,
  name,
  count,
  unit,
  eventTitle,
  eventDate,
  eventTime,
  eventPlace,
  accent,
  index = 0,
  onPress,
  cue,
}: {
  type: AccessType | null;
  name: string;
  count: number;
  unit: string;
  eventTitle?: string;
  eventDate?: string | null;
  eventTime?: string | null;
  eventPlace?: string | null;
  accent?: string;
  index?: number;
  /** Sans onPress, la carte est purement décorative (pas de bouton imbriqué). */
  onPress?: () => void;
  /** Montre le halo « OUVRIR » même quand le parent gère le toucher. */
  cue?: boolean;
}) {
  const p = palette(type, accent);
  const [w, setW] = useState(0);
  const h = w / PASS_ASPECT;
  const sheen = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(1)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const uid = `pass-${(type?.key ?? name).replace(/\W/g, '')}-${index}`;
  const art = type ? ACCESS_IMAGES[type.key] : undefined;
  const stubW = Math.max(64, w * 0.24);
  const mark = type ? accessTypeMark(type.key, type.name) : name.toUpperCase();
  const label = type?.label ?? 'ACCÈS SUR MESURE';
  const day = formatDay(eventDate);
  const serial = `N° 001 — ${String(Math.max(1, count)).padStart(3, '0')}`;

  useEffect(() => {
    if (!w) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(1400 + index * 700),
        Animated.timing(sheen, { toValue: 1, duration: 1800, easing: Easing.bezier(0.4, 0, 0.2, 1), useNativeDriver: ND }),
        Animated.timing(sheen, { toValue: 0, duration: 0, useNativeDriver: ND }),
        Animated.delay(4200),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [w, sheen, index]);

  // Halo qui respire autour du QR : « touchez pour ouvrir ».
  useEffect(() => {
    if (!onPress && !cue) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1300, easing: Easing.out(Easing.quad), useNativeDriver: ND }),
        Animated.timing(pulse, { toValue: 0, duration: 0, useNativeDriver: ND }),
        Animated.delay(500),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, onPress, cue]);

  const onLayout = (e: LayoutChangeEvent) => {
    const nw = Math.round(e.nativeEvent.layout.width);
    if (nw !== w) setW(nw);
  };

  return (
    <Animated.View style={{ width: '100%', transform: [{ scale: press }] }}>
      <Pressable
        disabled={!onPress}
        onPress={() => {
          hapticSelection();
          onPress?.();
        }}
        onPressIn={() => Animated.spring(press, { toValue: 0.985, useNativeDriver: ND, speed: 40, bounciness: 0 }).start()}
        onPressOut={() => Animated.spring(press, { toValue: 1, useNativeDriver: ND, speed: 30, bounciness: 4 }).start()}
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={`${name}, ${count} ${unit}`}
        accessibilityHint={onPress ? 'Ouvre le détail de l’accès' : undefined}
        style={s.shadow}
      >
        <View style={[s.card, { aspectRatio: PASS_ASPECT }]} onLayout={onLayout}>
          <LinearGradient style={StyleSheet.absoluteFill} colors={p.bg} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />

          {art && h > 0 ? (
            <Image
              source={art}
              resizeMode="cover"
              style={{ position: 'absolute', right: stubW, top: 0, width: w * 0.62, height: h, opacity: 0.55 }}
            />
          ) : null}
          <LinearGradient
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            colors={['rgba(9,10,14,0.92)', 'rgba(9,10,14,0.55)', 'rgba(9,10,14,0.15)']}
            locations={[0.25, 0.55, 1]}
          />

          {/* Guilloché + dorure */}
          {w > 0 ? (
            <Svg pointerEvents="none" style={StyleSheet.absoluteFill} width={w} height={h}>
              <Defs>
                <SvgLinear id={`${uid}-foil`} x1="0" y1="0" x2="1" y2="0">
                  {p.foil.map((c, i) => (
                    <Stop key={i} offset={i / (p.foil.length - 1)} stopColor={c} />
                  ))}
                </SvgLinear>
              </Defs>
              {Array.from({ length: 14 }).map((_, i) => {
                const y = h * 0.18 + i * (h * 0.05);
                return (
                  <Path
                    key={i}
                    d={`M0 ${y} C ${w * 0.2} ${y - 14}, ${w * 0.35} ${y + 14}, ${w * 0.55} ${y} S ${w * 0.85} ${y - 12}, ${w} ${y}`}
                    stroke={p.ink}
                    strokeOpacity={0.07}
                    strokeWidth={0.8}
                    fill="none"
                  />
                );
              })}
              {/* Rosette */}
              {Array.from({ length: 9 }).map((_, i) => (
                <Circle
                  key={`c${i}`}
                  cx={w - stubW - 26}
                  cy={h * 0.3}
                  r={10 + i * 5}
                  stroke={p.ink}
                  strokeOpacity={0.06}
                  strokeWidth={0.8}
                  fill="none"
                />
              ))}
              {/* Bande de dorure */}
              <Rect x={0} y={h * 0.64} width={w - stubW} height={2.2} fill={`url(#${uid}-foil)`} />
              <Rect x={0} y={h * 0.64 + 5} width={w - stubW} height={0.8} fill={`url(#${uid}-foil)`} opacity={0.6} />
              {/* Perforation du talon */}
              {Array.from({ length: Math.floor(h / 9) }).map((_, i) => (
                <Circle key={`p${i}`} cx={w - stubW} cy={6 + i * 9} r={1.6} fill="rgba(255,255,255,0.28)" />
              ))}
            </Svg>
          ) : null}

          {/* Reflet qui passe */}
          {w > 0 ? (
            <Animated.View
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: -20,
                bottom: -20,
                width: w * 0.3,
                transform: [
                  { translateX: sheen.interpolate({ inputRange: [0, 1], outputRange: [-w * 0.5, w * 1.1] }) },
                  { skewX: '-18deg' },
                ],
              }}
            >
              <LinearGradient
                style={StyleSheet.absoluteFill}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                colors={['rgba(255,248,230,0)', 'rgba(255,248,230,0.13)', 'rgba(255,248,230,0)']}
              />
            </Animated.View>
          ) : null}

          {/* En-tête (reste visible dans la pile) */}
          <View style={[s.header, { right: stubW + 14 }]}>
            <View style={s.brand}>
              <InvoraAccessSymbol size={14} opacity={0.92} />
              <Text style={[s.mark, { color: p.ink }]} numberOfLines={1}>
                {mark}
              </Text>
              <InvoraWordmark height={10} style={{ marginLeft: "auto" }} />
            </View>
          </View>

          {/* Corps */}
          <View style={[s.body, { right: stubW + 14, top: h * 0.34 }]}>
            {eventTitle ? (
              <Text style={s.event} numberOfLines={1}>
                {eventTitle}
              </Text>
            ) : null}
            <Text style={s.eventMeta} numberOfLines={1}>
              {[day, eventTime?.slice(0, 5), eventPlace].filter(Boolean).join('  ·  ')}
            </Text>
          </View>

          <View style={[s.footer, { right: stubW + 14 }]}>
            <Text style={s.name} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
              {name}
            </Text>
            <Text style={[s.label, { color: p.ink }]} numberOfLines={1}>
              {label}  ·  {serial}
            </Text>
          </View>

          {/* Talon */}
          <View style={[s.stub, { width: stubW }]}>
            <Text style={[s.count, { color: p.ink }]} numberOfLines={1} adjustsFontSizeToFit>
              {count}
            </Text>
            <Text style={s.unit}>{unit.toUpperCase()}</Text>
            <View style={{ flex: 1 }} />
            <View style={s.qrWrap}>
              {onPress || cue ? (
                <Animated.View
                  pointerEvents="none"
                  style={[
                    s.qrPulse,
                    {
                      borderColor: p.glint,
                      opacity: pulse.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.9, 0] }),
                      transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.35] }) }],
                    },
                  ]}
                />
              ) : null}
              <LinearGradient
                colors={[`${p.glint}33`, 'rgba(255,255,255,0.04)']}
                style={[s.qr, { borderColor: `${p.glint}AA` }]}
              >
                <View style={s.logoBox}>
                  <InvoraAccessSymbol size={26} />
                </View>
              </LinearGradient>
            </View>
            {onPress || cue ? (
              <View style={s.openRow}>
                <Text style={[s.openTxt, { color: p.glint }]}>OUVRIR</Text>
                <Svg width={8} height={8} viewBox="0 0 10 10">
                  <Path d="M3 1l4 4-4 4" stroke={p.glint} strokeWidth={1.6} fill="none" strokeLinecap="round" />
                </Svg>
              </View>
            ) : null}
          </View>

          {/* Bande de couleur du type : distingue les cartes dans la pile */}
          <View pointerEvents="none" style={[s.strip, { backgroundColor: p.tone }]} />
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, s.rim, { borderColor: p.rim }]} />
          <View pointerEvents="none" style={s.topLight} />
        </View>
      </Pressable>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  shadow: {
    width: '100%',
    borderRadius: R,
    shadowColor: '#000',
    shadowOpacity: 0.45,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 18 },
    elevation: 10,
  },
  card: { width: '100%', borderRadius: R, overflow: 'hidden', backgroundColor: '#0B0C10' },
  rim: { borderRadius: R, borderWidth: 1 },
  strip: { position: 'absolute', top: 0, left: 0, right: 0, height: 3, opacity: 0.9 },
  topLight: { position: 'absolute', top: 0, left: R, right: R, height: 1, backgroundColor: 'rgba(255,255,255,0.22)' },
  header: { position: 'absolute', left: 18, top: 13, flexDirection: 'row' },
  brand: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandTxt: { marginLeft: 'auto', fontFamily: fonts.monoMedium, fontSize: 9, letterSpacing: 2.2, color: 'rgba(255,255,255,0.55)' },
  mark: { flexShrink: 1, fontFamily: fonts.monoSemiBold, fontSize: 12.5, letterSpacing: 2 },
  body: { position: 'absolute', left: 18, gap: 2 },
  event: { fontFamily: 'Cormorant_500Medium_Italic', fontSize: 20, lineHeight: 23, color: '#F6F3EC' },
  eventMeta: { fontFamily: fonts.monoMedium, fontSize: 9.5, letterSpacing: 1.2, color: 'rgba(246,243,236,0.62)' },
  footer: { position: 'absolute', left: 18, bottom: 14, gap: 3 },
  name: { fontFamily: fonts.displaySemiBold, fontSize: 24, lineHeight: 27, letterSpacing: -0.4, color: '#FFFFFF' },
  label: { fontFamily: fonts.monoSemiBold, fontSize: 9, letterSpacing: 1.4 },
  stub: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
    paddingTop: 7,
    paddingBottom: 10,
    backgroundColor: 'rgba(255,255,255,0.045)',
  },
  count: { fontFamily: fonts.displaySemiBold, fontSize: 26, lineHeight: 29, letterSpacing: -0.6 },
  unit: { fontFamily: fonts.monoMedium, fontSize: 8.5, letterSpacing: 1.6, color: 'rgba(246,243,236,0.6)' },
  qrWrap: { alignItems: 'center', justifyContent: 'center' },
  qr: { padding: 6, borderRadius: 9, borderWidth: 1.2 },
  logoBox: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  qrPulse: { position: 'absolute', top: -2, left: -2, right: -2, bottom: -2, borderRadius: 11, borderWidth: 1.5 },
  openRow: { marginTop: 5, flexDirection: 'row', alignItems: 'center', gap: 3 },
  openTxt: { fontFamily: fonts.monoSemiBold, fontSize: 8, letterSpacing: 1.6 },
});
