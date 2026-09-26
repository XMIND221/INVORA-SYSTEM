import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { JourJLiveStrip } from '@/components/event-hub/JourJLiveStrip';
import { EmptyState } from '@/components/states/EmptyState';
import { OrganizerScannerField } from '@/components/scanner/OrganizerScannerField';
import { ScannerHistoryList } from '@/components/scanner/ScannerHistoryList';
import { fetchSecurityScanReport } from '@/services/event-team.service';
import {
  fetchScannerHistory,
  fetchScannerLiveStats,
  type ScannerLiveStatsExtended,
} from '@/services/scanner.service';
import type { ScannerHistoryEntry } from '@invora-types/scanner';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  eventTitle: string;
  readOnly?: boolean;
};

/**
 * Scanner organisateur — même bandeau live Jour J, caméra d’abord.
 */
export function OrganizerEventScannerWorkspace({ eventId, eventTitle, readOnly = false }: Props) {
  useTheme();
  const [stats, setStats] = useState<ScannerLiveStatsExtended | null>(null);
  const [history, setHistory] = useState<ScannerHistoryEntry[]>([]);
  const [agents, setAgents] = useState(0);
  const [scannersOn, setScannersOn] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadMeta = useCallback(async () => {
    if (!eventId) return;
    try {
      setError(null);
      const [live, hist, report] = await Promise.all([
        fetchScannerLiveStats(eventId),
        fetchScannerHistory(eventId, 40),
        fetchSecurityScanReport(eventId).catch(() => null),
      ]);
      setStats(live);
      setHistory(hist);
      setAgents(report?.agents ?? 0);
      setScannersOn(report?.enabled ?? 0);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Impossible de charger le scanner.');
    }
  }, [eventId]);

  useFocusEffect(
    useCallback(() => {
      void loadMeta();
    }, [loadMeta]),
  );

  async function onRefresh() {
    setRefreshing(true);
    await loadMeta();
    setRefreshing(false);
  }

  if (error && !stats) {
    return (
      <EmptyState
        icon="alert-circle"
        title="Impossible de charger le scanner"
        description={error}
        actionLabel="Réessayer"
        onAction={() => void loadMeta()}
      />
    );
  }

  const entered = stats?.todayValidated ?? 0;
  const denied = stats?.todayDenied ?? 0;
  const liveLine = stats
    ? `LIVE · ${entered} OK · ${denied} refus · ${stats.validationRate}%`
    : null;

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} />}
    >
      <View style={styles.head}>
        <Text style={styles.eyebrow}>Jour J · Scanner</Text>
        <Text style={styles.title} numberOfLines={1}>
          {eventTitle}
        </Text>
      </View>

      <JourJLiveStrip
        metrics={[
          { value: entered, label: 'Entrées', tone: 'ok' },
          { value: denied, label: 'Refus', tone: denied > 0 ? 'bad' : 'muted' },
          { value: agents, label: 'Agents', tone: 'warm' },
          { value: scannersOn, label: 'On', tone: 'teal' },
        ]}
      />

      {readOnly ? (
        <EmptyState
          icon="lock-closed"
          title="Scanner désactivé"
          description="Événement clôturé — consultation de l’historique uniquement."
        />
      ) : (
        <OrganizerScannerField
          eventId={eventId}
          eventTitle={eventTitle}
          liveLine={liveLine}
          onValidated={() => void loadMeta()}
        />
      )}

      <Text style={styles.histEyebrow}>Historique</Text>
      {history.length === 0 ? (
        <EmptyState
          icon="scan"
          title="En attente du premier scan"
          description="Les validations et refus apparaîtront ici en temps réel."
        />
      ) : (
        <ScannerHistoryList entries={history} />
      )}
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  body: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.md,
    paddingBottom: 64,
    gap: spacing.md,
  },
  head: { gap: 4 },
  eyebrow: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.accentText,
  },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    lineHeight: 26,
    color: colors.textPrimary,
  },
  histEyebrow: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginTop: spacing.xs,
  },
}));
