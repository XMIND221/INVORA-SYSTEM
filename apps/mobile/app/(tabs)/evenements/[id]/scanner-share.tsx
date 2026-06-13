import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { StyleSheet, Text, View } from 'react-native';
import { ScannerDevicesPanel } from '@/components/scanner/ScannerDevicesPanel';
import { ScannerSharePanel } from '@/components/scanner/ScannerSharePanel';
import { HubScreenLayout } from '@/components/experience-hub/HubScreenLayout';
import { HubStatPair, HubStatRow } from '@/components/experience-hub/HubStatPair';
import { CtaButton } from '@/components/ux/CtaButton';
import { getOrganizerEventById } from '@/services/events.service';
import { fetchScannerStaffDashboard } from '@/services/event-scanner-share.service';
import { useAuth } from '@/contexts/AuthContext';
import { colors, fonts, spacing } from '@/constants/theme';

export default function EventScannerShareScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const eventId = String(id ?? '');

  const eventQuery = useQuery({
    queryKey: ['organizer-event', user?.id, eventId],
    queryFn: () => getOrganizerEventById(user!.id, eventId),
    enabled: !!user?.id && !!eventId,
  });

  const dashboardQuery = useQuery({
    queryKey: ['scanner-staff-dashboard', eventId],
    queryFn: () => fetchScannerStaffDashboard(eventId),
    enabled: !!eventId,
    refetchInterval: 15_000,
  });

  const event = eventQuery.data;
  const universe = event?.universe === 'vendre' ? 'vendre' : 'inviter';
  const dash = dashboardQuery.data;
  const live = (dash?.live ?? {}) as Record<string, unknown>;

  return (
    <HubScreenLayout
      eventId={eventId}
      activeId="scanner"
      universe={universe}
      title="Scanner"
      subtitle="Scanner"
      eventTitle={event?.title ?? '…'}
      coverUrl={event?.coverUrl}
      isLoading={eventQuery.isLoading || dashboardQuery.isLoading}
      isError={eventQuery.isError || dashboardQuery.isError}
      error={eventQuery.error ?? dashboardQuery.error}
      onRetry={() => {
        void eventQuery.refetch();
        void dashboardQuery.refetch();
      }}
    >
      {dash ? (
        <HubStatRow>
          <HubStatPair label="Scanners actifs" value={String(dash.activeScanners)} />
          <HubStatPair label="Codes actifs" value={String(dash.activeShareCodes)} />
          <HubStatPair label="Entrées" value={String(live.entered ?? 0)} />
          <HubStatPair label="Refusés" value={String(live.denied ?? 0)} />
        </HubStatRow>
      ) : null}

      <View style={styles.block}>
        <ScannerSharePanel eventId={eventId} onRefresh={() => void dashboardQuery.refetch()} />
      </View>

      <Text style={styles.section}>Appareils connectés</Text>
      <ScannerDevicesPanel eventId={eventId} />

      <CtaButton
        label="Ouvrir le scanner"
        variant="secondary"
        onPress={() => router.push('/(tabs)/scanner' as never)}
        style={{ marginTop: spacing.lg }}
      />
    </HubScreenLayout>
  );
}

const styles = StyleSheet.create({
  block: { marginTop: spacing.md },
  section: {
    marginTop: spacing.lg,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
  },
});
