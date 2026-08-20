import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import type { OrganizerEventListItem } from '@/services/events.service';
import { formatEventStatus } from '@/lib/format-event-status';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';

export function ScannerEventCard({
  event,
  agentName,
  selected,
  onSelect,
}: {
  event: OrganizerEventListItem;
  agentName?: string;
  selected: boolean;
  onSelect: () => void;
}) {
  const participants = event.metrics.accesses + event.metrics.tickets;

  return (
    <PressableClean
      style={[styles.card, selected && styles.cardSelected]}
      onPress={onSelect}
      pressedOpacity={0.9}
    >
      <Text style={styles.title} numberOfLines={1}>
        {event.title}
      </Text>
      <Text style={styles.meta}>
        {event.dateLabel} · {event.location}
      </Text>
      <View style={styles.row}>
        <Text style={styles.badge}>{formatEventStatus(event.status)}</Text>
        <Text style={styles.meta}>{participants} participants</Text>
      </View>
      {agentName ? <Text style={styles.agent}>Scanner · {agentName}</Text> : null}
      <Text style={selected ? styles.active : styles.tap}>
        {selected ? 'Événement actif' : 'Sélectionner'}
      </Text>
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginRight: spacing.sm,
    minWidth: 200,
    maxWidth: 260,
  },
  cardSelected: { borderColor: colors.foreground },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  meta: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground, marginTop: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.xs },
  badge: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    textTransform: 'uppercase',
    color: colors.foreground,
  },
  agent: { marginTop: spacing.xs, fontSize: 11, color: colors.mutedForeground, fontFamily: fonts.sans },
  tap: {
    marginTop: spacing.sm,
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.foreground,
  },
  active: {
    marginTop: spacing.sm,
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.success,
    textTransform: 'uppercase',
  },
}));
