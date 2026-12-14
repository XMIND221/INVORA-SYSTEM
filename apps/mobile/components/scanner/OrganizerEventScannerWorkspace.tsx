import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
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
 * Scanner organisateur — l’appareil INVORA d’abord (compteurs live intégrés), puis l’historique.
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

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} />}
    >
      <View style={styles.head}>
        <Text style={styles.eyebrow}>Agents scanner · Jour J</Text>
        <Text style={styles.title} numberOfLines={1}>
          {eventTitle}
        </Text>
      </View>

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
          metrics={[
            { value: entered, label: 'Entrées', tone: 'ok' },
            { value: denied, label: 'Refus', tone: denied > 0 ? 'bad' : 'muted' },
            { value: agents, label: 'Agents', tone: 'gold' },
            { value: scannersOn, label: 'Actifs', tone: scannersOn > 0 ? 'ok' : 'muted' },
          ]}
          onValidated={() => void loadMeta()}
        />
      )}

      <View style={styles.histCard}>
        <View style={styles.histHead}>
          <Text style={styles.histTitle}>Derniers scans</Text>
          {stats ? <Text style={styles.histRate}>{stats.validationRate}% validés</Text> : null}
        </View>
        {history.length === 0 ? (
          <EmptyState
            icon="scan"
            title="En attente du premier scan"
            description="Les validations et refus apparaîtront ici en temps réel."
          />
        ) : (
          <ScannerHistoryList entries={history} />
        )}
      </View>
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
  head: { gap: 2, paddingHorizontal: 2 },
  eyebrow: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.accentText,
  },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 24,
    lineHeight: 28,
    color: colors.textPrimary,
  },
  histCard: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.22)',
  },
  histHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  histTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  histRate: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 0.6,
    color: colors.mutedForeground,
  },
}));
