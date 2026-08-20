import { Image } from 'expo-image';
import { useEffect, useRef } from 'react';
import {
  Animated,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import type { PassStoryFamily, PassStorySlide } from '@/lib/pass-story';
import { colors, fonts, spacing } from '@/constants/theme';

const MOOD_BG: Record<PassStorySlide['mood'], [string, string]> = {
  card: ['#120E0A', '#2A1A12'],
  ceremony: ['#1A120C', '#3D2A18'],
  reception: ['#140F0C', '#4A3420'],
  venue: ['#0E1218', '#1F2A38'],
  dress: ['#16110E', '#2C2018'],
  neutral: ['#0B0E13', '#1A1F28'],
};

const FAMILY_ACCENT: Record<PassStoryFamily, string> = {
  mariage: '#C9A24B',
  generic: colors.accent,
};

type Props = {
  slide: PassStorySlide;
  family: PassStoryFamily;
  height: number;
  active: boolean;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function PassStorySlideView({
  slide,
  family,
  height,
  active,
  children,
  style,
}: Props) {
  const accent = FAMILY_ACCENT[family];
  const [c0, c1] = MOOD_BG[slide.mood];
  const scale = useRef(new Animated.Value(0.94)).current;
  const veil = useRef(new Animated.Value(slide.mood === 'reception' ? 0.35 : 0)).current;
  const parallax = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: active ? 1 : 0.94,
        useNativeDriver: true,
        speed: 14,
        bounciness: 5,
      }),
      Animated.timing(parallax, {
        toValue: active ? 1 : 0,
        duration: 420,
        useNativeDriver: true,
      }),
      Animated.timing(veil, {
        toValue: active && slide.mood === 'reception' ? 0.55 : slide.mood === 'ceremony' ? 0.2 : 0,
        duration: 480,
        useNativeDriver: true,
      }),
    ]).start();
  }, [active, parallax, scale, slide.mood, veil]);

  const translateY = parallax.interpolate({
    inputRange: [0, 1],
    outputRange: [18, 0],
  });

  async function openMaps() {
    const q = slide.mapsQuery?.trim();
    if (!q) return;
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
    await Linking.openURL(url);
  }

  return (
    <View style={[styles.page, { height, backgroundColor: c0 }, style]}>
      {slide.coverUrl ? (
        <Animated.View
          style={[
            styles.coverWrap,
            {
              transform: [
                {
                  translateY: parallax.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-12, 0],
                  }),
                },
                { scale: slide.mood === 'card' ? 1.02 : 1.08 },
              ],
            },
          ]}
        >
          <Image source={{ uri: slide.coverUrl }} style={styles.cover} contentFit="cover" />
          <View style={[styles.coverScrim, { backgroundColor: c1, opacity: slide.mood === 'card' ? 0.42 : 0.72 }]} />
        </Animated.View>
      ) : (
        <View style={[styles.fallbackBg, { backgroundColor: c1 }]} />
      )}

      <Animated.View
        pointerEvents="none"
        style={[
          styles.veil,
          {
            opacity: veil,
            backgroundColor: family === 'mariage' ? 'rgba(245,236,216,0.22)' : 'rgba(255,255,255,0.08)',
          },
        ]}
      />

      <Animated.View style={[styles.content, { transform: [{ scale }, { translateY }] }]}>
        {children ? (
          children
        ) : (
          <>
            <Text style={[styles.eyebrow, { color: accent }]}>{slide.eyebrow}</Text>
            <Text style={styles.title}>{slide.title}</Text>
            {slide.lines.map((line) => (
              <Text key={line} style={styles.line}>
                {line}
              </Text>
            ))}
            {slide.mapsQuery ? (
              <Pressable onPress={() => void openMaps()} style={styles.mapsBtn} accessibilityRole="link">
                <Text style={[styles.mapsLabel, { color: accent }]}>Ouvrir l’itinéraire</Text>
              </Pressable>
            ) : null}
          </>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    width: '100%',
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  coverWrap: {
    ...StyleSheet.absoluteFillObject,
  },
  cover: {
    width: '100%',
    height: '100%',
  },
  coverScrim: {
    ...StyleSheet.absoluteFillObject,
  },
  fallbackBg: {
    ...StyleSheet.absoluteFillObject,
  },
  veil: {
    ...StyleSheet.absoluteFillObject,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 56,
    paddingTop: spacing.xl,
    gap: 10,
  },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 34,
    lineHeight: 40,
    color: '#F5ECD8',
  },
  line: {
    fontFamily: fonts.sans,
    fontSize: 16,
    lineHeight: 24,
    color: 'rgba(245,236,216,0.82)',
  },
  mapsBtn: {
    marginTop: spacing.sm,
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(201,162,75,0.45)',
  },
  mapsLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    letterSpacing: 0.4,
  },
});
