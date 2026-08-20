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
  idleLabel?: string;
  footerLabel?: string;
};

export function TicketStockProgress({
  label,
  current,
  total,
  accent = colors.foreground,
  idleLabel = 'Non défini',
  footerLabel = 'vendus',
}: Props) {
  useTheme();
  const safeTotal = Math.max(total, 1);
  const pct = Math.min(100, Math.round((current / safeTotal) * 100));
  const hasActivity = current > 0;
  const displayValue = total > 0 ? `${current} / ${total}` : idleLabel;

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={styles.label} numberOfLines={1}>
          {label}
        </Text>
        <Text style={styles.value}>{displayValue}</Text>
      </View>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${hasActivity ? pct : 6}%`, backgroundColor: accent },
          ]}
        />
      </View>
      {hasActivity ? (
        <Text style={styles.pct}>
          {pct}% · {footerLabel}
        </Text>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.xs },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  label: {
    flex: 1,
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
  },
  value: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.foreground },
  track: {
    height: 5,
    backgroundColor: colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 3 },
  pct: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
  },
}));
