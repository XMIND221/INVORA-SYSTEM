import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Row = { label: string; value: string; highlight?: boolean };

export function QuoteSummaryCard({ title, rows, hint }: { title: string; rows: Row[]; hint?: string }) {
  useTheme();
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {rows.map((r) => (
        <View key={r.label} style={styles.row}>
          <Text style={styles.label}>{r.label}</Text>
          <Text style={[styles.value, r.highlight && styles.valueHighlight]}>{r.value}</Text>
        </View>
      ))}
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 10,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs + 2,
    gap: spacing.sm,
  },
  label: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.mutedForeground,
    flex: 1,
  },
  value: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.foreground,
    textAlign: 'right',
  },
  valueHighlight: {
    fontFamily: fonts.serifItalic,
    fontSize: 18,
  },
  hint: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.foreground,
  },
}));
