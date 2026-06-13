import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { FadeInView } from '@/components/public/landing/FadeInView';
import { resolveEventAction } from '@/lib/event-hub-action';
import { formatFcfa } from '@/lib/format-fcfa';
import type { OrganizerEventListItem } from '@/services/events.service';
import { colors, fonts, radius, spacing } from '@/constants/theme';

export function ExperienceCardPremium({
  event,
  onPress,
  index = 0,
}: {
  event: OrganizerEventListItem;
  onPress: () => void;
  index?: number;
}) {
  const nextAction = resolveEventAction(event).label;
  const isInviter = event.universe === 'inviter';
  const participants = isInviter ? event.metrics.accesses : event.metrics.tickets;
  const max = isInviter ? event.metrics.accessesMax : event.metrics.ticketsMax;
  const progress = max > 0 ? Math.min(100, Math.round((participants / max) * 100)) : 0;
  const revenue = formatFcfa(Math.round(event.metrics.revenueEur * 655.957));
  const accent = isInviter ? '#D4AF37' : '#3B82F6';

  return (
    <FadeInView delay={index * 60}>
      <PressableClean style={styles.shell} onPress={onPress} pressedOpacity={0.94}>
        <View style={styles.card}>
          {event.coverUrl ? (
            <Image source={{ uri: event.coverUrl }} style={styles.cover} />
          ) : (
            <LinearGradient colors={['#1A1028', '#0C0A09']} style={styles.cover}>
              <Ionicons name={isInviter ? 'mail-outline' : 'ticket-outline'} size={32} color={accent} />
            </LinearGradient>
          )}
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.85)']} style={styles.coverOverlay} />

          <View style={styles.topBadges}>
            <View style={[styles.badge, { borderColor: accent }]}>
              <Text style={[styles.badgeTxt, { color: accent }]}>{isInviter ? 'INVITER' : 'VENDRE'}</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeTxt}>{event.status}</Text>
            </View>
          </View>

          <View style={styles.bottom}>
            <Text style={styles.title} numberOfLines={2}>{event.title}</Text>
            <Text style={styles.meta}>{event.dateLabel} · {event.location}</Text>
          </View>
        </View>

        <View style={styles.metrics}>
          <Metric label="Revenus" value={revenue} />
          <Metric label="Participants" value={`${participants}`} />
          <Metric label="Scans" value={`${event.metrics.scans}`} />
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: accent }]} />
        </View>
        <Text style={styles.progressLabel}>{progress}% · {nextAction}</Text>
      </PressableClean>
    </FadeInView>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { marginBottom: spacing.md },
  card: { height: 168, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.card },
  cover: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  coverOverlay: { ...StyleSheet.absoluteFillObject },
  topBadges: { position: 'absolute', top: spacing.sm, left: spacing.sm, right: spacing.sm, flexDirection: 'row', justifyContent: 'space-between' },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.55)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  badgeTxt: { fontSize: 9, letterSpacing: 1.2, fontFamily: fonts.sansMedium, color: '#FFF', textTransform: 'uppercase' },
  bottom: { position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.md },
  title: { fontFamily: fonts.serif, fontSize: 20, color: '#FFF' },
  meta: { marginTop: 4, fontFamily: fonts.sans, fontSize: 11, color: 'rgba(255,255,255,0.8)' },
  metrics: { flexDirection: 'row', marginTop: spacing.sm, gap: spacing.sm },
  metric: { flex: 1, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, padding: spacing.sm },
  metricLabel: { fontSize: 9, letterSpacing: 1, color: colors.mutedForeground, fontFamily: fonts.sansMedium, textTransform: 'uppercase' },
  metricValue: { marginTop: 4, fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.foreground },
  progressTrack: { height: 3, backgroundColor: colors.border, borderRadius: 2, marginTop: spacing.sm, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 2 },
  progressLabel: { marginTop: 6, fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
});
