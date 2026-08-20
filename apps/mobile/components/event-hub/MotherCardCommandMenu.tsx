import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type CommandDoor = {
  id: string;
  label: string;
  hint: string;
  icon: InvoraIconName;
  route: string;
  stat?: string;
};

type Props = {
  eventId: string;
  doors: CommandDoor[];
  accent?: string;
};

export function MotherCardCommandMenu({ eventId, doors, accent = colors.accent }: Props) {
  useTheme();
  const router = useRouter();

  function open(route: string) {
    if (route === 'scanner') {
      router.push(`/(tabs)/evenements/${eventId}/scanner` as never);
      return;
    }
    router.push(`/(tabs)/evenements/${eventId}/${route}` as never);
  }

  return (
    <View style={styles.wrap}>
      {doors.map((door, index) => (
        <PressableClean
          key={door.id}
          style={[styles.row, index === 0 && styles.rowFirst]}
          onPress={() => open(door.route)}
          pressedOpacity={0.92}
        >
          <View style={[styles.icon, { borderColor: `${accent}44` }]}>
            <InvoraIcon name={door.icon} size={18} color={accent} />
          </View>
          <View style={styles.body}>
            <View style={styles.titleRow}>
              <Text style={styles.label}>{door.label}</Text>
              {door.stat ? <Text style={styles.stat}>{door.stat}</Text> : null}
            </View>
            <Text style={styles.hint} numberOfLines={2}>
              {door.hint}
            </Text>
          </View>
          <InvoraIcon name="chevron-forward" size={16} color={colors.mutedForeground} />
        </PressableClean>
      ))}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  rowFirst: { borderTopWidth: 0 },
  icon: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    borderWidth: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, minWidth: 0, gap: 1 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  label: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  stat: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.mutedForeground },
  hint: { fontFamily: fonts.sans, fontSize: 11, lineHeight: 15, color: colors.mutedForeground },
}));
