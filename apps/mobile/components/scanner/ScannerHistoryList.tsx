import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { formatHistoryStatus } from '@/lib/scanner-display';
import type { ScannerHistoryEntry } from '@invora-types/scanner';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type HistoryFilter = 'all' | 'validated' | 'denied';

export function ScannerHistoryList({ entries }: { entries: ScannerHistoryEntry[] }) {
  useTheme();
  const [filter, setFilter] = useState<HistoryFilter>('all');

  const filtered = entries.filter((e) => {
    if (filter === 'validated') return e.status === 'validated';
    if (filter === 'denied') return e.status === 'denied';
    return true;
  });

  return (
    <View accessibilityRole="list">
      <View
        style={styles.filters}
        accessibilityRole="tablist"
        accessibilityLabel="Filtrer l’historique des scans"
      >
        {(['all', 'validated', 'denied'] as HistoryFilter[]).map((f) => {
          const selected = filter === f;
          const label = f === 'all' ? 'Tout' : f === 'validated' ? 'Validés' : 'Refusés';
          return (
            <PressableClean
              key={f}
              style={[styles.chip, selected && styles.chipActive]}
              onPress={() => setFilter(f)}
              pressedOpacity={0.85}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={label}
            >
              <Text style={[styles.chipText, selected && styles.chipTextActive]}>{label}</Text>
            </PressableClean>
          );
        })}
      </View>
      {filtered.length === 0 ? (
        <Text style={styles.empty} accessibilityRole="text">
          Aucun scan dans ce filtre.
        </Text>
      ) : (
        filtered.map((e) => {
          const ok = e.status === 'validated' || e.displayStatus === 'VALID';
          const statusLabel = formatHistoryStatus(e.displayStatus, e.status);
          return (
            <View
              key={e.id}
              style={styles.row}
              accessibilityRole="text"
              accessibilityLabel={`${ok ? 'Validé' : 'Refusé'}. ${e.guestName}. ${statusLabel}. ${e.accessTypeLabel}. Porte ${e.gateCode}. Agent ${e.agentName}.`}
            >
              <View style={styles.rowTop}>
                <Text
                  style={[styles.mark, { color: ok ? colors.scannerValidInk : colors.scannerDeniedInk }]}
                  accessible={false}
                >
                  {ok ? '✓' : '✕'}
                </Text>
                <Text style={styles.name}>{e.guestName}</Text>
              </View>
              <Text style={styles.meta}>
                {statusLabel} · {e.accessTypeLabel} · {e.gateCode}
                {e.deviceLabel ? ` · ${e.deviceLabel}` : ''}
              </Text>
              <Text style={styles.time}>
                {new Date(e.at).toLocaleTimeString('fr-FR', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}{' '}
                · {e.agentName}
                {e.roleLabel ? ` · ${e.roleLabel}` : ''}
              </Text>
            </View>
          );
        })
      )}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  filters: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  chip: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
  },
  chipActive: { backgroundColor: colors.surfaceInteractive, borderColor: colors.borderStrong },
  chipText: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textSecondary },
  chipTextActive: { color: colors.textPrimary },
  empty: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    paddingVertical: spacing.md,
  },
  row: {
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  mark: { fontFamily: fonts.sansSemiBold, fontSize: 14, width: 16 },
  name: { flex: 1, fontFamily: fonts.sansMedium, fontSize: 14, color: colors.textPrimary },
  meta: { fontFamily: fonts.sans, fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  time: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
}));
