import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { formatHistoryStatus } from '@/lib/scanner-display';
import type { ScannerHistoryEntry } from '@invora-types/scanner';
import { colors, fonts, spacing } from '@/constants/theme';

type HistoryFilter = 'all' | 'validated' | 'denied';

export function ScannerHistoryList({ entries }: { entries: ScannerHistoryEntry[] }) {
  const [filter, setFilter] = useState<HistoryFilter>('all');

  const filtered = entries.filter((e) => {
    if (filter === 'validated') return e.status === 'validated';
    if (filter === 'denied') return e.status === 'denied';
    return true;
  });

  return (
    <View>
      <View style={styles.filters}>
        {(['all', 'validated', 'denied'] as HistoryFilter[]).map((f) => (
          <PressableClean
            key={f}
            style={[styles.chip, filter === f && styles.chipActive]}
            onPress={() => setFilter(f)}
            pressedOpacity={0.85}
          >
            <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>
              {f === 'all' ? 'Tout' : f === 'validated' ? 'Validés' : 'Refusés'}
            </Text>
          </PressableClean>
        ))}
      </View>
      {filtered.map((e) => (
        <View key={e.id} style={styles.row}>
          <Text style={styles.name}>{e.guestName}</Text>
          <Text style={styles.meta}>
            {formatHistoryStatus(e.displayStatus, e.status)} · {e.accessTypeLabel} · {e.gateCode}
          </Text>
          <Text style={styles.time}>
            {new Date(e.at).toLocaleTimeString('fr-FR', {
              hour: '2-digit',
              minute: '2-digit',
            })}{' '}
            · {e.agentName}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.foreground, borderColor: colors.foreground },
  chipText: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.foreground },
  chipTextActive: { color: colors.background },
  row: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  name: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.foreground },
  meta: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground, marginTop: 2 },
  time: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground, marginTop: 2 },
});
