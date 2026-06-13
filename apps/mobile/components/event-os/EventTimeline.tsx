import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import type { TimelineEntry } from '@/types/event-os';
import { colors, fonts, radius, spacing } from '@/constants/theme';

export function EventTimeline({ entries }: { entries: TimelineEntry[] }) {
  if (entries.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Chronologie</Text>
      {entries.map((entry, i) => (
        <View key={entry.id} style={styles.row}>
          <View style={styles.rail}>
            <View style={styles.dot}>
              <Ionicons name={entry.icon as keyof typeof Ionicons.glyphMap} size={12} color={colors.foreground} />
            </View>
            {i < entries.length - 1 ? <View style={styles.line} /> : null}
          </View>
          <View style={styles.body}>
            <Text style={styles.label}>{entry.label}</Text>
            {entry.detail ? <Text style={styles.detail}>{entry.detail}</Text> : null}
            <Text style={styles.time}>{entry.relativeLabel}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  title: { fontSize: 10, letterSpacing: 1.6, textTransform: 'uppercase', color: colors.mutedForeground, fontFamily: fonts.sansMedium, marginBottom: spacing.md },
  row: { flexDirection: 'row', minHeight: 56 },
  rail: { width: 28, alignItems: 'center' },
  dot: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  line: { flex: 1, width: 2, backgroundColor: colors.border, marginVertical: 2 },
  body: { flex: 1, paddingBottom: spacing.sm },
  label: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.foreground },
  detail: { marginTop: 2, fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  time: { marginTop: 2, fontFamily: fonts.sans, fontSize: 10, color: colors.mutedForeground },
});
