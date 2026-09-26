import { useState } from 'react';
import { Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { InviterRecoveryList } from '@/components/distribution/InviterRecoveryList';
import { CtaButton } from '@/components/ux/CtaButton';
import { Kpi } from '@/components/ux/Kpi';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { eventKpiToCsv, guestsToCsv, pdfExportUnavailableMessage, shareCsvFile } from '@/lib/report-export';
import { feedback } from '@/lib/feedback';
import { listEventGuests } from '@/services/inviter-guest.service';
import type {
  InviterCardRecoveryRow,
  InviterDistributionStats,
} from '@/services/inviter-distribution-stats.service';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  stats: InviterDistributionStats | null | undefined;
  recoveries: InviterCardRecoveryRow[];
  loading?: boolean;
  eventId?: string;
  eventTitle?: string;
  onResetDone?: () => void;
};

/** Suivi INVITER — envoyés, récupérées, présents, puis la liste. */
export function InviterSuiviWorkspace({
  stats,
  recoveries,
  loading,
  eventId,
  eventTitle,
  onResetDone,
}: Props) {
  useTheme();
  const [exporting, setExporting] = useState(false);

  const guestsQuery = useQuery({
    queryKey: ['event-guests', eventId],
    queryFn: () => listEventGuests(eventId!),
    enabled: !!eventId,
    staleTime: 30_000,
  });

  async function exportBilan() {
    if (!stats) return;
    setExporting(true);
    try {
      const kpi = eventKpiToCsv({
        title: eventTitle ?? 'Événement',
        universe: 'inviter',
        distributed: stats.invitationsSent,
        scans: stats.presentEventDay,
        ticketsSold: 0,
        revenueFcfa: 0,
      });
      const guests = guestsToCsv(
        (guestsQuery.data ?? []).map((g) => ({
          name: g.guestName,
          phone: g.phone,
          accessLabel: g.accessLabel,
          status: g.statusLabel || g.status,
        })),
      );
      const csv = `${kpi}\n\n${guests}`;
      await shareCsvFile('bilan-inviter.csv', csv);
    } catch (e) {
      feedback.error(e instanceof Error ? e.message : pdfExportUnavailableMessage());
    } finally {
      setExporting(false);
    }
  }

  if (loading && !stats) {
    return <Text style={styles.muted}>Chargement…</Text>;
  }

  if (!stats) {
    return (
      <Text style={styles.muted}>
        Les chiffres apparaîtront dès les premiers envois et réclamations.
      </Text>
    );
  }

  return (
    <View style={styles.wrap}>
      <SectionEyebrow mono>Bilan</SectionEyebrow>
      <View style={styles.kpiRow}>
        <Kpi label="Envoyés" value={String(stats.invitationsSent)} featured />
        <Kpi label="Récupérées" value={String(stats.cardsRecovered)} />
        <Kpi label="Présents" value={String(stats.presentEventDay)} />
      </View>
      <CtaButton
        label={exporting ? 'Export…' : 'Exporter le bilan · CSV'}
        variant="secondary"
        onPress={() => void exportBilan()}
        disabled={exporting}
      />
      <InviterRecoveryList rows={recoveries} onResetDone={onResetDone} />
      {stats.creditsRemaining > 0 || stats.creditsConsumed > 0 ? (
        <Text style={styles.credits}>
          {stats.creditsRemaining} crédit{stats.creditsRemaining > 1 ? 's' : ''} restant
          {stats.creditsRemaining > 1 ? 's' : ''}
          {stats.creditsConsumed > 0 ? ` · ${stats.creditsConsumed} utilisé${stats.creditsConsumed > 1 ? 's' : ''}` : ''}
        </Text>
      ) : null}
    </View>
  );
}

type VendreBilanProps = {
  eventId: string;
  eventTitle: string;
  ticketsSold: number;
  scans: number;
  revenueFcfa: number;
};

export function VendreBilanWorkspace({
  eventTitle,
  ticketsSold,
  scans,
  revenueFcfa,
}: VendreBilanProps) {
  useTheme();
  const [exporting, setExporting] = useState(false);

  async function exportBilan() {
    setExporting(true);
    try {
      const csv = eventKpiToCsv({
        title: eventTitle,
        universe: 'vendre',
        distributed: ticketsSold,
        scans,
        ticketsSold,
        revenueFcfa,
      });
      await shareCsvFile('bilan-etablissement.csv', csv);
    } catch (e) {
      feedback.error(e instanceof Error ? e.message : pdfExportUnavailableMessage());
    } finally {
      setExporting(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <SectionEyebrow mono>Bilan</SectionEyebrow>
      <View style={styles.kpiRow}>
        <Kpi label="Vendus" value={String(ticketsSold)} featured />
        <Kpi label="Scans" value={String(scans)} />
        <Kpi label="Revenus" value={String(revenueFcfa)} />
      </View>
      <CtaButton
        label={exporting ? 'Export…' : 'Exporter le bilan · CSV'}
        variant="secondary"
        onPress={() => void exportBilan()}
        disabled={exporting}
      />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md },
  kpiRow: { flexDirection: 'row', gap: spacing.cardGap },
  muted: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.mutedForeground,
  },
  credits: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
}));
