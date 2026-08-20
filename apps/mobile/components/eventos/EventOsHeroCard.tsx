import { ReactNode } from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts, gradients, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function EventOsHeroGradient({
  children,
  accent,
  style,
}: {
  children: ReactNode;
  accent?: string;
  style?: ViewStyle;
}) {
  useTheme();
  return (
    <View style={[styles.wrap, style]}>
      <LinearGradient colors={[...gradients.hero]} style={StyleSheet.absoluteFill} />
      {accent ? (
        <View style={[styles.glow, { backgroundColor: accent }]} />
      ) : null}
      <View style={styles.content}>{children}</View>
    </View>
  );
}

export function EventOsSurfaceCard({
  children,
  style,
  elevated,
}: {
  children: ReactNode;
  style?: ViewStyle;
  elevated?: boolean;
}) {
  useTheme();
  return (
    <View style={[styles.surface, elevated && styles.elevated, style]}>{children}</View>
  );
}

export function EventOsStatPill({ label, value }: { label: string; value: string }) {
  useTheme();
  return (
    <View style={styles.pill}>
      <Text style={styles.pillValue}>{value}</Text>
      <Text style={styles.pillLabel}>{label}</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    overflow: 'hidden',
    marginTop: spacing.md,
  },
  glow: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 160,
    height: 160,
    borderRadius: 80,
    opacity: 0.3,
  },
  content: { padding: spacing.lg, position: 'relative' },
  surface: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
    padding: spacing.lg,
  },
  elevated: {
    borderColor: colors.borderStrong,
  },
  pill: {
    flex: 1,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  pillValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: '#fff',
  },
  pillLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.65)',
    marginTop: 2,
  },
}));
