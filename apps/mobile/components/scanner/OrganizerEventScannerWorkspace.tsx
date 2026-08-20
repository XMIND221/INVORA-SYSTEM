import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { OrganizerScannerField } from '@/components/scanner/OrganizerScannerField';
import { ScannerHistoryList } from '@/components/scanner/ScannerHistoryList';
import { SectionHeader } from '@/components/ux/SectionHeader';
import {
  fetchScannerHistory,
  fetchScannerLiveStats,
  type ScannerLiveStatsExtended,
} from '@/services/scanner.service';
import type { ScannerHistoryEntry } from '@invora-types/scanner';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  eventTitle: string;
};

/**
 * Scanner organisateur — caméra d’abord, historique ensuite.
 */
export function OrganizerEventScannerWorkspace({ eventId, eventTitle }: Props) {
  useTheme();
  const [stats, setStats] = useState<ScannerLiveStatsExtended | null>(null);
  const [history, setHistory] = useState<ScannerHistoryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadMeta = useCallback(async () => {
    if (!eventId) return;
    try {
      setError(null);
      const [live, hist] = await Promise.all([
        fetchScannerLiveStats(eventId),
        fetchScannerHistory(eventId, 40),
      ]);
      setStats(live);
      setHistory(hist);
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

  const liveLine = stats
    ? `LIVE · ${stats.todayValidated} OK · ${stats.todayDenied} refus · ${stats.validationRate}%`
    : null;

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} />}
    >
      <View style={styles.head}>
        <Text style={styles.eyebrow}>CONTRÔLE D’ACCÈS</Text>
        <Text style={styles.title} numberOfLines={1}>
          {eventTitle}
        </Text>
      </View>

      {stats ? (
        <View style={styles.statsRow}>
          <Stat label="OK" value={String(stats.todayValidated)} accent />
          <Stat label="REFUS" value={String(stats.todayDenied)} danger={stats.todayDenied > 0} />
          <Stat label="TAUX" value={`${stats.validationRate}%`} />
        </View>
      ) : null}

      <OrganizerScannerField
        eventId={eventId}
        eventTitle={eventTitle}
        liveLine={liveLine}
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
          title="En attente du premier scan"
          description="Les validations et refus apparaîtront ici en temps réel."
        />
      ) : (
        <ScannerHistoryList entries={history} />
      )}
    </ScrollView>
  );
}

function Stat({
  label,
  value,
  accent,
  danger,
}: {
  label: string;
  value: string;
  accent?: boolean;
  danger?: boolean;
}) {
  return (
    <View style={styles.statCell}>
      <Text
        style={[
          styles.statValue,
          accent && styles.statAccent,
          danger && styles.statDanger,
        ]}
      >
        {value}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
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
    letterSpacing: 2,
    color: 'rgba(123,232,174,0.8)',
  },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    lineHeight: 26,
    color: colors.textPrimary,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: 2,
  },
  statValue: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 18,
    color: colors.foreground,
  },
  statAccent: { color: '#7BE8AE' },
  statDanger: { color: '#FF9384' },
  statLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.1,
    color: colors.textMuted,
  },
  section: { marginTop: spacing.sm, marginBottom: spacing.xs },
}));
