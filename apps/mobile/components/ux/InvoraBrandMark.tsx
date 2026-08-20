import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  View,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { INVORA_BRAND, INVORA_BRAND_COLORS } from '@/lib/invora-brand-assets';
import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Variant = 'full' | 'lockup' | 'symbole' | 'wordmark' | 'sceau' | 'monoBlanc' | 'monoNoir';

type Props = {
  /** lockup/full = symbole+mot horizontal · symbole · wordmark · sceau · mono */
  variant?: Variant;
  /** Hauteur cible (px). */
  height?: number;
  compact?: boolean;
  /** Halo doré animé (défaut true hors compact). */
  luminous?: boolean;
  /** Pulse / brillance douce (défaut = luminous). */
  animated?: boolean;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
};

function sourceFor(variant: Variant) {
  switch (variant) {
    case 'symbole':
      return INVORA_BRAND.symbole;
    case 'wordmark':
      return INVORA_BRAND.typographie;
    case 'sceau':
      return INVORA_BRAND.iconeSceau;
    case 'monoBlanc':
      return INVORA_BRAND.logoCompletBlanc;
    case 'monoNoir':
      return INVORA_BRAND.logoCompletNoir;
    case 'full':
    case 'lockup':
    default:
      return INVORA_BRAND.logoLockup;
  }
}

function sizeFor(variant: Variant, height: number): { width: number; height: number } {
  if (variant === 'symbole' || variant === 'sceau') {
    return { width: height, height };
  }
  if (variant === 'wordmark') {
    return { width: Math.round(height * 4.4), height };
  }
  return { width: Math.round(height * (1024 / 576)), height };
}

/**
 * Marque INVORA — logo seul, sans cadre, avec halo / brillance douce.
 */
export function InvoraBrandMark({
  variant = 'lockup',
  height,
  compact,
  luminous,
  animated,
  style,
  imageStyle,
}: Props) {
  useTheme();
  const isMark = variant === 'symbole' || variant === 'sceau';
  const h = height ?? (compact ? (isMark ? 36 : 34) : isMark ? 44 : 42);
  const dims = sizeFor(variant, h);
  const showGlow = luminous ?? !compact;
  const showMotion = animated ?? showGlow;

  const pulse = useRef(new Animated.Value(0)).current;
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!showMotion) return;
    const pulseLoop = Animated.loop(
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
    const shimmerLoop = Animated.loop(
      Animated.timing(shimmer, {
        toValue: 1,
        duration: 3600,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
    );
    pulseLoop.start();
    shimmerLoop.start();
    return () => {
      pulseLoop.stop();
      shimmerLoop.stop();
    };
  }, [pulse, shimmer, showMotion]);

  const logoOpacity = showMotion
    ? shimmer.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.9, 1, 0.9] })
    : 1;
  const logoScale = showMotion
    ? pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.035] })
    : 1;
  const haloScale = showMotion
    ? pulse.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.12] })
    : 1;
  const haloOpacity = showMotion
    ? pulse.interpolate({ inputRange: [0, 1], outputRange: [0.06, 0.16] })
    : 0.1;

  return (
    <View style={[styles.wrap, style]} accessibilityRole="image" accessibilityLabel="INVORA">
      {showGlow ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.halo,
            {
              width: dims.width * 0.65,
              height: dims.height * 0.5,
              borderRadius: dims.height,
              opacity: haloOpacity,
              transform: [{ scale: haloScale }],
            },
          ]}
        />
      ) : null}
      <Animated.View
        style={{
          opacity: logoOpacity,
          transform: [{ scale: logoScale }],
        }}
      >
        <Image
          source={sourceFor(variant)}
          style={[
            {
              width: dims.width,
              height: dims.height,
              resizeMode: 'contain',
            },
            showGlow ? styles.shineImage : null,
            imageStyle,
          ]}
          accessible={false}
        />
      </Animated.View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    backgroundColor: INVORA_BRAND_COLORS.orClair,
    ...Platform.select({
      ios: {
        shadowColor: INVORA_BRAND_COLORS.orClair,
        shadowOpacity: 1,
        shadowRadius: 22,
        shadowOffset: { width: 0, height: 0 },
      },
      android: {
        elevation: 0,
      },
      default: {},
    }),
  },
  shineImage: {
    ...Platform.select({
      ios: {
        shadowColor: INVORA_BRAND_COLORS.or,
        shadowOpacity: 0.85,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 0 },
      },
      android: {
        elevation: 8,
      },
      default: {},
    }),
  },
}));
