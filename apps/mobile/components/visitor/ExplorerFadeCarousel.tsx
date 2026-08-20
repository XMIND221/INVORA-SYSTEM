import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  uris: readonly [string, string, string];
  recyclingKey: string;
  priority?: 'low' | 'normal' | 'high';
  style?: StyleProp<ViewStyle>;
  holdMs?: number;
  fadeMs?: number;
};

/**
 * Carrousel 3 images — fondu croisé + Ken Burns léger.
 * Respecte reduce motion (image fixe).
 */
export function ExplorerFadeCarousel({
  uris,
  recyclingKey,
  priority = 'normal',
  style,
  holdMs = 3600,
  fadeMs = 1300,
}: Props) {
  useTheme();
  const slides = useMemo(
    () => [uris[0], uris[1], uris[2]].filter((u) => !!u?.trim()) as string[],
    [uris[0], uris[1], uris[2]],
  );
  const hasMedia = slides.length > 0;
  const [index, setIndex] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);

  const opacities = useRef([
    new Animated.Value(1),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;
  const scales = useRef([
    new Animated.Value(1),
    new Animated.Value(1),
    new Animated.Value(1),
  ]).current;

  useEffect(() => {
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    return () => sub.remove();
  }, []);

  useEffect(() => {
    let cancelled = false;
    let timeout: ReturnType<typeof setTimeout> | null = null;
    let running: Animated.CompositeAnimation | null = null;

    opacities[0]!.setValue(1);
    opacities[1]!.setValue(0);
    opacities[2]!.setValue(0);
    scales[0]!.setValue(1);
    scales[1]!.setValue(1);
    scales[2]!.setValue(1);
    setIndex(0);

    if (reduceMotion || slides.length < 2) return;

    const breathe = (i: number) => {
      scales[i]!.setValue(1);
      return Animated.timing(scales[i]!, {
        toValue: 1.07,
        duration: holdMs + fadeMs,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      });
    };

    let current = 0;
    breathe(0).start();

    const schedule = () => {
      timeout = setTimeout(() => {
        if (cancelled) return;
        const next = (current + 1) % slides.length;
        const fade = Animated.parallel([
          Animated.timing(opacities[current]!, {
            toValue: 0,
            duration: fadeMs,
            easing: Easing.inOut(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(opacities[next]!, {
            toValue: 1,
            duration: fadeMs,
            easing: Easing.inOut(Easing.cubic),
            useNativeDriver: true,
          }),
          breathe(next),
        ]);
        running = fade;
        fade.start(({ finished }) => {
          if (!finished || cancelled) return;
          current = next;
          setIndex(next);
          schedule();
        });
      }, holdMs);
    };

    schedule();

    return () => {
      cancelled = true;
      if (timeout) clearTimeout(timeout);
      running?.stop();
    };
  }, [slides[0], slides[1], slides[2], reduceMotion, holdMs, fadeMs, opacities, scales]);

  return (
    <View style={[styles.root, style]} pointerEvents="none">
      <LinearGradient colors={[...gradients.hero]} style={StyleSheet.absoluteFill} />

      {slides.map((uri, i) => (
        <Animated.View
          key={`${recyclingKey}-${i}`}
          style={[
            styles.fill,
            reduceMotion || slides.length < 2
              ? { opacity: i === 0 ? 1 : 0 }
              : { opacity: opacities[i], transform: [{ scale: scales[i]! }] },
          ]}
        >
          <Image
            source={{ uri }}
            style={styles.fill}
            contentFit="cover"
            cachePolicy="memory-disk"
            recyclingKey={`${recyclingKey}-${i}`}
            priority={i === 0 ? priority : 'low'}
            transition={0}
          />
        </Animated.View>
      ))}

      {hasMedia && slides.length > 1 ? (
        <View style={styles.dots} accessibilityElementsHidden>
          {slides.map((_, i) => (
            <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  root: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  fill: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  dots: {
    position: 'absolute',
    right: spacing.md,
    top: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    zIndex: 2,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  dotActive: {
    width: 14,
    backgroundColor: 'rgba(255,255,255,0.95)',
  },
}));
