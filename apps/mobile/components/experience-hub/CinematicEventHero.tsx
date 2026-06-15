import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, Text, View } from 'react-native';
import { FadeInView } from '@/components/public/landing/FadeInView';
import { PressableClean } from '@/components/PressableClean';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { categorySlugFromLabel } from '@/lib/creative-categories';
import { parseEventCountdown } from '@/lib/event-countdown';
import { formatEventStatus, formatUniverseModeLabel, formatUniversePrinciple } from '@/lib/format-event-status';
import { styleKitForCategory } from '@/lib/style-kits';
import type { StyleKit } from '@/lib/style-kits/types';
import type { OrganizerEventListItem } from '@/services/events.service';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Props = {
  event: OrganizerEventListItem;
  startsAt?: string | null;
  onSettings?: () => void;
  categorySlug?: CreativeCategorySlug;
  variantIndex?: number;
};

export function CinematicEventHero({ event, startsAt, onSettings, categorySlug, variantIndex = 1 }: Props) {
  const isInviter = event.universe === 'inviter';
  const slug =
    categorySlug ??
    categorySlugFromLabel(String((event as { creativeCategory?: string }).creativeCategory ?? 'entreprise'));
  const styleKit: StyleKit | undefined = styleKitForCategory(slug, variantIndex);
  const accent = styleKit?.palette.accent ?? (isInviter ? '#D4AF37' : '#3B82F6');
  const heroGradient = styleKit
    ? [styleKit.palette.primary, `${styleKit.palette.primary}CC`, '#0C0A09']
    : ['#1A1028', '#0C0A09'];
  const countdown = parseEventCountdown(startsAt);
  const city = event.location?.split(',')[0]?.trim() || event.location || '—';

  return (
    <FadeInView>
      <View style={styles.shell}>
        {event.coverUrl ? (
          <Image source={{ uri: event.coverUrl }} style={styles.cover} resizeMode="cover" />
        ) : (
          <LinearGradient colors={heroGradient as [string, string, ...string[]]} style={styles.cover} />
        )}
        <LinearGradient
          colors={['rgba(0,0,0,0.15)', 'rgba(0,0,0,0.55)', 'rgba(0,0,0,0.95)']}
          style={styles.overlay}
        />

        <View style={styles.topRow}>
          <View style={[styles.badge, { borderColor: accent }]}>
            <Text style={[styles.badgeTxt, { color: accent }]}>
              {formatUniverseModeLabel(event.universe)}
            </Text>
          </View>
          {countdown && !countdown.isPast ? (
            <View style={styles.countdown}>
              <Ionicons name="time-outline" size={12} color="#FFF" />
              <Text style={styles.countdownTxt}>
                {countdown.isLive ? countdown.label : `Dans ${countdown.label}`}
              </Text>
            </View>
          ) : null}
          {onSettings ? (
            <PressableClean style={styles.settings} onPress={onSettings}>
              <Ionicons name="settings-outline" size={20} color="rgba(255,255,255,0.8)" />
            </PressableClean>
          ) : null}
        </View>

        <View style={styles.bottom}>
          <Text style={styles.eyebrow}>{formatUniversePrinciple(event.universe).toUpperCase()}</Text>
          <Text style={styles.title} numberOfLines={2}>
            {event.title}
          </Text>
          <Text style={styles.meta}>
            {event.dateLabel} · {city} · {formatEventStatus(event.status)}
          </Text>
        </View>
      </View>
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  shell: {
    height: 220,
    borderRadius: radius.xl,
    overflow: 'hidden',
    marginBottom: spacing.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cover: { ...StyleSheet.absoluteFillObject },
  overlay: { ...StyleSheet.absoluteFillObject },
  topRow: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    right: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    zIndex: 2,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  badgeTxt: { fontFamily: fonts.sansMedium, fontSize: 10, letterSpacing: 0.6 },
  countdown: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  countdownTxt: { fontFamily: fonts.sansMedium, fontSize: 11, color: '#FFF' },
  settings: { marginLeft: 'auto', padding: spacing.xs },
  bottom: { position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.md, zIndex: 2 },
  eyebrow: {
    fontSize: 9,
    letterSpacing: 2,
    color: 'rgba(255,255,255,0.65)',
    fontFamily: fonts.sansMedium,
    marginBottom: 4,
  },
  title: { fontFamily: fonts.serif, fontSize: 28, color: '#FFF', lineHeight: 32 },
  meta: { marginTop: 6, fontFamily: fonts.sans, fontSize: 12, color: 'rgba(255,255,255,0.72)' },
});
