import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { FadeInView } from '@/components/public/landing/FadeInView';
import { FLOW_MOTION } from '@/design/motion-system';
import { formatEventStatus, formatUniverseLabel } from '@/lib/format-event-status';
import type { OrganizerEventListItem } from '@/services/events.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';

/** Carte Mother Card — élément principal de l'accueil (sans KPIs à zéro) */
export function ExperienceHeroCard({
  event,
  onPress,
  index = 0,
  featured = false,
}: {
  event: OrganizerEventListItem;
  onPress: () => void;
  index?: number;
  /** Carte hero agrandie — accueil 1 expérience ou première de liste */
  featured?: boolean;
}) {
  const isInviter = event.universe === 'inviter';
  const accent = isInviter ? '#D4AF37' : '#3B82F6';
  const city = event.location?.split(',')[0]?.trim() || event.location || '—';
  const cardHeight = featured ? 220 : 168;
  const titleSize = featured ? 28 : 24;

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
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.92)']} style={styles.overlay} />

          <View style={styles.badges}>
            <View style={[styles.badge, { borderColor: accent }]}>
              <Text style={[styles.badgeTxt, { color: accent }]}>
                {formatUniverseLabel(event.universe)}
              </Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeTxt}>{formatEventStatus(event.status)}</Text>
            </View>
          </View>

          <View style={styles.bottom}>
            <Text style={styles.eyebrow}>MOTHER CARD</Text>
            <Text style={[styles.title, { fontSize: titleSize }]} numberOfLines={2}>
              {event.title}
            </Text>
            <Text style={styles.meta}>
              {event.dateLabel} · {city}
            </Text>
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
    borderColor: 'rgba(255,255,255,0.2)',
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
  title: { marginTop: 4, fontFamily: fonts.serif, fontSize: 24, color: '#FFF' },
  meta: { marginTop: 4, fontFamily: fonts.sans, fontSize: 11, color: 'rgba(255,255,255,0.85)' },
}));
