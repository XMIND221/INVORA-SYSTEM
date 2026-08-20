import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { HubStatPair, HubStatRow } from '@/components/experience-hub/HubStatPair';
import { TeamOrgChart } from '@/components/team/TeamOrgChart';
import type { TeamDashboard } from '@/types/event-team';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  dashboard: TeamDashboard;
  accent: string;
  compact?: boolean;
  showOrgChart?: boolean;
};

export function TeamOperatePanel({ eventId, dashboard, accent, compact, showOrgChart }: Props) {
  useTheme();
  const router = useRouter();

  if (compact) {
    return (
      <View style={styles.compactWrap}>
        <HubStatRow>
          <HubStatPair label="Présents" value={String(dashboard.present)} />
          <HubStatPair label="Effectif" value={String(dashboard.totalStaff)} />
          <HubStatPair label="Scanners" value={String(dashboard.activeScanners)} />
          <HubStatPair label="Absents" value={String(dashboard.absent)} />
        </HubStatRow>
        <View style={styles.compactActions}>
          <PressableClean
            style={[styles.compactTile, { borderColor: `${accent}44` }]}
            onPress={() => {
              hapticLight();
              router.push(`/(tabs)/evenements/${eventId}/scanner-share` as never);
            }}
            pressedOpacity={0.92}
          >
            <InvoraIcon name="qr-code" size={18} color={accent} />
            <Text style={styles.compactTileTxt}>Codes scanner</Text>
          </PressableClean>
          <PressableClean
            style={styles.compactTile}
            onPress={() => {
              hapticLight();
              router.push('/(tabs)/scanner' as never);
            }}
            pressedOpacity={0.92}
          >
            <InvoraIcon name="scan" size={18} color={colors.foreground} />
            <Text style={styles.compactTileTxt}>Scanner</Text>
          </PressableClean>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <HubStatRow>
        <HubStatPair label="Effectif" value={String(dashboard.totalStaff)} />
        <HubStatPair label="Présents" value={String(dashboard.present)} />
        <HubStatPair label="Scanners" value={String(dashboard.activeScanners)} />
        <HubStatPair label="Retards" value={String(dashboard.late)} />
      </HubStatRow>
      {showOrgChart && dashboard.orgChart.length > 0 ? (
        <TeamOrgChart sections={dashboard.orgChart} />
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.sm },
  compactWrap: { gap: spacing.sm },
  compactActions: { flexDirection: 'row', gap: spacing.sm },
  compactTile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
  },
  compactTileTxt: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.foreground },
}));
