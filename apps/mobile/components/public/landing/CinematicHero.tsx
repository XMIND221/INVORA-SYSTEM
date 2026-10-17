import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Platform,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { InvoraBrandMark } from '@/components/ux/InvoraBrandMark';
import { HERO_SLIDES } from '@/lib/public-landing';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const SLIDE_MS = 7000;
const FADE_MS = 1600;

type Props = {
  onCommencer: () => void;
  onExistingAccess: () => void;
};

export function CinematicHero({ onCommencer, onExistingAccess }: Props) {
  useTheme();
  const { height, width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const heroHeight = height * 0.94;
  const [index, setIndex] = useState(0);
  const fade = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(contentOpacity, {
      toValue: 1,
      duration: 900,
      delay: 200,
      useNativeDriver: true,
    }).start();
  }, [contentOpacity]);

  useEffect(() => {
    const kenBurns = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.05, duration: SLIDE_MS, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: 0, useNativeDriver: true }),
      ]),
    );
    kenBurns.start();
    return () => kenBurns.stop();
  }, [scale]);

  useEffect(() => {
    const tick = setInterval(() => {
      Animated.timing(fade, { toValue: 0, duration: FADE_MS, useNativeDriver: true }).start(
        ({ finished }) => {
          if (!finished) return;
          setIndex((i) => (i + 1) % HERO_SLIDES.length);
          Animated.timing(fade, { toValue: 1, duration: FADE_MS, useNativeDriver: true }).start();
        },
      );
    }, SLIDE_MS);
    return () => clearInterval(tick);
  }, [fade]);

  const slide = HERO_SLIDES[index];

  return (
    <View style={[styles.wrap, { height: heroHeight, width }]}>
      <Animated.View style={[styles.imageLayer, { opacity: fade, transform: [{ scale }] }]}>
        <Image source={{ uri: slide.image }} style={styles.image} resizeMode="cover" />
      </Animated.View>

      <LinearGradient
        colors={['rgba(8,8,8,0.25)', 'rgba(8,8,8,0.55)', 'rgba(8,8,8,0.92)']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />

      <Animated.View
        style={[
          styles.content,
          { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.xl, opacity: contentOpacity },
        ]}
      >
        <Text style={styles.eyebrow}>
          {slide.label} · {slide.country}
        </Text>
        <InvoraBrandMark variant="lockup" height={56} luminous chroma style={styles.brandMark} />
        <Text style={styles.tagline}>
          Créez.{'\n'}Invitez.{'\n'}Vendez.{'\n'}Contrôlez.
        </Text>
        <Text style={styles.sub}>
          Chaque événement commence par une Mother Card — créez, distribuez, contrôlez.
        </Text>

        <View style={styles.ctas}>
          <PressableClean style={styles.primaryBtn} onPress={onCommencer} pressedOpacity={0.9}>
            <Text style={styles.primaryLabel}>Commencer</Text>
          </PressableClean>
          {Platform.OS === 'ios' ? (
            <BlurView intensity={28} tint="dark" style={styles.secondaryBlur}>
              <PressableClean style={styles.secondaryBtn} onPress={onExistingAccess} pressedOpacity={0.88}>
                <Text style={styles.secondaryLabel}>J'ai déjà un accès</Text>
              </PressableClean>
            </BlurView>
          ) : (
            <PressableClean style={styles.secondaryBtnAndroid} onPress={onExistingAccess} pressedOpacity={0.88}>
              <Text style={styles.secondaryLabel}>J'ai déjà un accès</Text>
            </PressableClean>
          )}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { position: 'relative', overflow: 'hidden', backgroundColor: colors.background },
  imageLayer: { ...StyleSheet.absoluteFillObject },
  image: { width: '100%', height: '100%' },
  content: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.lg,
  },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
    color: 'rgba(245,245,245,0.72)',
    marginBottom: spacing.md,
  },
  brandMark: {
    alignSelf: 'flex-start',
    marginBottom: spacing.md,
  },
  tagline: {
    fontFamily: fonts.sans,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.3,
    color: colors.foreground,
    fontWeight: '300',
  },
  sub: {
    marginTop: spacing.md,
    fontFamily: fonts.sans,
    fontSize: 16,
    lineHeight: 24,
    color: 'rgba(245,245,245,0.78)',
    maxWidth: 320,
  },
  ctas: { marginTop: spacing.xl, gap: spacing.sm },
  primaryBtn: {
    backgroundColor: colors.foreground,
    borderRadius: radius.pill,
    paddingVertical: spacing.md + 2,
    alignItems: 'center',
  },
  primaryLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.background,
    letterSpacing: 0.2,
  },
  secondaryBlur: {
    borderRadius: radius.pill,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  secondaryBtn: {
    paddingVertical: spacing.md + 2,
    alignItems: 'center',
  },
  secondaryBtnAndroid: {
    borderRadius: radius.pill,
    paddingVertical: spacing.md + 2,
    alignItems: 'center',
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  secondaryLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    color: colors.foreground,
  },
}));
