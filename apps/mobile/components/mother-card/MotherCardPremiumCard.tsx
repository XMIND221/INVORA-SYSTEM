import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { FadeInView } from '@/components/public/landing/FadeInView';
import { FLOW_MOTION } from '@/design/motion-system';
import { formatUniverseLabel } from '@/lib/format-event-status';
import { lifecycleStatusColor } from '@/lib/event-status-engine';
import { resolveUnifiedEventStatus } from '@/lib/event-status-unified';
import {
  computeMotherCardListSummary,
  type MotherCardListSummary,
} from '@/lib/mother-card-list-summary';
import type { OrganizerEventListItem } from '@/services/events.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  event: OrganizerEventListItem;
  onPress: () => void;
  index?: number;
  featured?: boolean;
  compact?: boolean;
  summary?: MotherCardListSummary;
};

/** Carte Mother Card — statut unique (Phase 8.97) */
export function MotherCardPremiumCard({
  event,
  onPress,
  index = 0,
  featured = false,
  compact = false,
  summary: summaryProp,
}: Props) {
  useTheme();
  const summary = summaryProp ?? computeMotherCardListSummary(event);
  const unified = resolveUnifiedEventStatus(summary);
  const isInviter = event.universe === 'inviter';
  const accent = isInviter ? '#D4AF37' : '#3B82F6';
  const city = event.location?.split(',')[0]?.trim() || event.location || '—';
  const cardHeight = compact ? 190 : featured ? 250 : 220;
  const lifecycleColor = lifecycleStatusColor(unified.phase);

  return (
    <FadeInView delay={index * 50} preset={FLOW_MOTION.hub}>
      <PressableClean style={styles.shell} onPress={onPress} pressedOpacity={0.94}>
        <View style={[styles.card, { height: cardHeight }]}>
          {event.coverUrl ? (
            <Image source={{ uri: event.coverUrl }} style={styles.cover} />
          ) : (
            <LinearGradient colors={['#1A1028', '#0C0A09']} style={styles.cover}>
              <InvoraIcon name="sparkles" size={32} color={accent} variant="filled" />
            </LinearGradient>
          )}
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.95)']} style={styles.overlay} />

          <View style={styles.badges}>
            <View style={[styles.badge, { borderColor: accent }]}>
              <Text style={[styles.badgeTxt, { color: accent }]}>
                {formatUniverseLabel(event.universe)}
              </Text>
            </View>
            <View style={[styles.badge, { borderColor: lifecycleColor }]}>
              <Text style={[styles.badgeTxt, { color: lifecycleColor }]}>
                {unified.badgeLabel}
              </Text>
            </View>
          </View>

          <View style={styles.bottom}>
            <Text style={styles.eyebrow}>MOTHER CARD</Text>
            <Text style={[styles.title, featured && styles.titleFeatured]} numberOfLines={2}>
              {event.title}
            </Text>
            <Text style={styles.meta}>
              {event.dateLabel} · {city}
            </Text>

            <Text style={styles.headline}>{unified.headline}</Text>
            {unified.subline ? <Text style={styles.subline}>{unified.subline}</Text> : null}

            {unified.showReadinessBar ? (
              <View style={styles.track}>
                <View
                  style={[
                    styles.fill,
                    {
                      width: `${Math.min(100, unified.readinessScore)}%`,
                      backgroundColor: accent,
                    },
                  ]}
                />
              </View>
            ) : null}

            {unified.showProgressBar ? (
              <View style={styles.track}>
                <View
                  style={[
                    styles.fill,
                    { width: `${unified.progressPct}%`, backgroundColor: accent },
                  ]}
                />
              </View>
            ) : null}
          </View>
        </View>
      </PressableClean>
    </FadeInView>
  );
}

const styles = createThemedStyles(() => ({
  shell: { marginBottom: spacing.md },
  card: { borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.card },
  cover: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  overlay: { ...StyleSheet.absoluteFillObject },
  badges: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    right: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderWidth: 1,
  },
  badgeTxt: {
    fontSize: 9,
    letterSpacing: 1.2,
    fontFamily: fonts.sansMedium,
    color: '#FFF',
    textTransform: 'uppercase',
  },
  bottom: { position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.md },
  eyebrow: {
    fontSize: 9,
    letterSpacing: 2,
    color: 'rgba(255,255,255,0.75)',
    fontFamily: fonts.sansMedium,
  },
  title: { marginTop: 4, fontFamily: fonts.serif, fontSize: 22, color: '#FFF' },
  titleFeatured: { fontSize: 26 },
  meta: { marginTop: 4, fontFamily: fonts.sans, fontSize: 11, color: 'rgba(255,255,255,0.85)' },
  headline: {
    marginTop: spacing.sm,
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: '#FFF',
  },
  subline: {
    marginTop: 2,
    fontFamily: fonts.sans,
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
  },
  track: {
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    marginTop: spacing.xs,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 2 },
}));
