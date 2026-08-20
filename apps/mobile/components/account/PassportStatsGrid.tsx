import { StyleSheet, Text, View } from 'react-native';
import { HubStatPair, HubStatRow } from '@/components/experience-hub/HubStatPair';
import type { PassportTotals } from '@/types/ecosystem-identity';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function PassportStatsGrid({ totals, title = 'Mon passeport' }: { totals: PassportTotals; title?: string }) {
  useTheme();
  const stats = [
    { label: 'Participations', value: totals.eventsParticipated },
    { label: 'Créations', value: totals.eventsCreated },
    { label: 'Staff', value: totals.eventsStaff },
    { label: 'Partenaire', value: totals.eventsPartner },
  ].filter((s) => s.value > 0);

  if (stats.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{title}</Text>
      <HubStatRow>
        {stats.map((s) => (
          <HubStatPair key={s.label} label={s.label} value={String(s.value)} />
        ))}
      </HubStatRow>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { marginBottom: spacing.md },
  title: {
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.sm,
  },
}));
