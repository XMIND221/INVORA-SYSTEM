import { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { MotherCardUniverse } from '@/lib/mother-card';
import { UNIVERSE_ACCENT } from '@/lib/universe-journey-copy';
import { gradients, radius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  children: ReactNode;
  universe?: MotherCardUniverse;
  accent?: string;
  size?: number;
  style?: ViewStyle;
};

/** Conteneur icône gradient universe — signature INVORA. */
export function IconWell({
  children,
  universe = 'inviter',
  accent,
  size = 44,
  style,
}: Props) {
  useTheme();
  const tone = accent ?? UNIVERSE_ACCENT[universe];
  const gradientColors =
    universe === 'vendre'
      ? ([...gradients.vendre, `${tone}88`] as [string, string, ...string[]])
      : ([...gradients.inviter, `${tone}66`] as [string, string, ...string[]]);

  return (
    <View style={[styles.wrap, { width: size, height: size, borderRadius: size * 0.28 }, style]}>
      <LinearGradient colors={gradientColors} style={StyleSheet.absoluteFill} />
      <View style={[styles.ring, { borderColor: `${tone}55` }]} />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 1,
    borderRadius: radius.md,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
