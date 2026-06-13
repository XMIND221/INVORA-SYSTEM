import { StyleSheet, Text, View } from 'react-native';
import { HubStatPair, HubStatRow } from '@/components/experience-hub/HubStatPair';
import type { TeamDashboard } from '@/types/event-team';
import { colors, fonts, spacing } from '@/constants/theme';

export function TeamCommandDashboard({ dashboard }: { dashboard: TeamDashboard }) {
  return (
    <View>
      <Text style={styles.title}>Vue commandement</Text>
      <HubStatRow>
        <HubStatPair label="Effectif" value={String(dashboard.totalStaff)} />
        <HubStatPair label="Présents" value={String(dashboard.present)} />
        <HubStatPair label="Absents" value={String(dashboard.absent)} />
        <HubStatPair label="En pause" value={String(dashboard.onBreak)} />
        <HubStatPair label="Scanners actifs" value={String(dashboard.activeScanners)} />
        <HubStatPair label="Retards" value={String(dashboard.late)} />
      </HubStatRow>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginBottom: spacing.sm,
  },
});
