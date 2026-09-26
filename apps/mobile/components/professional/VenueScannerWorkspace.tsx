import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { JourJView } from '@/components/event-hub/JourJView';
import { OrganizerScannerField } from '@/components/scanner/OrganizerScannerField';
import { ScannerHistoryList } from '@/components/scanner/ScannerHistoryList';
import { PressableClean } from '@/components/PressableClean';
import { useAuth } from '@/contexts/AuthContext';
import { professionalApplicationService } from '@/services/professional-application.service';
import { getMyVenue } from '@/services/professional-venue.service';
import { fetchSecurityScanReport } from '@/services/event-team.service';
import {
  fetchScannerHistory,
  fetchScannerLiveStats,
} from '@/services/scanner.service';
import type { OrganizerEventListItem } from '@/services/events.service';
import type { ScannerHistoryEntry } from '@invora-types/scanner';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/**
 * Scanner établissement — un QR = une carte.
 */
export function VenueScannerWorkspace() {
  useTheme();
  const { user } = useAuth();
  const [venue, setVenue] = useState<OrganizerEventListItem | null | undefined>(undefined);
  const [scanOpen, setScanOpen] = useState(false);
  const [history, setHistory] = useState<ScannerHistoryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const eventId = venue?.id;

  const reportQuery = useQuery({
    queryKey: ['security-scan-report', eventId],
    queryFn: () => fetchSecurityScanReport(eventId!),
    enabled: !!eventId,
    refetchInterval: 10_000,
  });

  const statsQuery = useQuery({
    queryKey: ['scanner-live-stats', eventId],
    queryFn: () => fetchScannerLiveStats(eventId!),
    enabled: !!eventId,
    refetchInterval: 10_000,
  });

  const loadMeta = useCallback(async () => {
    if (!user?.id) return;
    try {
      setError(null);
      const app = await professionalApplicationService.myApplication();
      if (!app?.venueEventId) {
        setVenue(null);
        return;
      }
      const v = await getMyVenue(user.id, app.venueEventId);
      setVenue(v);
      if (v) {
        setHistory(await fetchScannerHistory(v.id, 40));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Impossible de charger le scanner.');
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      void loadMeta();
    }, [loadMeta]),
  );

  async function onRefresh() {
    setRefreshing(true);
    await loadMeta();
    await Promise.all([reportQuery.refetch(), statsQuery.refetch()]);
    setRefreshing(false);
  }

  if (venue === undefined && !error) {
    return <LoadingState message="Chargement du scanner…" />;
  }

  if (error) {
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

  if (!venue) {
    return (
      <EmptyState
        icon="scan"
        title="Aucun établissement"
        description="Créez d'abord votre établissement pour scanner les cartes."
      />
    );
  }

  const report = reportQuery.data;
  const stats = statsQuery.data;
  const entered = stats?.todayValidated ?? report?.validated ?? 0;
  const denied = stats?.todayDenied ?? report?.denied ?? 0;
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
        <Text style={styles.eyebrow}>Scanner</Text>
        <Text style={styles.title} numberOfLines={2}>
          {venue.title}
        </Text>
        <Text style={styles.explain}>
          Un QR ouvre une carte. Les personnes sont déjà sur le type. Vert = entrée, rouge = refus. L’historique suit chaque scan.
        </Text>
      </View>

      {scanOpen ? (
        <View style={styles.scanBlock}>
          <PressableClean onPress={() => setScanOpen(false)} pressedOpacity={0.85}>
            <Text style={styles.backTxt}>← Fermer le scan</Text>
          </PressableClean>
          <OrganizerScannerField
            eventId={venue.id}
            eventTitle={venue.title}
            liveLine={liveLine}
            onValidated={() => void onRefresh()}
          />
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
        </View>
      ) : (
        <JourJView
          eventId={venue.id}
          eventTitle={venue.title}
          entered={entered}
          denied={denied}
          agents={report?.agents ?? 0}
          scannersOn={report?.enabled ?? 0}
          onOpenScanner={() => setScanOpen(true)}
          onRefresh={() => void onRefresh()}
          variant="venue"
        />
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
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  explain: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
    marginTop: 4,
  },
  scanBlock: { gap: spacing.md },
  backTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.accentText,
  },
  histEyebrow: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
}));
