import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import type { EventChecklistItem } from '@/lib/event-readiness';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  items: EventChecklistItem[];
};

export function EventChecklistPanel({ eventId, items }: Props) {
  useTheme();
  const router = useRouter();
  const pending = items.filter((i) => !i.done).length;

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>
        Checklist · {pending === 0 ? 'Complet' : `${pending} restant${pending > 1 ? 's' : ''}`}
      </Text>
      {items.map((item) => (
        <PressableClean
          key={item.id}
          style={styles.row}
          onPress={() => router.push(`/(tabs)/evenements/${eventId}/${item.route}` as never)}
        >
          <InvoraIcon
            name={item.done ? 'checkmark-circle' : 'ellipse'}
            size={18}
            color={item.done ? colors.foreground : colors.mutedForeground}
            variant={item.done ? 'filled' : 'duotone'}
          />
          <Text style={[styles.label, item.done && styles.labelDone]}>{item.label}</Text>
          {!item.done ? (
            <InvoraIcon name="chevron-forward" size={14} color={colors.mutedForeground} />
          ) : null}
        </PressableClean>
      ))}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  label: { flex: 1, fontFamily: fonts.sansMedium, fontSize: 14, color: colors.foreground },
  labelDone: { color: colors.mutedForeground, textDecorationLine: 'line-through' },
}));
