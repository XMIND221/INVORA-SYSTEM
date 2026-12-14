import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Image, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
  Text as SvgText,
  TextPath,
} from 'react-native-svg';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';
import { useReducedMotion } from '@/components/access-catalog/useReducedMotion';
import { ND } from '@/lib/access-catalog/accessTheme';

/** Bord de cire irrégulier : rayon qui ondule, comme une vraie goutte écrasée. */
function waxPath(cx: number, cy: number, r: number): string {
  const n = 72;
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2;
    const wobble =
      Math.sin(t * 7) * 0.028 + Math.sin(t * 13 + 1.3) * 0.018 + Math.sin(t * 3 + 0.4) * 0.022;
    const rr = r * (1 + wobble);
    pts.push(`${(cx + Math.cos(t) * rr).toFixed(2)},${(cy + Math.sin(t) * rr).toFixed(2)}`);
  }
  return `M${pts.join(' L')} Z`;
}

/**
 * Sceau de cire INVORA : cachet doré estampé, légende qui tourne lentement,
 * reflet qui passe et halo qui respire. On « brise le sceau » pour ouvrir.
 */
export function WaxSeal({
  size = 104,
  tone = '#7C67AD',
  caption = '✦ INVORA ✦ ACCÈS PRIVÉ ✦ SCELLÉ ',
}: {
  size?: number;
  /** Teinte de la cire (couleur du type d’accès). */
  tone?: string;
  caption?: string;
}) {
  const reduce = useReducedMotion();
  const spin = useRef(new Animated.Value(0)).current;
  const breath = useRef(new Animated.Value(0)).current;
  const glint = useRef(new Animated.Value(0)).current;
  const uid = useMemo(() => `seal${Math.random().toString(36).slice(2, 8)}`, []);

  useEffect(() => {
    if (reduce) return;
    const a = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 24000, easing: Easing.linear, useNativeDriver: ND }),
    );
    const b = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, { toValue: 1, duration: 1600, easing: Easing.out(Easing.quad), useNativeDriver: ND }),
        Animated.timing(breath, { toValue: 0, duration: 0, useNativeDriver: ND }),
        Animated.delay(500),
      ]),
    );
    const c = Animated.loop(
      Animated.sequence([
        Animated.delay(1400),
        Animated.timing(glint, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.cubic), useNativeDriver: ND }),
        Animated.timing(glint, { toValue: 0, duration: 0, useNativeDriver: ND }),
      ]),
    );
    a.start();
    b.start();
    c.start();
    return () => {
      a.stop();
      b.stop();
      c.stop();
    };
  }, [reduce, spin, breath, glint]);

  const S = size;
  const c = S / 2;
  const R = S * 0.4;
  const ring = S * 0.31;
  const textR = S * 0.335;
  const wax = waxPath(c, c, R);

  return (
    <View style={{ width: S * 1.5, height: S * 1.5, alignItems: 'center', justifyContent: 'center' }}>
      {/* Halo qui respire : « touchez-moi ». */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          width: R * 2,
          height: R * 2,
          borderRadius: R,
          borderWidth: 1.5,
          borderColor: '#B3A2DB',
          opacity: breath.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.75, 0] }),
          transform: [{ scale: breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.45] }) }],
        }}
      />
      <View style={{ width: S, height: S }}>
        <Svg width={S} height={S} style={{ position: 'absolute' }}>
          <Defs>
            <RadialGradient id={`${uid}-wax`} cx="38%" cy="32%" r="75%">
              <Stop offset="0" stopColor="#FFF1C2" />
              <Stop offset="0.22" stopColor={tone} />
              <Stop offset="0.7" stopColor="#7A5A1E" />
              <Stop offset="1" stopColor="#3A2A0C" />
            </RadialGradient>
            <LinearGradient id={`${uid}-rim`} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#FFF4CF" stopOpacity={0.95} />
              <Stop offset="0.5" stopColor="#67519A" stopOpacity={0.5} />
              <Stop offset="1" stopColor="#140E22" stopOpacity={0.9} />
            </LinearGradient>
            <RadialGradient id={`${uid}-well`} cx="50%" cy="55%" r="55%">
              <Stop offset="0" stopColor="#5C4314" stopOpacity={0.55} />
              <Stop offset="1" stopColor="#1E1505" stopOpacity={0.15} />
            </RadialGradient>
          </Defs>
          {/* Ombre portée de la cire. */}
          <Path d={waxPath(c + 1.5, c + 3, R)} fill="#000" opacity={0.35} />
          <Path d={wax} fill={`url(#${uid}-wax)`} />
          <Path d={wax} fill="none" stroke={`url(#${uid}-rim)`} strokeWidth={1.4} />
          {/* Cuvette estampée + double filet. */}
          <Circle cx={c} cy={c} r={ring} fill={`url(#${uid}-well)`} />
          <Circle cx={c} cy={c} r={ring} fill="none" stroke="#CABCEB" strokeOpacity={0.55} strokeWidth={1} />
          <Circle cx={c} cy={c} r={ring - 3} fill="none" stroke="#140E22" strokeOpacity={0.5} strokeWidth={0.8} />
        </Svg>

        {/* Légende gravée qui tourne lentement. */}
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            width: S,
            height: S,
            transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }],
          }}
        >
          <Svg width={S} height={S}>
            <Defs>
              <Path
                id={`${uid}-arc`}
                d={`M ${c - textR},${c} a ${textR},${textR} 0 1,1 ${textR * 2},0 a ${textR},${textR} 0 1,1 ${-textR * 2},0`}
              />
            </Defs>
            <G>
              <SvgText fill="#2B1E07" fillOpacity={0.75} fontSize={S * 0.072} fontWeight="700" letterSpacing={S * 0.022}>
                <TextPath href={`#${uid}-arc`}>{caption}</TextPath>
              </SvgText>
            </G>
          </Svg>
        </Animated.View>

        {/* Symbole INVORA en relief. */}
        <View
          pointerEvents="none"
          style={{ position: 'absolute', top: 0, left: 0, width: S, height: S, alignItems: 'center', justifyContent: 'center' }}
        >
          <View style={{ position: 'absolute', transform: [{ translateX: 0.8 }, { translateY: 1.2 }], opacity: 0.55 }}>
            <Image source={INVORA_BRAND.symboleBlanc} resizeMode="contain" style={{ width: S * 0.36, height: S * 0.36, tintColor: '#140E22' }} />
          </View>
          <Image source={INVORA_BRAND.symboleBlanc} resizeMode="contain" style={{ width: S * 0.36, height: S * 0.36, tintColor: '#FFF0C4' }} accessibilityLabel="INVORA" />
        </View>

        {/* Reflet qui balaie la cire. */}
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: c - R,
            top: c - R,
            width: R * 2,
            height: R * 2,
            borderRadius: R,
            overflow: 'hidden',
          }}
        >
          <Animated.View
            style={{
              position: 'absolute',
              top: -R,
              width: R * 0.5,
              height: R * 4,
              backgroundColor: 'rgba(255,248,220,0.42)',
              transform: [
                { translateX: glint.interpolate({ inputRange: [0, 1], outputRange: [-R, R * 2.4] }) },
                { rotate: '22deg' },
              ],
            }}
          />
        </View>
      </View>
    </View>
  );
}
