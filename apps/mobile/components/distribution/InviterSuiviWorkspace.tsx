import { StyleSheet, Text, View } from 'react-native';
import { InviterRecoveryList } from '@/components/distribution/InviterRecoveryList';
import { Kpi } from '@/components/ux/Kpi';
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
  onResetDone?: () => void;
};

/** Suivi INVITER — envoyés, récupérées, présents, puis la liste. */
export function InviterSuiviWorkspace({ stats, recoveries, loading, onResetDone }: Props) {
  useTheme();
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
      <View style={styles.kpiRow}>
        <Kpi label="Envoyés" value={String(stats.invitationsSent)} featured />
        <Kpi label="Récupérées" value={String(stats.cardsRecovered)} />
        <Kpi label="Présents" value={String(stats.presentEventDay)} />
      </View>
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
