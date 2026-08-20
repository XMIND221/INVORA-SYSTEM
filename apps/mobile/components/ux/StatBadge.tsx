import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors, fonts, radius, spacing, typography,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  value: string | number;
  label: string;
  accent?: string;
  compact?: boolean;
  style?: ViewStyle;
};

/** Badge chiffre + label — KPI portes hub, statuts. */
export function StatBadge({ value, label, accent, compact, style }: Props) {
  useTheme();
  return (
    <View
      style={[
        styles.wrap,
        compact && styles.compact,
        accent ? { borderColor: `${accent}44`, backgroundColor: `${accent}14` } : null,
        style,
      ]}
    >
      <Text style={[styles.value, accent ? { color: accent } : null]}>{value}</Text>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.md,
    backgroundColor: colors.surface2,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 2,
  },
  compact: {
    paddingHorizontal: spacing.xs + 4,
    paddingVertical: 4,
  },
  value: {
    ...typography.displayNumber,
    fontFamily: fonts.displaySemiBold,
    fontSize: 18,
    lineHeight: 22,
  },
  label: {
    ...typography.label,
    fontSize: 10,
  },
}));
