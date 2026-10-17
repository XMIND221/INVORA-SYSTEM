import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Image,
  View,
  type ImageSourcePropType,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';
import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Variant = 'full' | 'lockup' | 'symbole' | 'wordmark' | 'sceau' | 'monoBlanc' | 'monoNoir';

type Props = {
  /** lockup/full = symbole+mot horizontal · symbole · wordmark · sceau · mono */
  variant?: Variant;
  /** Hauteur cible (px). */
  height?: number;
  compact?: boolean;
  /**
   * Animation douce du logo uniquement (opacité / scale).
   * Aucun halo, ombre ni plaque derrière.
   */
  luminous?: boolean;
  /** Pulse / brillance douce (défaut = luminous). */
  animated?: boolean;
  /**
   * Caméléon multicolore.
   * Avec `symbole` : le mot INVORA sort en balayage laser depuis la bouche.
   */
  chroma?: boolean;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
};

const CHROMA = [
  '#F6DE8B',
  '#EE8F5F',
  '#E4703A',
  '#D4AF37',
  '#C9A0E8',
  '#7AB8E8',
  '#6EE7C5',
  '#F6DE8B',
] as const;

/** Exporté pour synchroniser d’autres marques (ex. pastille bascule mode). */
export const INVORA_CHROMA = CHROMA;

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [
    Number.parseInt(h.slice(0, 2), 16),
    Number.parseInt(h.slice(2, 4), 16),
    Number.parseInt(h.slice(4, 6), 16),
  ];
}

function mixHex(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const u = Math.max(0, Math.min(1, t));
  const r = Math.round(ar + (br - ar) * u);
  const g = Math.round(ag + (bg - ag) * u);
  const bl = Math.round(ab + (bb - ab) * u);
  return `#${[r, g, bl].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
}

export function invoraChromaAt(progress: number): string {
  const n = CHROMA.length - 1;
  const scaled = ((((progress % 1) + 1) % 1) * n);
  const i = Math.min(n - 1, Math.floor(scaled));
  return mixHex(CHROMA[i]!, CHROMA[i + 1]!, scaled - i);
}

function chromaAt(progress: number): string {
  return invoraChromaAt(progress);
}

/** Thème sombre : faucon, jamais le complet-blanc. */
const VVIP_LOCKUP = INVORA_BRAND.logoDarkLockup;
const FAUCON = INVORA_BRAND.symboleCard;

/** Faucon d’origine + voile qui suit la teinte (le trait reste lisible). */
function FalconMark({
  size,
  tint,
  strength = 0.66,
}: {
  size: number;
  tint?: string;
  strength?: number;
}) {
  return (
    <View style={{ width: size, height: size }}>
      <Image
        source={FAUCON}
        style={{ width: size, height: size, resizeMode: 'contain' }}
        accessible={false}
      />
      {tint ? (
        <Image
          source={FAUCON}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: size,
            height: size,
            resizeMode: 'contain',
            tintColor: tint,
            opacity: strength,
          }}
          accessible={false}
        />
      ) : null}
    </View>
  );
}

function sourceFor(variant: Variant, isDark: boolean): ImageSourcePropType {
  switch (variant) {
    case 'symbole':
      return isDark ? INVORA_BRAND.symbole : INVORA_BRAND.symboleNoir;
    case 'wordmark':
      return isDark ? VVIP_LOCKUP : INVORA_BRAND.typographie;
    case 'sceau':
      return isDark ? INVORA_BRAND.symbole : INVORA_BRAND.symboleNoir;
    case 'monoBlanc':
      return INVORA_BRAND.logoCompletBlanc;
    case 'monoNoir':
      return INVORA_BRAND.logoCompletNoir;
    case 'full':
      return isDark ? VVIP_LOCKUP : INVORA_BRAND.logoComplet;
    case 'lockup':
    default:
      return isDark ? VVIP_LOCKUP : INVORA_BRAND.logoLockup;
  }
}

function sizeFor(variant: Variant, height: number, isDark: boolean): { width: number; height: number } {
  if (variant === 'symbole' || variant === 'sceau') {
    return { width: height, height };
  }
  if (variant === 'wordmark' && !isDark) {
    return { width: Math.round(height * (1590 / 250)), height };
  }
  if (variant === 'wordmark') {
    return { width: Math.round(height * (2190 / 600)), height };
  }
  if (variant === 'monoBlanc' || variant === 'monoNoir' || variant === 'full') {
    return { width: Math.round(height * (1473 / 1312)), height };
  }
  return { width: Math.round(height * (2190 / 600)), height };
}

/**
 * Marque INVORA — logo seul, sans cadre / halo / plaque.
 * `chroma` + `symbole` : aigle caméléon + mot INVORA en révélation laser depuis la bouche.
 */
export function InvoraBrandMark({
  variant = 'lockup',
  height,
  compact,
  luminous,
  animated,
  chroma: _chroma = false,
  style,
  imageStyle,
}: Props) {
  const { isDark } = useTheme();
  const chroma = false && _chroma;
  const isMark = variant === 'symbole' || variant === 'sceau';
  const h = height ?? (compact ? (isMark ? 36 : 34) : isMark ? 44 : 42);
  const dims = sizeFor(variant, h, isDark);
  const showMotion = animated ?? luminous ?? !compact;
  const laserSpeak = chroma && variant === 'symbole';

  const pulse = useRef(new Animated.Value(0)).current;
  const chromaAnim = useRef(new Animated.Value(0)).current;
  const speak = useRef(new Animated.Value(0)).current;
  const [sealTint, setSealTint] = useState<string>(CHROMA[0]);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((v) => {
      if (mounted) setReduceMotion(v);
    });
    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', setReduceMotion);
    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);

  useEffect(() => {
    if ((!showMotion && !chroma) || reduceMotion) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, showMotion, chroma, reduceMotion]);

  useEffect(() => {
    if (!chroma) return;
    const listener = chromaAnim.addListener(({ value }) => setSealTint(chromaAt(value)));
    const loop = Animated.loop(
      Animated.timing(chromaAnim, {
        toValue: 1,
        duration: 7500,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: false,
      }),
    );
    loop.start();
    return () => {
      loop.stop();
      chromaAnim.removeListener(listener);
    };
  }, [chroma, chromaAnim]);

  useEffect(() => {
    if (!laserSpeak) {
      speak.setValue(0);
      return;
    }
    if (reduceMotion) {
      speak.setValue(1);
      return;
    }
    speak.setValue(0);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(speak, {
          toValue: 1,
          duration: 2800,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.delay(2200),
        Animated.timing(speak, {
          toValue: 0,
          duration: 1600,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.delay(900),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [laserSpeak, reduceMotion, speak]);

  const logoOpacity =
    showMotion || chroma
      ? pulse.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] })
      : 1;
  const logoScale =
    showMotion || chroma
      ? pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.02] })
      : 1;

    if (laserSpeak) {
      const sealH = h;
      const wordH = Math.round(h * 0.4);
      const wordW = Math.round(wordH * (2400 / 448));
      /** Sort du cri, sans toucher le bec — petit air entre bec et I. */
      const beakGap = Math.max(6, Math.round(sealH * 0.1));
      const leadPad = Math.max(2, Math.round(wordH * 0.04));
      const beakDrop = Math.round(sealH * 0.08);
      const clipMax = leadPad + wordW;
      const clipW = speak.interpolate({
        inputRange: [0, 1],
        outputRange: [2, clipMax],
      });
      const laserOpacity = speak.interpolate({
        inputRange: [0, 0.05, 0.88, 1],
        outputRange: [0, 1, 1, 0.45],
      });

      return (
        <View style={[styles.wrap, style]} accessibilityRole="image" accessibilityLabel="INVORA">
          <Animated.View
            style={[
              styles.laserRow,
              {
                opacity: logoOpacity,
                transform: [{ scale: logoScale }],
              },
            ]}
          >
            <View style={{ width: sealH, height: sealH, zIndex: 2 }}>
              <FalconMark size={sealH} tint={sealTint} />
            </View>
            <View
              style={[
                styles.speakTrack,
                {
                  marginLeft: beakGap,
                  marginTop: beakDrop,
                  height: sealH,
                  zIndex: 1,
                },
              ]}
            >
              <Animated.View style={[styles.speakClip, { width: clipW, height: wordH }]}>
                <Image
                  source={INVORA_BRAND.typographie}
                  style={[
                    {
                      width: wordW,
                      height: wordH,
                      marginLeft: leadPad,
                      tintColor: sealTint,
                      resizeMode: 'contain',
                    },
                    imageStyle,
                  ]}
                  accessible={false}
                />
                <Animated.View
                  pointerEvents="none"
                  style={[styles.laserEdge, { opacity: laserOpacity }]}
                >
                  <LinearGradient
                    colors={[
                      'transparent',
                      `${sealTint}88`,
                      '#FFFFFF',
                      `${sealTint}CC`,
                      'transparent',
                    ]}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={styles.laserBeam}
                  />
                </Animated.View>
              </Animated.View>
            </View>
          </Animated.View>
        </View>
      );
    }

    const sealH = h;
    const wordH = Math.round(h * 0.42);
    const wordW = Math.round(wordH * (2400 / 448));
    if (chroma) {
      return (
        <View style={[styles.wrap, style]} accessibilityRole="image" accessibilityLabel="INVORA">
          <Animated.View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: Math.round(h * 0.18),
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
            }}
          >
            <FalconMark size={sealH} tint={sealTint} />
            <Image
              source={INVORA_BRAND.typographie}
              style={[
                { width: wordW, height: wordH, tintColor: sealTint, resizeMode: 'contain' },
                imageStyle,
              ]}
              accessible={false}
            />
          </Animated.View>
        </View>
      );
    }

  return (
    <View style={[styles.wrap, style]} accessibilityRole="image" accessibilityLabel="INVORA">
      <Animated.Image
        source={sourceFor(variant, isDark)}
        style={[
          {
            width: dims.width,
            height: dims.height,
            resizeMode: 'contain',
            opacity: logoOpacity,
            transform: [{ scale: logoScale }],
          },
          imageStyle,
        ]}
        accessible={false}
      />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  laserRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  speakTrack: {
    justifyContent: 'center',
    overflow: 'visible',
  },
  speakClip: {
    overflow: 'hidden',
    justifyContent: 'center',
  },
  laserEdge: {
    position: 'absolute',
    right: -1,
    top: 0,
    bottom: 0,
    width: 10,
    justifyContent: 'center',
  },
  laserBeam: {
    width: 10,
    height: '100%',
    borderRadius: 1,
  },
}));
