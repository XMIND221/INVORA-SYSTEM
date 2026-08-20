import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, Text, View } from 'react-native';
import { EventMissionProgress } from '@/components/event-hub/EventMissionProgress';
import { PressableClean } from '@/components/PressableClean';
import {
  buildMissionCardContent,
  formatUniverseFriendly,
} from '@/lib/card-mission-copy';
import { formatUniverseLabel } from '@/lib/format-event-status';
import { lifecycleStatusColor } from '@/lib/event-status-engine';
import {
  computeMotherCardListSummary,
  type MotherCardListSummary,
} from '@/lib/mother-card-list-summary';
import { resolveUnifiedEventStatus } from '@/lib/event-status-unified';
import type { OrganizerEventListItem } from '@/services/events.service';
import { colors, fonts, gradients, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';

function fmtDate(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/** Carte liste Mother Card — une mission claire par carte */
export function EventOsMotherCardItem({
  event,
  onPress,
  summary: summaryProp,
}: {
  event: OrganizerEventListItem;
  onPress: () => void;
  summary?: MotherCardListSummary;
}) {
  const summary = summaryProp ?? computeMotherCardListSummary(event);
  const unified = resolveUnifiedEventStatus(summary);
  const mission = buildMissionCardContent(event, summary);
  const isInviter = event.universe === 'inviter';
  const accent = isInviter ? colors.gold : colors.accent;
  const city = event.location?.split(',')[0]?.trim() || event.location || '—';
  const lifecycleColor = lifecycleStatusColor(unified.phase);
  const coverGradient = isInviter ? gradients.inviter : gradients.vendre;

  return (
    <PressableClean style={styles.shell} onPress={onPress} pressedOpacity={0.98}>
      <View style={styles.card}>
        <View style={styles.coverWrap}>
          {event.coverUrl ? (
            <Image source={{ uri: event.coverUrl }} style={styles.cover} />
          ) : (
            <LinearGradient colors={[...coverGradient]} style={styles.cover} />
          )}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.55)']}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.statusBadge}>
            <View style={[styles.dot, { backgroundColor: lifecycleColor }]} />
            <Text style={styles.statusTxt}>{unified.badgeLabel}</Text>
          </View>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryTxt}>{formatUniverseLabel(event.universe)}</Text>
          </View>
          <Text style={styles.coverTitle} numberOfLines={2}>
            {event.title}
          </Text>
        </View>

        <View style={styles.body}>
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <InvoraIcon name="calendar" size={14} color={colors.mutedForeground} />
              <Text style={styles.metaTxt}>{fmtDate(event.startsAt)}</Text>
            </View>
            <View style={styles.metaItem}>
              <InvoraIcon name="location" size={14} color={colors.mutedForeground} />
              <Text style={styles.metaTxt} numberOfLines={1}>
                {city}
              </Text>
            </View>
          </View>

          <Text style={styles.missionEyebrow}>Prochaine étape</Text>
          <Text style={styles.missionTitle}>{mission.nextStepTitle}</Text>

          <EventMissionProgress
            label={mission.progressLabel}
            line={mission.progressLine}
            pct={mission.progressPct}
            accent={accent}
          />

          <View style={styles.ctaRow}>
            <Text style={styles.ctaTxt}>{mission.ctaLabel}</Text>
            <InvoraIcon name="arrow-forward" size={16} color={accent} />
          </View>
        </View>
      </View>
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  shell: { marginBottom: spacing.md },
  card: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
    overflow: 'hidden',
  },
  coverWrap: { height: 132, position: 'relative' },
  cover: { ...StyleSheet.absoluteFillObject },
  statusBadge: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  statusTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 0.6,
    color: 'rgba(255,255,255,0.9)',
  },
  categoryBadge: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  categoryTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    color: 'rgba(255,255,255,0.9)',
  },
  coverTitle: {
    position: 'absolute',
    bottom: spacing.sm,
    left: spacing.md,
    right: spacing.md,
    fontFamily: fonts.sansSemiBold,
    fontSize: 17,
    color: '#fff',
  },
  body: { padding: spacing.md, gap: spacing.sm },
  metaRow: { flexDirection: 'row', gap: spacing.md },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4, flex: 1 },
  metaTxt: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground, flex: 1 },
  missionEyebrow: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    marginTop: spacing.xs,
  },
  missionTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.foreground,
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    paddingTop: spacing.xs,
  },
  ctaTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.foreground,
  },
}));
