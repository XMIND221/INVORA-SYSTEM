import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CachedCoverImage } from '@/components/media/CachedCoverImage';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { resolveEventAction } from '@/lib/event-hub-action';
import type { OrganizerEventListItem } from '@/services/events.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';

export function ExperienceRowCard({
  event,
  onPress,
}: {
  event: OrganizerEventListItem;
  onPress: () => void;
}) {
  const nextAction = resolveEventAction(event).label;
  const isInviter = event.universe === 'inviter';

  return (
    <PressableClean style={styles.row} onPress={onPress} pressedOpacity={0.92}>
      {event.coverUrl ? (
        <CachedCoverImage
          uri={event.coverUrl}
          style={styles.thumb}
          absoluteFill={false}
          recyclingKey={event.id}
          priority="low"
        />
      ) : (
        <View style={[styles.thumb, styles.thumbFallback]}>
          <InvoraIcon name={isInviter ? 'mail' : 'ticket'} size={20} color={colors.mutedForeground} />
        </View>
      )}
      <View style={styles.body}>
        <View style={styles.topLine}>
          <Text style={styles.type}>{isInviter ? 'Invitation' : 'Billet'}</Text>
          <Text style={styles.status}>{event.status}</Text>
        </View>
        <Text style={styles.title} numberOfLines={1}>
          {event.title}
        </Text>
        <Text style={styles.action} numberOfLines={1}>
          {nextAction}
        </Text>
      </View>
      <InvoraIcon name="chevron-forward" size={18} color={colors.mutedForeground} />
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm + 2,
    marginBottom: spacing.sm,
  },
  thumb: {
    width: 52,
    height: 52,
    borderRadius: radius.sm,
    backgroundColor: colors.border,
  },
  thumbFallback: { alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, minWidth: 0 },
  topLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  type: {
    fontSize: 9,
    letterSpacing: 1.4,
    fontFamily: fonts.sansMedium,
    color: colors.mutedForeground,
  },
  status: {
    fontSize: 9,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    fontFamily: fonts.sansMedium,
    color: colors.foreground,
  },
  title: {
    marginTop: 2,
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.foreground,
  },
  action: {
    marginTop: 2,
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.success,
  },
}));
