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

  const braiseRange = isDark ? [0.1, 0.2] : [0.22, 0.38];
  const goldRange = isDark ? [0.04, 0.08] : [0.16, 0.26];
  const laguneRange = isDark ? [0.03, 0.06] : [0.1, 0.18];

  return (
    <View style={styles.ambient} pointerEvents="none">
      {!isDark ? (
        <LinearGradient
          colors={['#FDEDE3', colors.bgBase, '#F3E4D4']}
          locations={[0, 0.45, 1]}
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
            : { opacity: isDark ? 0.14 : 0.3 },
        ]}
      />
      <Animated.View
        style={[
          styles.glowGold,
          pulse
            ? {
                opacity: glowPulse.interpolate({ inputRange: [0, 1], outputRange: goldRange }),
              }
            : { opacity: isDark ? 0.06 : 0.18 },
        ]}
      />
      <Animated.View
        style={[
          styles.glowLagune,
          pulse
            ? {
                opacity: glowPulse.interpolate({ inputRange: [0, 1], outputRange: laguneRange }),
              }
            : { opacity: isDark ? 0.05 : 0.12 },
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
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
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
