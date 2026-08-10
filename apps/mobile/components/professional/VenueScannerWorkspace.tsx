import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { OrganizerScannerField } from '@/components/scanner/OrganizerScannerField';
import { ScannerDashboard } from '@/components/scanner/ScannerDashboard';
import { ScannerHistoryList } from '@/components/scanner/ScannerHistoryList';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { useAuth } from '@/contexts/AuthContext';
import { professionalApplicationService } from '@/services/professional-application.service';
import { getMyVenue } from '@/services/professional-venue.service';
import {
  fetchScannerHistory,
  fetchScannerLiveStats,
  type ScannerLiveStatsExtended,
} from '@/services/scanner.service';
import type { OrganizerEventListItem } from '@/services/events.service';
import type { ScannerHistoryEntry } from '@invora-types/scanner';
import { spacing } from '@/constants/theme';

/**
 * Scanner établissement — propriétaire uniquement (RLS + has_event_role via RPC).
 * Données réelles : validate_access_scan, get_scanner_live_stats, get_scanner_history.
 */
export function VenueScannerWorkspace() {
  const { user } = useAuth();
  const [venue, setVenue] = useState<OrganizerEventListItem | null | undefined>(undefined);
  const [stats, setStats] = useState<ScannerLiveStatsExtended | null>(null);
  const [history, setHistory] = useState<ScannerHistoryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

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
      if (!v) return;

      const [live, hist] = await Promise.all([
        fetchScannerLiveStats(v.id),
        fetchScannerHistory(v.id, 40),
      ]);
      setStats(live);
      setHistory(hist);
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
        description="Créez d'abord votre établissement pour contrôler les accès."
      />
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} />}
    >
      <SectionHeader
        eyebrow="Contrôle d'accès"
        title="Scanner"
        titleVariant="braise"
        monoEyebrow
        description={`Validez les billets et pass de ${venue.title}.`}
      />

      {stats ? (
        <SurfaceCard elevated style={styles.statsCard}>
          <ScannerDashboard stats={stats} />
        </SurfaceCard>
      ) : null}

      <SectionHeader
        eyebrow="Temps réel"
        title="Scanner un QR"
        titleVariant="braise"
        monoEyebrow
        style={styles.section}
      />
      <OrganizerScannerField
        eventId={venue.id}
        eventTitle={venue.title}
        onValidated={() => void loadMeta()}
      />

      <SectionHeader
        eyebrow="Historique"
        title="Derniers scans"
        titleVariant="braise"
        monoEyebrow
        style={styles.section}
      />
      {history.length === 0 ? (
        <EmptyState
          icon="scan"
          title="Aucun scan pour le moment"
          description="Les validations et refus apparaîtront ici après le premier contrôle."
        />
      ) : (
        <ScannerHistoryList entries={history} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.md,
    paddingBottom: 64,
    gap: spacing.sm,
  },
  statsCard: { marginBottom: spacing.sm },
  section: { marginTop: spacing.md, marginBottom: spacing.sm },
});
