import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { HERO_SLIDES } from '@/lib/public-landing';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const ROTATE_MS = 8000;
const FADE_MS = 1200;

type Props = {
  greeting: string;
  subtitle?: string;
};

export function HomeHero({ greeting, subtitle }: Props) {
  useTheme();
  const [index, setIndex] = useState(0);
  const fade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const tick = setInterval(() => {
      Animated.timing(fade, { toValue: 0, duration: FADE_MS, useNativeDriver: true }).start(
        ({ finished }) => {
          if (!finished) return;
          setIndex((i) => (i + 1) % HERO_SLIDES.length);
          Animated.timing(fade, { toValue: 1, duration: FADE_MS, useNativeDriver: true }).start();
        },
      );
    }, ROTATE_MS);
    return () => clearInterval(tick);
  }, [fade]);

  const slide = HERO_SLIDES[index];

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.imageLayer, { opacity: fade }]}>
        <Image source={{ uri: slide.image }} style={styles.image} resizeMode="cover" />
      </Animated.View>
      <LinearGradient
        colors={['rgba(8,8,8,0.15)', 'rgba(8,8,8,0.72)', 'rgba(8,8,8,0.95)']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.content}>
        <Text style={styles.eyebrow}>
          {slide.city} · {slide.country}
        </Text>
        <Text style={styles.greeting}>{greeting}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    height: 200,
    borderRadius: radius.lg,
    overflow: 'hidden',
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  imageLayer: { ...StyleSheet.absoluteFillObject },
  image: { width: '100%', height: '100%' },
  content: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.md,
  },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: 'rgba(245,245,245,0.7)',
    marginBottom: spacing.xs,
  },
  greeting: {
    fontFamily: fonts.serif,
    fontSize: 26,
    color: colors.foreground,
    letterSpacing: 0.5,
  },
  subtitle: {
    marginTop: 4,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: 'rgba(245,245,245,0.78)',
  },
}));
