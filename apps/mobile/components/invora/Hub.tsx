import { Link, useRouter, type Href } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, fonts,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { MockEvent } from '@/lib/invora-mock';
import { INVITER_DISTRIBUTION_ROUTE } from '@/lib/mes-acces-routes';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIon } from './IconSymbol';
import { MotherCardPreview } from './MotherCardPreview';
import { GlassPanel, IconWell, StatBadge } from './Primitives';

export function CinematicEventHero({ event }: { event: MockEvent }) {
  useTheme();
  return (
    <View style={styles.heroPad}>
      <MotherCardPreview event={event} size="md" />
    </View>
  );
}

export function SmartHubPanel({ event }: { event: MockEvent }) {
  useTheme();
  const router = useRouter();
  const isInviter = event.universe === 'inviter';
  const value = isInviter ? (event.claimed ?? 0) : (event.ticketsSold ?? 0);
  const max = isInviter ? (event.totalAccess ?? 1) : 200;
  const pct = Math.min(100, Math.round((value / max) * 100));
  const mission = isInviter ? 'Partagez votre Mother Card' : 'Ouvrez votre billetterie au public';
  const cta = isInviter ? 'Distribution' : 'Gérer mes billets';
  const ctaHref: Href = isInviter
    ? `/(tabs)/evenements/${event.id}/${INVITER_DISTRIBUTION_ROUTE}`
    : `/(tabs)/evenements/${event.id}/billets`;

  return (
    <View style={styles.heroPad}>
      <GlassPanel>
        <View style={styles.missionEyebrow}>
          <InvoraIon name="sparkles" size={12} color="rgba(255,255,255,0.6)" />
          <Text style={styles.eyebrow}>Prochaine action</Text>
        </View>
        <Text style={styles.mission}>{mission}</Text>
        <View style={styles.progressMeta}>
          <Text style={styles.progressLabel}>{isInviter ? 'Accès réclamés' : 'Billets vendus'}</Text>
          <Text style={styles.progressLabel}>
            {value} / {max}
          </Text>
        </View>
        <View style={styles.progressTrack}>
          <LinearGradient
            colors={isInviter ? ['#E8C547', '#C9A227'] : ['#6B8EFF', '#3B82F6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.progressFill, { width: `${pct}%` }]}
          />
        </View>
        <View style={styles.ctaWrap}>
          <CtaButton
            label={cta}
            onPress={() => router.push(ctaHref)}
            variant="universe"
            universe={isInviter ? 'inviter' : 'vendre'}
          />
        </View>
      </GlassPanel>
    </View>
  );
}

export function HubThreeDoors({ event }: { event: MockEvent }) {
  useTheme();
  const isInviter = event.universe === 'inviter';
  const doors = [
    {
      title: 'Préparer',
      subtitle: isInviter ? 'Accès, invités, équipe' : 'Billets, équipe, supports',
      stat: isInviter ? `${event.totalAccess ?? 0}` : `${event.ticketTypes ?? 0}`,
      statLabel: isInviter ? 'accès' : 'types billets',
      icon: 'send' as const,
      href: `/(tabs)/evenements/${event.id}/preparer` as Href,
    },
    {
      title: 'Distribution',
      subtitle: isInviter ? 'Invités, accès, badges équipe' : 'Studio, supports, vente',
      stat: isInviter ? `${event.claimed ?? 0}` : `${event.ticketsSold ?? 0}`,
      statLabel: isInviter ? 'réclamés' : 'ventes',
      icon: 'megaphone' as const,
      href: isInviter
        ? (`/(tabs)/evenements/${event.id}/${INVITER_DISTRIBUTION_ROUTE}` as Href)
        : (`/(tabs)/evenements/${event.id}/studio` as Href),
    },
    {
      title: 'Jour J',
      subtitle: isInviter ? 'Scanner, entrées, live' : 'Scanner, ventes, live',
      stat: `${event.scansToday ?? 0}`,
      statLabel: 'scans',
      icon: 'radio' as const,
      href: `/(tabs)/evenements/${event.id}/jour-j` as Href,
    },
  ];

  return (
    <View style={styles.doorsSection}>
      <View style={styles.doorsHeader}>
        <Text style={styles.doorsTitle}>Les 3 portes</Text>
        <Text style={styles.doorsHint}>Glissez ←</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.doorsScroll}
        snapToInterval={300}
        decelerationRate="fast"
      >
        {doors.map((d) => (
          <Link key={d.title} href={d.href} asChild>
            <Pressable style={styles.doorCard}>
              <LinearGradient
                colors={
                  isInviter
                    ? ['rgba(212,175,55,0.1)', colors.card]
                    : ['rgba(59,130,246,0.1)', colors.card]
                }
                style={StyleSheet.absoluteFillObject}
              />
              <IconWell icon={d.icon} universe={event.universe} />
              <Text style={styles.doorTitle}>{d.title}</Text>
              <Text style={styles.doorSub}>{d.subtitle}</Text>
              <View style={styles.doorFooter}>
                <StatBadge value={d.stat} label={d.statLabel} accent={event.universe} />
                <InvoraIon name="arrowUp" size={20} color={colors.mutedForeground} />
              </View>
            </Pressable>
          </Link>
        ))}
      </ScrollView>
    </View>
  );
}

export function TrustActivityStrip({ event }: { event: MockEvent }) {
  useTheme();
  if (event.phase !== 'jour-j') return null;
  return (
    <View style={styles.heroPad}>
      <Link href={`/(tabs)/evenements/${event.id}/activite` as Href} asChild>
        <Pressable style={styles.trustStrip}>
          <View style={styles.trustIcon}>
            <InvoraIon name="scan" size={16} color={colors.success} />
          </View>
          <View style={styles.trustText}>
            <Text style={styles.trustTitle} numberOfLines={1}>
              En direct · {event.scansToday} scans aujourd'hui
            </Text>
            <Text style={styles.trustSub} numberOfLines={1}>
              Dernier scan il y a 2 min
            </Text>
          </View>
          <InvoraIon name="chevronRight" size={16} color={colors.mutedForeground} />
        </Pressable>
      </Link>
    </View>
  );
}

const PAD = 20;
const CARD_W = 290;

const styles = createThemedStyles(() => ({
  heroPad: { paddingHorizontal: PAD, paddingTop: 16 },
  missionEyebrow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyebrow: {
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.6)',
  },
  mission: {
    marginTop: 8,
    fontFamily: fonts.serifItalic,
    fontSize: 20,
    lineHeight: 26,
    color: colors.foreground,
    fontStyle: 'italic',
  },
  progressMeta: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressLabel: { fontSize: 11, color: 'rgba(255,255,255,0.7)' },
  progressTrack: {
    marginTop: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 999 },
  ctaWrap: { marginTop: 16 },
  doorsSection: { paddingTop: 24 },
  doorsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: PAD,
  },
  doorsTitle: {
    fontFamily: fonts.serifItalic,
    fontSize: 18,
    color: colors.foreground,
    fontStyle: 'italic',
  },
  doorsHint: { fontSize: 11, color: colors.mutedForeground },
  doorsScroll: {
    paddingHorizontal: PAD,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 12,
  },
  doorCard: {
    width: CARD_W,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    padding: 20,
    overflow: 'hidden',
  },
  doorTitle: {
    marginTop: 16,
    fontFamily: fonts.serifItalic,
    fontSize: 20,
    color: colors.foreground,
    fontStyle: 'italic',
  },
  doorSub: { marginTop: 4, fontSize: 12, color: colors.mutedForeground },
  doorFooter: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  trustStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(59,130,246,0.3)',
    backgroundColor: 'rgba(40,40,48,0.6)',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  trustIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(34,197,94,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trustText: { flex: 1, minWidth: 0 },
  trustTitle: { fontSize: 13, fontWeight: '600', color: colors.foreground },
  trustSub: { fontSize: 11, color: colors.mutedForeground, marginTop: 2 },
}));
