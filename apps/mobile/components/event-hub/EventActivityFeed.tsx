import { StyleSheet, Text, View } from 'react-native';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import type { EventActivityEntry } from '@/lib/event-management-mode';
import { formatActivityTimestamp } from '@/services/event-collaborators.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  entries: EventActivityEntry[];
  emptyMessage?: string;
};

export function EventActivityFeed({ entries, emptyMessage }: Props) {
  useTheme();
  if (entries.length === 0) {
    return (
      <View style={styles.empty}>
        <InvoraIcon name="time" size={28} color={colors.mutedForeground} />
        <Text style={styles.emptyTxt}>
          {emptyMessage ?? 'Aucune activité enregistrée pour le moment.'}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      {entries.map((entry, index) => {
        const { date, time } = formatActivityTimestamp(entry.at);
        const isLast = index === entries.length - 1;
        return (
          <View key={entry.id} style={styles.row}>
            <View style={styles.timeline}>
              <View style={styles.dot} />
              {!isLast ? <View style={styles.line} /> : null}
            </View>
            <View style={styles.copy}>
              <Text style={styles.action}>
                <Text style={styles.user}>{entry.userName}</Text> {entry.action}
              </Text>
              <Text style={styles.when}>
                {date} · {time}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: 0 },
  row: { flexDirection: 'row', gap: spacing.sm, minHeight: 56 },
  timeline: { width: 20, alignItems: 'center' },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.gold,
    marginTop: 4,
  },
  line: {
    flex: 1,
    width: 2,
    backgroundColor: colors.border,
    marginTop: 4,
  },
  copy: { flex: 1, paddingBottom: spacing.md, gap: 4 },
  action: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.foreground },
  user: { fontFamily: fonts.sansSemiBold, color: colors.foreground },
  when: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.xl,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  emptyTxt: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
    textAlign: 'center',
    lineHeight: 19,
  },
}));
