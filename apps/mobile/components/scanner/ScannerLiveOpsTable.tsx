import { StyleSheet, Text, View } from 'react-native';
import type { ScannerLiveFeedRow } from '@/types/event-scanner';
import { formatHistoryStatus } from '@/lib/scanner-display';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  rows: ScannerLiveFeedRow[];
  emptyLabel?: string;
};

/** Tableau opérationnel Live — flux des scans Jour J. */
export function ScannerLiveOpsTable({ rows, emptyLabel = 'Aucun scan pour le moment.' }: Props) {
  useTheme();
  if (rows.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTxt}>{emptyLabel}</Text>
      </View>
    );
  }

  return (
    <View style={styles.shell}>
      <View style={styles.headerRow}>
        <Text style={[styles.col, styles.colStatus]}>Statut</Text>
        <Text style={[styles.col, styles.colGuest]}>Invité</Text>
        <Text style={[styles.col, styles.colMeta]}>Détails</Text>
      </View>

      {rows.map((row) => (
        <View key={row.id} style={styles.dataRow}>
          <View style={styles.colStatus}>
            <View style={[styles.statusPill, statusStyle(row.status)]}>
              <Text style={[styles.statusTxt, statusTextStyle(row.status)]}>
                {statusLabel(row.status, row.displayStatus)}
              </Text>
            </View>
          </View>
          <View style={styles.colGuest}>
            <Text style={styles.guestName} numberOfLines={1}>
              {row.guestName || '—'}
            </Text>
            <Text style={styles.accessType} numberOfLines={1}>
              {row.accessTypeLabel}
            </Text>
          </View>
          <View style={styles.colMeta}>
            <Text style={styles.metaLine} numberOfLines={1}>
              {row.gateLabel}
            </Text>
            <Text style={styles.metaSub} numberOfLines={1}>
              {formatTime(row.at)} · {row.deviceLabel || row.agentName}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

function statusLabel(status: ScannerLiveFeedRow['status'], displayStatus?: string): string {
  if (status === 'duplicate' || displayStatus === 'USED') return 'Déjà scanné';
  if (status === 'validated') return 'Validé';
  return formatHistoryStatus(displayStatus as never, 'denied') || 'Refusé';
}

function statusStyle(status: ScannerLiveFeedRow['status']) {
  if (status === 'validated') return { backgroundColor: 'rgba(34, 197, 94, 0.15)' };
  if (status === 'duplicate') return { backgroundColor: 'rgba(245, 158, 11, 0.15)' };
  return { backgroundColor: 'rgba(239, 68, 68, 0.12)' };
}

function statusTextStyle(status: ScannerLiveFeedRow['status']) {
  if (status === 'validated') return { color: colors.success };
  if (status === 'duplicate') return { color: colors.warning };
  return { color: colors.danger };
}

function formatTime(at: string): string {
  if (!at) return '—';
  return new Date(at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

const styles = createThemedStyles(() => ({
  shell: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    backgroundColor: colors.background,
  },
  headerRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surface2,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  col: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  colStatus: { width: 88 },
  colGuest: { flex: 1, paddingHorizontal: 4 },
  colMeta: { flex: 1.1 },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    gap: 4,
  },
  statusPill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.pill, alignSelf: 'flex-start' },
  statusTxt: { fontFamily: fonts.sansSemiBold, fontSize: 9 },
  guestName: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.foreground },
  accessType: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground, marginTop: 1 },
  metaLine: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.foreground },
  metaSub: { fontFamily: fonts.sans, fontSize: 10, color: colors.mutedForeground, marginTop: 2 },
  empty: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    backgroundColor: colors.background,
  },
  emptyTxt: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground, textAlign: 'center' },
}));
