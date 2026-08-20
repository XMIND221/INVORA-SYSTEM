import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  headline: string;
  hint: string;
  stats?: { label: string; value: string }[];
};

/** Résumé lisible en tête de module Hub — 1 phrase + max 2 chiffres */
export function HubModuleSummary({ headline, hint, stats = [] }: Props) {
  useTheme();
  const shown = stats.slice(0, 2);
  return (
    <View style={styles.shell}>
      <Text style={styles.headline}>{headline}</Text>
      <Text style={styles.hint}>{hint}</Text>
      {shown.length > 0 ? (
        <View style={styles.statsRow}>
          {shown.map((s) => (
            <View key={s.label} style={styles.stat}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  shell: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  headline: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.foreground,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.mutedForeground,
  },
  statsRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xs },
  stat: { flex: 1 },
  statValue: { fontFamily: fonts.sansSemiBold, fontSize: 20, color: colors.foreground },
  statLabel: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground, marginTop: 2 },
}));
