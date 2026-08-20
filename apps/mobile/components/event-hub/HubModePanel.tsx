/**
 * @deprecated Hub live = MotherCardHubWorkspace. Ne pas réintégrer sans revue produit.
 */
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import type { EventHubPhase } from '@/lib/event-hub-os';
import { hubGroupsForUniverse, type MotherCardUniverse } from '@/lib/mother-card';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const MODE_TITLES: Record<EventHubPhase, string> = {
  draft: 'Configuration',
  preparation: 'Mode préparation',
  event_day: 'Mode Jour J',
  post_event: 'Après événement',
};

type Props = {
  eventId: string;
  phase: EventHubPhase;
  universe: MotherCardUniverse;
  modeRoutes: string[];
  scannerDenied?: number;
  scannerValidated?: number;
};

export function HubModePanel({
  eventId,
  phase,
  universe,
  modeRoutes,
  scannerDenied = 0,
  scannerValidated = 0,
}: Props) {
  useTheme();
  const router = useRouter();
  const groups = hubGroupsForUniverse(universe);
  const items = groups.flatMap((g) => g.items).filter((i) => modeRoutes.includes(i.route));

  if (items.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{MODE_TITLES[phase]}</Text>
      {phase === 'event_day' && (scannerDenied > 0 || scannerValidated > 0) ? (
        <View style={styles.alertRow}>
          {scannerValidated > 0 ? (
            <Text style={styles.alertOk}>{scannerValidated} entrées</Text>
          ) : null}
          {scannerDenied > 0 ? (
            <Text style={styles.alertWarn}>{scannerDenied} refusés</Text>
          ) : null}
        </View>
      ) : null}
      <View style={styles.grid}>
        {items.map((item) => (
          <PressableClean
            key={item.id}
            style={styles.chip}
            onPress={() => router.push(`/(tabs)/evenements/${eventId}/${item.route}` as never)}
          >
            <InvoraIcon name="arrow-forward-circle" size={16} color={colors.foreground} />
            <Text style={styles.chipLabel}>{item.label}</Text>
          </PressableClean>
        ))}
        {phase === 'event_day' ? (
          <PressableClean
            style={styles.chip}
            onPress={() => router.push(`/(tabs)/evenements/${eventId}/scanner` as never)}
          >
            <InvoraIcon name="scan" size={16} color={colors.foreground} />
            <Text style={styles.chipLabel}>Scanner live</Text>
          </PressableClean>
        ) : null}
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
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.sm,
  },
  alertRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  alertOk: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.foreground },
  alertWarn: { fontFamily: fonts.sansMedium, fontSize: 11, color: '#EF4444' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  chipLabel: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.foreground },
}));
