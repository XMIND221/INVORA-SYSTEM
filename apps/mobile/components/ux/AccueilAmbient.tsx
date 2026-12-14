import { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, View, type DimensionValue } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';

/**
 * Fond INVORA — le symbole officiel répété en filigrane, discret, jamais sous le texte en force.
 * Organisateur (clair) : symbole encre teinté améthyste. Visiteur (sombre) : symbole teinté lavande.
 * Remplace les anciennes bulles lumineuses (décision du fondateur, déc. 2026).
 */
type Mark = { top: DimensionValue; left: DimensionValue; size: number; rotate: string; weight: number };

const MARKS: Mark[] = [
  { top: -46, left: '58%', size: 230, rotate: '-12deg', weight: 1 },
  { top: '17%', left: -52, size: 150, rotate: '8deg', weight: 0.8 },
  { top: '31%', left: '70%', size: 96, rotate: '18deg', weight: 0.65 },
  { top: '48%', left: '14%', size: 74, rotate: '-20deg', weight: 0.55 },
  { top: '58%', left: '62%', size: 190, rotate: '-6deg', weight: 0.85 },
  { top: '79%', left: -30, size: 120, rotate: '14deg', weight: 0.7 },
  { top: '88%', left: '74%', size: 70, rotate: '-16deg', weight: 0.5 },
];

export function AccueilAmbient({ pulse = true }: { pulse?: boolean }) {
  const { isDark } = useTheme();
  const breathe = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!pulse) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, { toValue: 1, duration: 9000, useNativeDriver: true }),
        Animated.timing(breathe, { toValue: 0, duration: 9000, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [breathe, pulse]);

  /** Filigrane : assez visible pour être reconnu, assez léger pour ne jamais gêner la lecture. */
  const base = isDark ? 0.12 : 0.15;
  const tint = isDark ? '#B9A6F7' : '#54436F';
  const source = isDark ? INVORA_BRAND.symboleBlanc : INVORA_BRAND.symboleNoir;

  return (
    <View style={styles.ambient} pointerEvents="none">
      {!isDark ? (
        <LinearGradient
          colors={[colors.bgBase, colors.bgBase, colors.bgSecondary]}
          locations={[0, 0.55, 1]}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          pulse ? { opacity: breathe.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) } : null,
        ]}
      >
        {MARKS.map((m, i) => (
          <Image
            key={i}
            source={source}
            resizeMode="contain"
            accessible={false}
            style={{
              position: 'absolute',
              top: m.top,
              left: m.left,
              width: m.size,
              height: m.size,
              opacity: base * m.weight,
              tintColor: tint,
              transform: [{ rotate: m.rotate }],
            }}
          />
        ))}
      </Animated.View>
      {isDark ? (
        <LinearGradient
          colors={['transparent', colors.scrim, colors.bgBase]}
          locations={[0, 0.6, 1]}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  ambient: {
    ...StyleSheet.absoluteFill,
    zIndex: 0,
    // Les symboles débordent : on les coupe ici pour que la page ne glisse pas de côté.
    overflow: 'hidden',
  },
}));
