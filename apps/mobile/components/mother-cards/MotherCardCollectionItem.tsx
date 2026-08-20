import { memo, useCallback, useMemo } from 'react';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CachedCoverImage } from '@/components/media/CachedCoverImage';
import { detectEventHubPhase, phaseLabel } from '@/lib/event-hub-os';
import { formatEventStatus } from '@/lib/format-event-status';
import { openMotherCardHub } from '@/lib/mother-card-hub';
import {
  listCoverPackModule,
  listCoverSourceSync,
} from '@/lib/perf/list-cover-source';
import type { OrganizerEventListItem } from '@/services/events.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  event: OrganizerEventListItem;
  featured?: boolean;
};

function statusLabel(event: OrganizerEventListItem): string {
  const phase = detectEventHubPhase(event, event.startsAt);
  if (phase === 'event_day') return phaseLabel(phase);
  return formatEventStatus(event.status);
}

function progressLine(event: OrganizerEventListItem): string {
  const place = event.location?.split(',')[0]?.trim() || event.location || '—';
  const date = event.dateLabel || '—';

  if (event.universe === 'inviter') {
    const registered = event.metrics.accesses;
    const sent = event.analytics.invitationsSent;
    const guests =
      registered > 0
        ? `${registered} invité${registered > 1 ? 's' : ''}`
        : 'Aucun invité';
    const distribution = sent > 0 ? ` · ${sent} envoyé${sent > 1 ? 's' : ''}` : '';
    return `${date} · ${place} · ${guests}${distribution}`;
  }

  const sold = event.analytics.ticketsSold;
  const tickets = sold > 0 ? `${sold} vendu${sold > 1 ? 's' : ''}` : 'Aucune vente';
  return `${date} · ${place} · ${tickets}`;
}

function MotherCardCollectionItemInner({ event, featured = false }: Props) {
  useTheme();
  const router = useRouter();
  const coverSource = useMemo(() => listCoverSourceSync(event), [event]);
  const packModule = useMemo(() => listCoverPackModule(event), [event]);
  const badge = useMemo(() => statusLabel(event), [event]);
  const meta = useMemo(() => progressLine(event), [event]);
  const placeholderColors = useMemo(
    () =>
      (event.universe === 'inviter'
        ? (['#2a1f3d', '#0c0a09'] as const)
        : (['#0f172a', '#080808'] as const)),
    [event.universe],
  );

  const onPress = useCallback(() => {
    openMotherCardHub(router, event.id);
  }, [router, event.id]);

  return (
    <PressableClean
      style={[styles.shell, featured && styles.shellFeatured]}
      onPress={onPress}
      pressedOpacity={0.94}
    >
      <View style={[styles.card, featured && styles.cardFeatured]}>
        <CachedCoverImage
          source={coverSource}
          uri={event.coverUrl}
          packModule={packModule}
          placeholderColors={placeholderColors}
          recyclingKey={event.id}
        />
        <LinearGradient
          colors={['rgba(0,0,0,0.05)', 'rgba(0,0,0,0.88)']}
          style={StyleSheet.absoluteFillObject}
        />

        <View style={[styles.badge, { borderColor: 'rgba(255,255,255,0.35)' }]}>
          <Text style={styles.badgeTxt}>{badge}</Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.eyebrow}>Mother Card</Text>
          <Text style={[styles.title, featured && styles.titleFeatured]} numberOfLines={2}>
            {event.title}
          </Text>
          <Text style={styles.meta} numberOfLines={2}>
            {meta}
          </Text>
        </View>
      </View>
    </PressableClean>
  );
}

function propsEqual(a: Props, b: Props) {
  return (
    a.featured === b.featured &&
    a.event.id === b.event.id &&
    a.event.title === b.event.title &&
    a.event.status === b.event.status &&
    a.event.coverUrl === b.event.coverUrl &&
    a.event.categorySlug === b.event.categorySlug &&
    a.event.dateLabel === b.event.dateLabel &&
    a.event.location === b.event.location &&
    a.event.universe === b.event.universe &&
    a.event.metrics.accesses === b.event.metrics.accesses &&
    a.event.analytics.invitationsSent === b.event.analytics.invitationsSent &&
    a.event.analytics.ticketsSold === b.event.analytics.ticketsSold
  );
}

export const MotherCardCollectionItem = memo(MotherCardCollectionItemInner, propsEqual);

const styles = createThemedStyles(() => ({
  shell: { marginBottom: spacing.md },
  shellFeatured: { marginBottom: spacing.lg },
  card: {
    height: 200,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  cardFeatured: { height: 232 },
  badge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderWidth: 1,
  },
  badgeTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: '#FFFFFF',
  },
  footer: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
  },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.65)',
  },
  title: {
    marginTop: 4,
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 26,
    color: '#fff',
  },
  titleFeatured: { fontSize: 26, lineHeight: 30 },
  meta: {
    marginTop: 6,
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: 'rgba(255,255,255,0.82)',
  },
}));
