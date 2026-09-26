import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { JourJView } from '@/components/event-hub/JourJView';
import { isEventReadOnly } from '@/lib/archive-system';
import type { MockEvent } from '@/lib/invora-mock';
import { fetchSecurityScanReport } from '@/services/event-team.service';
import type { OrganizerEventListItem } from '@/services/events.service';
import type { ScannerHubSummary } from '@/types/experience-hub';
import { spacing } from '@/constants/theme';

type Props = {
  event: MockEvent;
  eventRecord?: OrganizerEventListItem | null;
  scanner?: ScannerHubSummary | null;
  onRefresh: () => void;
};

export function JourJWorkspace({ event, eventRecord, scanner, onRefresh }: Props) {
  const router = useRouter();

  const reportQuery = useQuery({
    queryKey: ['security-scan-report', event.id],
    queryFn: () => fetchSecurityScanReport(event.id),
    enabled: !!event.id,
    refetchInterval: 10_000,
  });

  const report = reportQuery.data;
  const entered = scanner?.validated ?? scanner?.scansToday ?? report?.validated ?? 0;
  const denied = scanner?.denied ?? report?.denied ?? 0;

  function openScanner() {
    router.push(`/(tabs)/evenements/${event.id}/scanner` as never);
  }

  function handleRefresh() {
    void reportQuery.refetch();
    onRefresh();
  }

  return (
    <View style={styles.wrap}>
      <JourJView
        eventId={event.id}
        eventTitle={event.title}
        entered={entered}
        denied={denied}
        agents={report?.agents ?? 0}
        scannersOn={report?.enabled ?? 0}
        onOpenScanner={openScanner}
        onRefresh={handleRefresh}
        readOnly={eventRecord ? isEventReadOnly(eventRecord) : false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingBottom: spacing.xl },
});
