import { StyleSheet, Text, View } from 'react-native';
import type { TeamOrgSection } from '@/types/event-team';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function TeamOrgChart({ sections }: { sections: TeamOrgSection[] }) {
  useTheme();
  if (!sections.length) return null;

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Organigramme</Text>
      <View style={styles.grid}>
        {sections.map((section) => (
          <View key={section.teamCode} style={styles.card}>
            <Text style={styles.label} numberOfLines={2}>{section.label}</Text>
            <Text style={styles.count}>{section.presentCount}/{section.memberCount}</Text>
            <Text style={styles.hint}>présents</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { marginTop: spacing.sm },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginBottom: spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  card: {
    width: '47%',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.text,
    minHeight: 36,
  },
  count: {
    marginTop: spacing.xs,
    fontFamily: fonts.sansSemiBold,
    fontSize: 20,
    color: colors.primary,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.textMuted,
  },
}));
