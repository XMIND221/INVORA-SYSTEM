import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  label: string;
  current: number;
  total: number;
  accent?: string;
};

export function DistributionProgress({ label, current, total, accent = colors.foreground }: Props) {
  useTheme();
  const safeTotal = Math.max(total, 1);
  const pct = Math.min(100, Math.round((current / safeTotal) * 100));
  const hasActivity = current > 0;

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>
          {hasActivity ? `${current} / ${total}` : 'Prêt à distribuer'}
        </Text>
      </View>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${hasActivity ? pct : 8}%`, backgroundColor: accent },
          ]}
        />
      </View>
      {hasActivity ? <Text style={styles.pct}>{pct}% · distribution</Text> : null}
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
    marginBottom: spacing.sm,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  label: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
  },
  value: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.foreground },
  track: {
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 2 },
  pct: {
    marginTop: spacing.xs,
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
  },
}));
