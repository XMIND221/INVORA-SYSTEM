import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { EventReadiness } from '@/lib/event-readiness';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  readiness: EventReadiness;
  accent?: string;
};

export function EventReadinessBar({ readiness, accent = '#D4AF37' }: Props) {
  useTheme();
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={styles.title}>Event Readiness</Text>
        <Text style={styles.score}>{readiness.score}%</Text>
      </View>
      <View style={styles.track}>
        <LinearGradient
          colors={[accent, `${accent}88`]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.fill, { width: `${Math.min(100, readiness.score)}%` }]}
        />
      </View>
      <Text style={styles.label}>{readiness.label}</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
  },
  score: { fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.foreground },
  track: {
    height: 6,
    backgroundColor: colors.border,
    borderRadius: 3,
    overflow: 'hidden',
    marginTop: spacing.sm,
  },
  fill: { height: '100%', borderRadius: 3 },
  label: {
    marginTop: spacing.xs,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
}));
