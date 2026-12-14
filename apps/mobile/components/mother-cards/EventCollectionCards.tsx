import { memo, useCallback, useMemo } from 'react';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CachedCoverImage } from '@/components/media/CachedCoverImage';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { detectEventHubPhase, phaseLabel } from '@/lib/event-hub-os';
import { formatEventStatus } from '@/lib/format-event-status';
import { openMotherCardHub } from '@/lib/mother-card-hub';
import { listCoverPackModule, listCoverSourceSync } from '@/lib/perf/list-cover-source';
import type { OrganizerEventListItem } from '@/services/events.service';
import { colors, fonts, radius, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const ON_DARK = '#FFFFFF';
const PLACEHOLDER = ['#2a1f3d', '#0c0a09'] as const;

function statusLabel(event: OrganizerEventListItem): string {
  const phase = detectEventHubPhase(event, event.startsAt);
  if (phase === 'event_day') return phaseLabel(phase);
  return formatEventStatus(event.status);
}

/** « J-27 », « Demain », « Aujourd’hui » — null si passé ou sans date. */
export function eventCountdown(iso: string | null): string | null {
  if (!iso) return null;
  const start = new Date(iso);
  if (Number.isNaN(start.getTime())) return null;
  const now = new Date();
  const d0 = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const d1 = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const days = Math.round((d1 - d0) / 86_400_000);
  if (days > 1) return `J-${String(days)}`;
  if (days === 1) return 'Demain';
  if (days === 0) return 'Aujourd’hui';
  return null;
}

function placeOf(event: OrganizerEventListItem): string {
  const p = event.locationAddress?.split(',')[0]?.trim() || event.location?.split(',')[0]?.trim() || '';
  return p === '—' || p === '-' ? '' : p;
}

function numbers(event: OrganizerEventListItem) {
  const sent = event.analytics.invitationsSent ?? 0;
  const max = event.metrics.accessesMax ?? 0;
  const opened = event.analytics.invitationsAccepted ?? 0;
  const scans = event.analytics.scansDone ?? 0;
  return { sent, max, opened, scans };
}

/** Grande carte immersive — l'événement le plus actif. */
export const EventFeaturedCard = memo(function EventFeaturedCard({ event }: { event: OrganizerEventListItem }) {
  useTheme();
  const router = useRouter();
  const source = useMemo(() => listCoverSourceSync(event), [event]);
  const pack = useMemo(() => listCoverPackModule(event), [event]);
  const n = numbers(event);
  const countdown = eventCountdown(event.startsAt);
  const place = placeOf(event);
  const onPress = useCallback(() => openMotherCardHub(router, event.id), [router, event.id]);

  return (
    <PressableClean style={styles.featShell} onPress={onPress} pressedOpacity={0.95} accessibilityRole="button">
      <View style={styles.feat}>
        <CachedCoverImage
          source={source}
          uri={event.coverUrl}
          packModule={pack}
          placeholderColors={PLACEHOLDER}
          recyclingKey={event.id}
          priority="high"
        />
        <LinearGradient
          colors={['rgba(11,14,19,0.15)', 'rgba(11,14,19,0.35)', 'rgba(11,14,19,0.96)']}
          locations={[0, 0.4, 1]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={styles.featTop}>
          <View style={styles.pill}>
            <View style={[styles.dot, event.status === 'draft' && styles.dotDraft]} />
            <Text style={styles.pillTxt}>{statusLabel(event).toUpperCase()}</Text>
          </View>
          {countdown ? (
            <View style={styles.pill}>
              <Text style={styles.countTxt}>{countdown}</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.featBottom}>
          <Text style={styles.featKicker}>EN COURS</Text>
          <Text style={styles.featTitle} numberOfLines={2}>
            {event.title}
          </Text>
          <Text style={styles.featMeta} numberOfLines={1}>
            {[event.dateLabel, place].filter(Boolean).join(' · ')}
          </Text>
          <View style={styles.featStats}>
            <Stat value={n.max > 0 ? `${String(n.sent)}/${String(n.max)}` : String(n.sent)} label="Invités" />
            <View style={styles.div} />
            <Stat value={String(n.opened)} label="Ouvertes" />
            <View style={styles.div} />
            <Stat value={String(n.scans)} label="Entrées" />
            <View style={styles.go}>
              <InvoraIcon name="arrow-forward" size={16} color="#0B0E13" />
            </View>
          </View>
        </View>
      </View>
    </PressableClean>
  );
});

/** Ligne riche : vignette, statut, date, progression des invitations. */
export const EventRowCard = memo(function EventRowCard({ event }: { event: OrganizerEventListItem }) {
  useTheme();
  const router = useRouter();
  const source = useMemo(() => listCoverSourceSync(event), [event]);
  const pack = useMemo(() => listCoverPackModule(event), [event]);
  const n = numbers(event);
  const countdown = eventCountdown(event.startsAt);
  const place = placeOf(event);
  const isDraft = event.status === 'draft';
  const ratio = n.max > 0 ? Math.min(1, n.sent / n.max) : 0;
  const onPress = useCallback(() => openMotherCardHub(router, event.id), [router, event.id]);

  return (
    <PressableClean style={styles.row} onPress={onPress} pressedOpacity={0.93} accessibilityRole="button">
      <View style={styles.thumb}>
        <CachedCoverImage
          source={source}
          uri={event.coverUrl}
          packModule={pack}
          placeholderColors={PLACEHOLDER}
          recyclingKey={event.id}
        />
        {countdown ? (
          <View style={styles.thumbBadge}>
            <Text style={styles.thumbBadgeTxt}>{countdown}</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.rowBody}>
        <View style={styles.rowHead}>
          <Text style={[styles.status, isDraft && styles.statusDraft]}>{statusLabel(event).toUpperCase()}</Text>
        </View>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {event.title}
        </Text>
        <Text style={styles.rowMeta} numberOfLines={1}>
          {[event.dateLabel, place].filter(Boolean).join(' · ') || 'Date à définir'}
        </Text>
        <View style={styles.progressRow}>
          <View style={styles.track}>
            <View style={[styles.bar, { width: `${String(Math.round(ratio * 100))}%` }]} />
          </View>
          <Text style={styles.progressTxt}>
            {n.max > 0 ? `${String(n.sent)}/${String(n.max)}` : `${String(n.sent)} invités`}
          </Text>
        </View>
      </View>
      <View style={styles.chev}>
        <InvoraIcon name="chevron-forward" size={13} color={colors.textSecondary} />
      </View>
    </PressableClean>
  );
});

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.statLabel} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  featShell: { borderRadius: radius.xl, overflow: 'hidden', marginBottom: 18 },
  feat: { height: 380, justifyContent: 'space-between', backgroundColor: '#0B0E13' },
  featTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: 14 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(11,14,19,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.whatsapp },
  dotDraft: { backgroundColor: colors.warning },
  pillTxt: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1.4, color: ON_DARK },
  countTxt: { fontFamily: fonts.displaySemiBold, fontSize: 14, color: ON_DARK },
  featBottom: { padding: 20, gap: 6 },
  featKicker: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 2, color: colors.accent },
  featTitle: { fontFamily: fonts.displaySemiBold, fontSize: 30, lineHeight: 34, letterSpacing: -0.6, color: ON_DARK },
  featMeta: { fontFamily: fonts.sans, fontSize: 13, color: 'rgba(255,255,255,0.78)' },
  featStats: {
    marginTop: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.16)',
    flexDirection: 'row',
    alignItems: 'center',
  },
  stat: { flex: 1, minWidth: 0, gap: 1 },
  statValue: { fontFamily: fonts.displaySemiBold, fontSize: 18, color: ON_DARK },
  statLabel: { fontFamily: fonts.sans, fontSize: 10, color: 'rgba(255,255,255,0.6)' },
  div: { width: 1, alignSelf: 'stretch', marginHorizontal: 8, backgroundColor: 'rgba(255,255,255,0.16)' },
  go: {
    marginLeft: 8,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    marginBottom: 10,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  thumb: { width: 76, height: 92, borderRadius: 12, overflow: 'hidden', backgroundColor: '#0B0E13' },
  thumbBadge: {
    position: 'absolute',
    left: 5,
    bottom: 5,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(11,14,19,0.75)',
  },
  thumbBadgeTxt: { fontFamily: fonts.monoSemiBold, fontSize: 9, color: ON_DARK },
  rowBody: { flex: 1, minWidth: 0, gap: 3 },
  rowHead: { flexDirection: 'row' },
  status: { fontFamily: fonts.monoSemiBold, fontSize: 9, letterSpacing: 1.4, color: colors.success },
  statusDraft: { color: colors.warning },
  rowTitle: { fontFamily: fonts.displaySemiBold, fontSize: 17, letterSpacing: -0.2, color: colors.textPrimary },
  rowMeta: { fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted },
  progressRow: { marginTop: 6, flexDirection: 'row', alignItems: 'center', gap: 8 },
  track: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.surfaceInteractive, overflow: 'hidden' },
  bar: { height: 4, borderRadius: 2, backgroundColor: colors.accent },
  progressTxt: { fontFamily: fonts.mono, fontSize: 10, color: colors.textSecondary },
  chev: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceInteractive,
  },
}));
