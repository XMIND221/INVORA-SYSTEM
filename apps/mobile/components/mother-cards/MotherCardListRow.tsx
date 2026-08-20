import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { buildMissionCardContent } from '@/lib/card-mission-copy';
import { detectEventHubPhase, phaseLabel } from '@/lib/event-hub-os';
import { formatEventStatus } from '@/lib/format-event-status';
import { openMotherCardHub } from '@/lib/mother-card-hub';
import type { OrganizerEventListItem } from '@/services/events.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  event: OrganizerEventListItem;
  isLast?: boolean;
};

function statusColor(
  status: OrganizerEventListItem['status'],
  phase: ReturnType<typeof detectEventHubPhase>,
): string {
  if (phase === 'event_day') return colors.success;
  if (status === 'draft') return colors.mutedForeground;
  if (status === 'published' || status === 'live') return colors.gold;
  return colors.mutedForeground;
}

function metricsLine(event: OrganizerEventListItem): string {
  if (event.universe === 'inviter') {
    const reg = event.metrics.accesses;
    const max = event.metrics.accessesMax;
    const claimed = event.analytics.invitationsAccepted;
    if (max > 0) return `${reg} / ${max} invités · ${claimed} réclamés`;
    if (reg > 0) return `${reg} invité${reg > 1 ? 's' : ''} enregistré${reg > 1 ? 's' : ''}`;
    return 'Aucun invité enregistré';
  }
  const sold = event.analytics.ticketsSold;
  const max = event.metrics.ticketsMax;
  if (max > 0) return `${sold} / ${max} billets vendus`;
  return `${sold} billet${sold > 1 ? 's' : ''} vendu${sold > 1 ? 's' : ''}`;
}

export function MotherCardListRow({ event, isLast }: Props) {
  useTheme();
  const router = useRouter();
  const phase = detectEventHubPhase(event, event.startsAt);
  const badge =
    phase === 'event_day' ? phaseLabel(phase) : formatEventStatus(event.status);
  const dot = statusColor(event.status, phase);
  const place = event.location?.split(',')[0]?.trim() || event.location;
  const mission = useMemo(() => buildMissionCardContent(event), [event]);
  const universeLabel = event.universe === 'inviter' ? 'INVITER' : 'VENDRE';

  return (
    <PressableClean
      style={[styles.row, !isLast && styles.rowBorder]}
      onPress={() => openMotherCardHub(router, event.id)}
      pressedOpacity={0.92}
    >
      <View style={[styles.dot, { backgroundColor: dot }]} />
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            {event.title}
          </Text>
          <View style={styles.badge}>
            <Text style={styles.badgeTxt}>{badge}</Text>
          </View>
        </View>
        <Text style={styles.meta} numberOfLines={1}>
          {[event.dateLabel || '—', place, universeLabel].filter(Boolean).join(' · ')}
        </Text>
        <Text style={styles.metrics}>{metricsLine(event)}</Text>
        <Text style={styles.nextStep} numberOfLines={1}>
          Prochaine étape · {mission.nextStepTitle}
        </Text>
      </View>
      <InvoraIcon name="chevron-forward" size={16} color={colors.mutedForeground} />
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 2,
    alignSelf: 'flex-start',
  },
  body: { flex: 1, minWidth: 0, gap: 2 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.foreground,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.surface2,
  },
  badgeTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    color: colors.mutedForeground,
  },
  meta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  metrics: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.foreground,
    opacity: 0.85,
  },
  nextStep: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.gold,
    marginTop: 2,
  },
}));
