import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/**
 * Atmosphere Accueil — lueur braise + or, plus présente en mode clair.
 */
export function AccueilAmbient({ pulse = true }: { pulse?: boolean }) {
  const { isDark } = useTheme();
  const glowPulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!pulse) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, { toValue: 1, duration: 6000, useNativeDriver: true }),
        Animated.timing(glowPulse, { toValue: 0, duration: 6000, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [glowPulse, pulse]);

  const braiseRange = isDark ? [0.1, 0.2] : [0.12, 0.2];
  const goldRange = isDark ? [0.04, 0.08] : [0.08, 0.14];
  const laguneRange = isDark ? [0.03, 0.06] : [0.06, 0.11];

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
          styles.glowBraise,
          pulse
            ? {
                opacity: glowPulse.interpolate({ inputRange: [0, 1], outputRange: braiseRange }),
                transform: [
                  { scale: glowPulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] }) },
                ],
              }
            : { opacity: isDark ? 0.14 : 0.06 },
        ]}
      />
      <Animated.View
        style={[
          styles.glowGold,
          pulse
            ? {
                opacity: glowPulse.interpolate({ inputRange: [0, 1], outputRange: goldRange }),
              }
            : { opacity: isDark ? 0.06 : 0.05 },
        ]}
      />
      <Animated.View
        style={[
          styles.glowLagune,
          pulse
            ? {
                opacity: glowPulse.interpolate({ inputRange: [0, 1], outputRange: laguneRange }),
              }
            : { opacity: isDark ? 0.05 : 0.04 },
        ]}
      />
      {isDark ? (
        <LinearGradient
          colors={['transparent', colors.scrim, colors.bgBase]}
          locations={[0, 0.55, 1]}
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
    // Les lueurs débordent : on les coupe ici pour que la page ne glisse pas de côté.
    overflow: 'hidden',
  },
  glowBraise: {
    position: 'absolute',
    top: -80,
    right: -90,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: colors.accent,
  },
  glowGold: {
    position: 'absolute',
    top: 120,
    left: -100,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: colors.goldSoft,
  },
  glowLagune: {
    position: 'absolute',
    bottom: 80,
    right: -40,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: colors.accentSecondary,
  },
}));
