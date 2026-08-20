import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';

export function EventOsFilterChips<T extends string>({
  items,
  value,
  onChange,
}: {
  items: { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.row}
    >
      {items.map((item) => {
        const active = item.key === value;
        return (
          <PressableClean
            key={item.key}
            style={[styles.chip, active && styles.chipActive]}
            onPress={() => onChange(item.key)}
          >
            <Text style={[styles.label, active && styles.labelActive]}>{item.label}</Text>
          </PressableClean>
        );
      })}
    </ScrollView>
  );
}

export function EventOsSortRow<T extends string>({
  items,
  value,
  onChange,
  countLabel,
}: {
  items: { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
  countLabel?: string;
}) {
  return (
    <View style={styles.sortRow}>
      {countLabel ? <Text style={styles.count}>{countLabel}</Text> : <View />}
      <View style={styles.sorts}>
        <Text style={styles.sortPrefix}>Tri:</Text>
        {items.map((item) => {
          const active = item.key === value;
          return (
            <PressableClean key={item.key} onPress={() => onChange(item.key)}>
              <Text style={[styles.sortLabel, active && styles.sortActive]}>{item.label}</Text>
            </PressableClean>
          );
        })}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  scroll: { marginTop: spacing.md, flexGrow: 0 },
  row: { gap: spacing.sm, paddingRight: spacing.lg },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
  },
  chipActive: {
    backgroundColor: colors.foreground,
    borderColor: colors.foreground,
  },
  label: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.mutedForeground },
  labelActive: { color: colors.primaryForeground },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  count: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
  },
  sorts: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  sortPrefix: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
  sortLabel: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  sortActive: {
    fontFamily: fonts.sansMedium,
    color: colors.foreground,
    backgroundColor: colors.surface3,
  },
}));
