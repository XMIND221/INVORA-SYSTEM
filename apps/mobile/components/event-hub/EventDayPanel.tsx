import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import type { ScannerHubSummary } from '@/types/experience-hub';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { InvoraIcon } from '@/components/ux/InvoraIcon';

type Props = {
  eventId: string;
  scanner?: ScannerHubSummary | null;
  passesUsed?: number;
};

const DAY_ACTIONS = [
  { id: 'scanner', label: 'Scanner', icon: 'scan' as const, routeSuffix: 'scanner' },
  { id: 'entries', label: 'Entrées', icon: 'people' as const, routeSuffix: 'statistiques' },
  { id: 'stats', label: 'Live', icon: 'pulse' as const, routeSuffix: 'statistiques' },
  { id: 'passes', label: 'Mes accès', icon: 'key' as const, routeSuffix: 'mes-acces' },
];

export function EventDayPanel({ eventId, scanner, passesUsed = 0 }: Props) {
  useTheme();
  const router = useRouter();
  const denied = scanner?.denied ?? 0;
  const validated = scanner?.validated ?? 0;

  function open(action: (typeof DAY_ACTIONS)[number]) {
    if (action.route) {
      router.push(action.route as never);
      return;
    }
    if (action.routeSuffix) {
      router.push(`/(tabs)/evenements/${eventId}/${action.routeSuffix}` as never);
    }
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Jour J</Text>
      {(denied > 0 || validated > 0 || passesUsed > 0) ? (
        <View style={styles.alertRow}>
          {validated > 0 ? (
            <Text style={styles.alertOk}>{validated} entrées validées</Text>
          ) : null}
          {denied > 0 ? (
            <Text style={styles.alertWarn}>{denied} accès refusés</Text>
          ) : null}
          {passesUsed > 0 ? (
            <Text style={styles.alertMeta}>{passesUsed} pass utilisés</Text>
          ) : null}
        </View>
      ) : (
        <Text style={styles.hint}>Activez le scanner avant l'ouverture des portes.</Text>
      )}
      <View style={styles.grid}>
        {DAY_ACTIONS.map((action) => (
          <PressableClean key={action.id} style={styles.chip} onPress={() => open(action)}>
            <InvoraIcon name={action.icon} size={18} color={colors.foreground} />
            <Text style={styles.chipLabel}>{action.label}</Text>
          </PressableClean>
        ))}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.sm,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    marginBottom: spacing.sm,
  },
  alertRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.sm },
  alertOk: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.foreground },
  alertWarn: { fontFamily: fonts.sansMedium, fontSize: 11, color: '#EF4444' },
  alertMeta: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    width: '47%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  chipLabel: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.foreground },
}));
