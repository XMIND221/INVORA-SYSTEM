import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { hubGroupsForUniverse, type HubGroup, type MotherCardUniverse } from '@/lib/mother-card';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function HubGroupedPortal({
  eventId,
  universe,
  stats,
  groups: groupsOverride,
}: {
  eventId: string;
  universe: MotherCardUniverse;
  stats?: Record<string, string>;
  groups?: HubGroup[];
}) {
  useTheme();
  const router = useRouter();
  const groups = groupsOverride ?? hubGroupsForUniverse(universe);

  return (
    <View style={styles.wrap}>
      {groups.map((group) => (
        <View key={group.id} style={styles.group}>
          <Text style={styles.groupLabel}>{group.label}</Text>
          <View style={styles.row}>
            {group.items.map((item) => (
              <PressableClean
                key={item.id}
                style={styles.card}
                onPress={() => {
                  hapticLight();
                  router.push(`/(tabs)/evenements/${eventId}/${item.route}` as never);
                }}
              >
                <Text style={styles.cardLabel}>{item.label}</Text>
                {stats?.[item.id] ? <Text style={styles.cardValue}>{stats[item.id]}</Text> : null}
              </PressableClean>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md },
  group: { gap: spacing.sm },
  groupLabel: {
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  card: {
    width: '31%',
    flexGrow: 1,
    minWidth: 100,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.sm,
    minHeight: 48,
    justifyContent: 'center',
  },
  cardLabel: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.foreground },
  cardValue: { marginTop: 2, fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.mutedForeground },
}));
