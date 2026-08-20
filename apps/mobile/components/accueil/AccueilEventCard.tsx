import { memo, useMemo } from 'react';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CachedCoverImage } from '@/components/media/CachedCoverImage';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import {
  accueilStatusColor,
  accueilStatusLabel,
  guestCountLabel,
} from '@/lib/accueil-home';
import {
  openInvitationsWorkspace,
  openMotherCardHub,
  openSuiviWorkspace,
} from '@/lib/mother-card-hub';
import {
  listCoverPackModule,
  listCoverSourceSync,
} from '@/lib/perf/list-cover-source';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import type { OrganizerEventListItem } from '@/services/events.service';
import { colors, fonts, gradients, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type AccueilEventCardDestination = 'hub' | 'invitations' | 'suivi';

type Props = {
  event: OrganizerEventListItem;
  /** hub = Mother Card (défaut). invitations = Distibuer / Invités. suivi = chiffres. */
  destination?: AccueilEventCardDestination;
  meta?: string;
};

function openDestination(
  router: ReturnType<typeof useRouter>,
  event: OrganizerEventListItem,
  destination: AccueilEventCardDestination,
) {
  if (destination === 'invitations') {
    openInvitationsWorkspace(router, event);
    return;
  }
  if (destination === 'suivi') {
    openSuiviWorkspace(router, event.id);
    return;
  }
  openMotherCardHub(router, event.id);
}

function AccueilEventCardInner({ event, destination = 'hub', meta }: Props) {
  useTheme();
  const router = useRouter();
  const coverSource = useMemo(() => listCoverSourceSync(event), [event]);
  const packModule = useMemo(() => listCoverPackModule(event), [event]);
  const coverUri = resolveEventCoverUri(event.coverUrl);
  const status = accueilStatusLabel(event.status);
  const statusColor = accueilStatusColor(event.status);

  return (
    <PressableClean
      style={styles.card}
      onPress={() => openDestination(router, event, destination)}
      pressedOpacity={0.94}
    >
      <CachedCoverImage
        uri={coverUri}
        source={coverSource}
        packModule={packModule}
        style={styles.cover}
        absoluteFill={false}
        placeholderColors={gradients.inviter}
        recyclingKey={event.id}
        priority="low"
      />
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            {event.title}
          </Text>
          <View style={[styles.badge, { borderColor: `${statusColor}55` }]}>
            <View style={[styles.badgeDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.badgeTxt, { color: statusColor }]}>{status}</Text>
          </View>
        </View>
        <Text style={styles.meta} numberOfLines={1}>
          {meta ?? `${event.dateLabel || '—'} · ${guestCountLabel(event)}`}
        </Text>
      </View>
      <InvoraIcon name="chevron-forward" size={16} color={colors.mutedForeground} />
    </PressableClean>
  );
}

export const AccueilEventCard = memo(AccueilEventCardInner, (a, b) => {
  return (
    a.event.id === b.event.id &&
    a.event.title === b.event.title &&
    a.event.status === b.event.status &&
    a.event.coverUrl === b.event.coverUrl &&
    a.event.dateLabel === b.event.dateLabel &&
    a.destination === b.destination &&
    a.meta === b.meta
  );
});

const styles = createThemedStyles(() => ({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
  },
  cover: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
  },
  body: { flex: 1, minWidth: 0, gap: 4 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  title: {
    flex: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.foreground,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    backgroundColor: colors.card,
  },
  badgeDot: { width: 6, height: 6, borderRadius: 3 },
  badgeTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
  },
  meta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
}));
