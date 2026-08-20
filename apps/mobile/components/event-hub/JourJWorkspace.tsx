import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { JourJView } from '@/components/event-hub/JourJView';
import type { MockEvent } from '@/lib/invora-mock';
import { listScannerDevices } from '@/services/event-scanner-share.service';
import type { OrganizerEventListItem } from '@/services/events.service';
import type { ScannerHubSummary } from '@/types/experience-hub';
import { spacing } from '@/constants/theme';

type Props = {
  event: MockEvent;
  eventRecord?: OrganizerEventListItem | null;
  scanner?: ScannerHubSummary | null;
  onRefresh: () => void;
};

export function JourJWorkspace({ event, scanner, onRefresh }: Props) {
  const router = useRouter();

  const devicesQuery = useQuery({
    queryKey: ['scanner-devices', event.id],
    queryFn: () => listScannerDevices(event.id),
    enabled: !!event.id,
    refetchInterval: 8_000,
  });

  const activeTeam = useMemo(
    () => (devicesQuery.data ?? []).filter((d) => d.isActive && d.approvalStatus === 'approved').length,
    [devicesQuery.data],
  );

  const pendingTeam = useMemo(
    () => (devicesQuery.data ?? []).filter((d) => d.approvalStatus === 'pending').length,
    [devicesQuery.data],
  );

  function openScanner() {
    router.push(`/(tabs)/evenements/${event.id}/scanner` as never);
  }

  function handleRefresh() {
    void devicesQuery.refetch();
    onRefresh();
  }

  return (
    <View style={styles.wrap}>
      <JourJView
        eventId={event.id}
        universe={event.universe}
        entered={scanner?.validated ?? scanner?.scansToday ?? 0}
        denied={scanner?.denied ?? 0}
        activeTeam={activeTeam}
        pendingTeam={pendingTeam}
        onOpenScanner={openScanner}
        onRefresh={handleRefresh}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingBottom: spacing.xl },
});
