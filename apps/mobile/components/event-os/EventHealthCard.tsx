import { StyleSheet, Text, View } from 'react-native';
import type { EventHealthScore } from '@/types/event-os';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function EventHealthCard({ health }: { health: EventHealthScore }) {
  useTheme();
  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Santé événement</Text>
        <View style={[styles.badge, { backgroundColor: `${health.color}22`, borderColor: health.color }]}>
          <Text style={[styles.badgeTxt, { color: health.color }]}>{health.label}</Text>
        </View>
      </View>
      <View style={styles.scoreRow}>
        <Text style={[styles.score, { color: health.color }]}>{health.score}</Text>
        <Text style={styles.scoreMax}>/100</Text>
      </View>
      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: `${health.score}%`, backgroundColor: health.color }]} />
      </View>
      {health.recommendations.map((rec) => (
        <Text key={rec} style={styles.rec}>· {rec}</Text>
      ))}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { fontSize: 10, letterSpacing: 1.6, textTransform: 'uppercase', color: colors.mutedForeground, fontFamily: fonts.sansMedium },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  badgeTxt: { fontSize: 10, fontFamily: fonts.sansSemiBold, letterSpacing: 0.5 },
  scoreRow: { flexDirection: 'row', alignItems: 'flex-end', marginTop: spacing.sm },
  score: { fontFamily: fonts.serif, fontSize: 48, lineHeight: 52 },
  scoreMax: { fontFamily: fonts.sans, fontSize: 16, color: colors.mutedForeground, marginBottom: 8, marginLeft: 4 },
  barTrack: { height: 4, backgroundColor: colors.border, borderRadius: 2, marginTop: spacing.sm, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 2 },
  rec: { marginTop: spacing.sm, fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground, lineHeight: 18 },
}));
