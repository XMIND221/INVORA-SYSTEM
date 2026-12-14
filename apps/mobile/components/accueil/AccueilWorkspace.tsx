import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef } from 'react';
import { Animated, Platform, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AccueilHeader } from '@/components/accueil/AccueilHeader';
import { InvoraFineScrollView } from '@/components/ux/InvoraFineScrollView';
import { AccueilHomeSkeleton } from '@/components/accueil/AccueilHomeSkeleton';
import { CachedCoverImage } from '@/components/media/CachedCoverImage';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useAuth } from '@/contexts/AuthContext';
import { useCreateExperience } from '@/hooks/useCreateExperience';
import { useInvoraCredits } from '@/hooks/useInvoraCredits';
import { useOrganizerEvents } from '@/hooks/useOrganizerEvents';
import { useUniversalProfile } from '@/hooks/useUniversalProfile';
import { formatCredits } from '@/lib/invora-credits';
import {
  accueilStatusLabel,
  buildAccueilActivity,
  filterInviterEvents,
  pickDynamicMessage,
  primaryEventForShortcuts,
  type AccueilActivityItem,
} from '@/lib/accueil-home';
import {
  listCoverPackModule,
  listCoverSourceSync,
} from '@/lib/perf/list-cover-source';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import type { OrganizerEventListItem } from '@/services/events.service';
import { TourTarget } from '@/lib/guided-tour-targets';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { colors, fonts, gradients, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { CtaButton } from '@/components/ux/CtaButton';
import { CardBrandWatermark } from '@/components/ux/CardBrandWatermark';

function greetingFirstName(parts: {
  fullName?: string | null;
  publicName?: string | null;
  email?: string | null;
}): string {
  const emailLocal = parts.email?.split('@')[0]?.trim().toLowerCase() ?? '';
  for (const raw of [parts.fullName, parts.publicName]) {
    const text = raw?.trim();
    if (!text) continue;
    if (emailLocal && text.toLowerCase() === emailLocal) continue;
    return text.split(/\s+/)[0]!;
  }
  return 'INVORA';
}

function activityIcon(id: string): { name: 'ticket' | 'checkmark-circle' | 'sparkles'; tint: string } {
  if (id.endsWith('-sent')) return { name: 'ticket', tint: colors.success };
  if (id.endsWith('-claimed')) return { name: 'checkmark-circle', tint: colors.accent };
  if (id.endsWith('-scans')) return { name: 'ticket', tint: colors.accent };
  return { name: 'sparkles', tint: colors.gold };
}

export function AccueilWorkspace() {
  useTheme();
  const router = useRouter();
  const { user, profile } = useAuth();
  const { goToCreate } = useCreateExperience();
  const { data: rawEvents, isLoading, isRefetching, refetch } = useOrganizerEvents();
  const events = useMemo(() => filterInviterEvents(rawEvents ?? []), [rawEvents]);
  const { balance: credits, isLoading: creditsLoading } = useInvoraCredits();
  const { profile: identity } = useUniversalProfile(user?.id, {
    fullName: profile?.full_name,
    email: profile?.email ?? user?.email,
  });

  const subtitle = useMemo(() => pickDynamicMessage(events ?? []), [events]);
  const featuredEvent = useMemo<OrganizerEventListItem | null>(
    () => primaryEventForShortcuts(events ?? []),
    [events],
  );
  const heroCoverUri = useMemo(
    () => resolveEventCoverUri(featuredEvent?.coverUrl),
    [featuredEvent],
  );
  const heroCoverSource = useMemo(
    () => (featuredEvent ? listCoverSourceSync(featuredEvent) : null),
    [featuredEvent],
  );
  const heroPackModule = useMemo(
    () => (featuredEvent ? listCoverPackModule(featuredEvent) : null),
    [featuredEvent],
  );
  const heroMeta = useMemo(() => {
    if (!featuredEvent) return '';
    const place =
      featuredEvent.locationAddress?.trim() ||
      featuredEvent.location?.split(',')[0]?.trim() ||
      '';
    // Un lieu vide est parfois stocké « — » : on ne l'affiche pas (« 09 JANV. · — »).
    return [featuredEvent.dateLabel, place]
      .filter((part) => Boolean(part) && part !== '—' && part !== '-')
      .join(' · ');
  }, [featuredEvent]);
  const invitedTotal = useMemo(
    () => (events ?? []).reduce((sum, e) => sum + (e.metrics?.accesses ?? 0), 0),
    [events],
  );
  const draftCount = useMemo(
    () => (events ?? []).filter((e) => e.status === 'draft').length,
    [events],
  );
  const activity = useMemo<AccueilActivityItem[]>(
    () => buildAccueilActivity(events ?? [], 4),
    [events],
  );

  const webEnter = Platform.OS === 'web' ? 1 : 0;
  const headerAnim = useRef(new Animated.Value(webEnter)).current;
  const heroAnim = useRef(new Animated.Value(webEnter)).current;
  const statsAnim = useRef(new Animated.Value(webEnter)).current;
  const createAnim = useRef(new Animated.Value(webEnter)).current;
  const activityAnim = useRef(new Animated.Value(webEnter)).current;

  useEffect(() => {
    if (isLoading) return;
    if (Platform.OS === 'web') {
      for (const v of [headerAnim, heroAnim, statsAnim, createAnim, activityAnim]) {
        v.setValue(1);
      }
      return;
    }
    for (const v of [headerAnim, heroAnim, statsAnim, createAnim, activityAnim]) {
      v.setValue(0);
    }
    Animated.stagger(100, [
      Animated.spring(headerAnim, { toValue: 1, useNativeDriver: true, speed: 12, bounciness: 6 }),
      Animated.spring(heroAnim, { toValue: 1, useNativeDriver: true, speed: 12, bounciness: 6 }),
      Animated.spring(statsAnim, { toValue: 1, useNativeDriver: true, speed: 12, bounciness: 6 }),
      Animated.spring(createAnim, { toValue: 1, useNativeDriver: true, speed: 12, bounciness: 6 }),
      Animated.spring(activityAnim, { toValue: 1, useNativeDriver: true, speed: 12, bounciness: 6 }),
    ]).start();
  }, [isLoading, headerAnim, heroAnim, statsAnim, createAnim, activityAnim]);

  const enterStyle = (value: Animated.Value) => ({
    opacity: value,
    transform: [
      { translateY: value.interpolate({ inputRange: [0, 1], outputRange: [22, 0] }) },
      { scale: value.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) },
    ],
  });

  const firstName = greetingFirstName({
    fullName:
      identity?.fullName ??
      profile?.full_name ??
      (typeof user?.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : null),
    publicName: identity?.publicName,
    email: user?.email,
  });
  const eventCount = events?.length ?? 0;

  const onRefresh = () => {
    void refetch();
  };

  if (isLoading) {
    return (
      <View style={styles.root}>
        <AccueilHomeSkeleton />
      </View>
    );
  }

  const featured = featuredEvent;
  const fSent = featured?.analytics.invitationsSent ?? 0;
  const fClaimed = featured?.analytics.invitationsAccepted ?? 0;
  const fScans = featured?.analytics.scansDone ?? 0;
  const fMax = featured?.metrics.accessesMax ?? 0;
  const countdown = daysUntil(featured?.startsAt ?? null);
  const claimedTotal = (events ?? []).reduce((sum, e) => sum + (e.analytics.invitationsAccepted ?? 0), 0);
  const openRate = invitedTotal > 0 ? Math.round((claimedTotal / invitedTotal) * 100) : 0;
  const others = (events ?? []).filter((e) => e.id !== featured?.id).slice(0, 8);
  const openEvent = (id: string) => router.push(`/(tabs)/evenements/${id}` as never);

  return (
    <View style={styles.root}>
      <InvoraFineScrollView
        style={styles.scroll}
        contentContainerStyle={styles.body}
        bounces
        alwaysBounceVertical
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={onRefresh} />}
      >
        <Animated.View style={enterStyle(headerAnim)}>
          <AccueilHeader firstName={firstName} subtitle={subtitle} />
        </Animated.View>

        {/* ── Créer : la valeur INVORA ─────────────────────────── */}
        <Animated.View style={enterStyle(heroAnim)}>
          <TourTarget id="accueil-create">
            <View style={styles.create}>
              <LinearGradient
                colors={['rgba(124,104,156,0.22)', 'rgba(124,104,156,0)']}
                start={{ x: 1, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={StyleSheet.absoluteFill}
                pointerEvents="none"
              />
              <CardBrandWatermark />
              <Text style={styles.createKicker}>CRÉER</Text>
              <Text style={styles.createTitle}>Un nouvel événement, de l’invitation à l’entrée.</Text>
              <View style={styles.features}>
                <Feature icon="logo-whatsapp" text="Invitations envoyées sur WhatsApp" />
                <Feature icon="qr-code" text="QR code unique et sécurisé par invité" />
                <Feature icon="scan" text="Contrôle des entrées le jour J" />
              </View>
              <CtaButton
                label="Créer un événement"
                icon={<InvoraIcon name="add" size={16} color={colors.textOnAccent} />}
                onPress={() => void goToCreate()}
                variant="braise"
                size="lg"
              />
            </View>
          </TourTarget>
        </Animated.View>

        {/* ── Événement à la une : immersif ─────────────────────── */}
        <Animated.View style={enterStyle(createAnim)}>
          {featured ? (
            <PressableClean
              style={styles.heroShell}
              onPress={() => openEvent(featured.id)}
              accessibilityRole="button"
              accessibilityLabel={`Ouvrir ${featured.title}`}
              pressedOpacity={0.96}
            >
              <View style={styles.heroCard}>
                <CachedCoverImage
                  uri={heroCoverUri}
                  source={heroCoverSource}
                  packModule={heroPackModule}
                  style={styles.heroCover}
                  contentFit="cover"
                  placeholderColors={gradients.hero}
                  recyclingKey={featured.id}
                  priority="high"
                />
                <LinearGradient
                  colors={['rgba(11,14,19,0.15)', 'rgba(11,14,19,0.35)', 'rgba(11,14,19,0.96)']}
                  locations={[0, 0.4, 1]}
                  style={StyleSheet.absoluteFill}
                  pointerEvents="none"
                />
                <View style={styles.heroTopRow}>
                  <View style={styles.pill}>
                    <View style={[styles.pillDot, featured.status === 'draft' && styles.pillDotDraft]} />
                    <Text style={styles.pillTxt}>{accueilStatusLabel(featured.status).toUpperCase()}</Text>
                  </View>
                  {countdown ? (
                    <View style={styles.countdown}>
                      <Text style={styles.countdownBig}>{countdown}</Text>
                    </View>
                  ) : null}
                </View>
                <View style={styles.heroBottom}>
                  <Text style={styles.heroKicker}>À LA UNE</Text>
                  <Text style={styles.heroTitle} numberOfLines={2}>
                    {featured.title}
                  </Text>
                  {heroMeta ? (
                    <Text style={styles.heroLocation} numberOfLines={1}>
                      {heroMeta}
                    </Text>
                  ) : null}
                  <View style={styles.heroStats}>
                    <HeroStat value={fMax > 0 ? `${String(fSent)}/${String(fMax)}` : String(fSent)} label="Invités" />
                    <View style={styles.heroDivider} />
                    <HeroStat value={String(fClaimed)} label="Ouvertes" />
                    <View style={styles.heroDivider} />
                    <HeroStat value={String(fScans)} label="Entrées" />
                    <View style={styles.heroGo}>
                      <InvoraIcon name="arrow-forward" size={16} color="#0B0E13" />
                    </View>
                  </View>
                </View>
              </View>
            </PressableClean>
          ) : (
            <View style={styles.emptyHero}>
              <CardBrandWatermark />
              <Text style={styles.emptyKicker}>BIENVENUE SUR INVORA</Text>
              <Text style={styles.emptyTitle}>Votre premier événement, en quelques minutes.</Text>
              <Text style={styles.emptyText}>
                Invitations officielles sur WhatsApp, QR code unique par invité, contrôle des entrées le jour J.
              </Text>
            </View>
          )}
        </Animated.View>

        {/* ── Vos chiffres ─────────────────────────────────────── */}
        <Animated.View style={enterStyle(statsAnim)}>
          <View style={styles.statsGrid}>
            <StatTile icon="calendar" value={String(eventCount)} label="Événements" sub={draftCount > 0 ? `${String(draftCount)} à finaliser` : 'tous prêts'} />
            <StatTile icon="people" value={String(invitedTotal)} label="Invitations envoyées" sub="tous événements" accent />
            <StatTile icon="mail-open" value={`${String(openRate)} %`} label="Taux d’ouverture" sub={`${String(claimedTotal)} cartes ouvertes`} />
            <StatTile
              icon="wallet"
              value={creditsLoading ? '—' : formatCredits(credits.remaining)}
              label="Crédits"
              sub="Recharger ›"
              onPress={() => router.push('/(tabs)/compte/credits' as never)}
            />
          </View>
        </Animated.View>

        {/* ── Autres événements : carrousel ────────────────────── */}
        {others.length > 0 ? (
          <Animated.View style={enterStyle(activityAnim)}>
            <View style={styles.sectionRow}>
              <Text style={styles.sectionTitle}>MES ÉVÉNEMENTS</Text>
              <PressableClean
                style={styles.seeAll}
                onPress={() => router.push('/(tabs)/evenements' as never)}
                pressedOpacity={0.7}
              >
                <Text style={styles.seeAllText}>Tout voir</Text>
                <InvoraIcon name="chevron-forward" size={13} color={colors.accentText} />
              </PressableClean>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carousel}
              style={styles.carouselBleed}
            >
              {others.map((e) => (
                <PressableClean
                  key={e.id}
                  style={styles.mini}
                  onPress={() => openEvent(e.id)}
                  pressedOpacity={0.92}
                  accessibilityRole="button"
                  accessibilityLabel={`Ouvrir ${e.title}`}
                >
                  <CachedCoverImage
                    uri={resolveEventCoverUri(e.coverUrl)}
                    source={listCoverSourceSync(e)}
                    packModule={listCoverPackModule(e)}
                    style={StyleSheet.absoluteFill}
                    contentFit="cover"
                    placeholderColors={gradients.hero}
                    recyclingKey={e.id}
                  />
                  <LinearGradient
                    colors={['transparent', 'rgba(11,14,19,0.92)']}
                    locations={[0.35, 1]}
                    style={StyleSheet.absoluteFill}
                    pointerEvents="none"
                  />
                  <View style={styles.miniBody}>
                    <Text style={styles.miniStatus}>{accueilStatusLabel(e.status).toUpperCase()}</Text>
                    <Text style={styles.miniTitle} numberOfLines={2}>
                      {e.title}
                    </Text>
                    <Text style={styles.miniMeta} numberOfLines={1}>
                      {[e.dateLabel, `${String(e.analytics.invitationsSent ?? 0)} invités`].filter(Boolean).join(' · ')}
                    </Text>
                  </View>
                </PressableClean>
              ))}
            </ScrollView>
          </Animated.View>
        ) : null}

        {/* ── Activité récente (vraies métriques) ──────────────── */}
        {activity.length > 0 ? (
          <Animated.View style={enterStyle(activityAnim)}>
            <Text style={[styles.sectionTitle, styles.sectionGap]}>ACTIVITÉ RÉCENTE</Text>
            <View style={styles.activityList}>
              {activity.map((item, index) => {
                const icon = activityIcon(item.id);
                return (
                  <View
                    key={item.id}
                    style={[styles.activityRow, index === activity.length - 1 && styles.activityRowLast]}
                  >
                    <View style={[styles.activityIcon, { backgroundColor: `${icon.tint}1F` }]}>
                      <InvoraIcon name={icon.name} size={15} color={icon.tint} />
                    </View>
                    <View style={styles.activityBody}>
                      <Text style={styles.activityTitle} numberOfLines={1}>
                        {item.label}
                      </Text>
                      <Text style={styles.activityTime} numberOfLines={1}>
                        {item.eventTitle}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </Animated.View>
        ) : null}
      </InvoraFineScrollView>
    </View>
  );
}

/** « J-27 », « Demain », « Aujourd’hui » — null si passé ou sans date. */
function daysUntil(iso: string | null): string | null {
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

function HeroStat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.heroStat}>
      <Text style={styles.heroStatValue} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.heroStatLabel} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

function StatTile({
  icon,
  value,
  label,
  sub,
  accent,
  onPress,
}: {
  icon: InvoraIconName;
  value: string;
  label: string;
  sub: string;
  accent?: boolean;
  onPress?: () => void;
}) {
  const body = (
    <>
      <View style={[styles.tileIcon, accent && styles.tileIconAccent]}>
        <InvoraIcon name={icon} size={15} color={accent ? colors.textOnAccent : colors.accentText} />
      </View>
      <Text style={styles.tileValue} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.tileLabel} numberOfLines={1}>
        {label}
      </Text>
      <Text style={[styles.tileSub, onPress && styles.tileSubLink]} numberOfLines={1}>
        {sub}
      </Text>
    </>
  );
  return onPress ? (
    <PressableClean style={styles.tile} onPress={onPress} pressedOpacity={0.88} accessibilityRole="button">
      {body}
    </PressableClean>
  ) : (
    <View style={styles.tile}>{body}</View>
  );
}

function Feature({ icon, text }: { icon: InvoraIconName; text: string }) {
  return (
    <View style={styles.feature}>
      <View style={styles.featureIcon}>
        <InvoraIcon name={icon} size={14} color={colors.accent} />
      </View>
      <Text style={styles.featureText}>{text}</Text>
    </View>
  );
}

const ON_DARK = '#FFFFFF';

const styles = createThemedStyles(() => ({
  root: { flex: 1, backgroundColor: 'transparent' },
  scroll: { flex: 1 },
  body: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: 110,
    gap: spacing.lg,
    justifyContent: 'flex-start',
  },

  heroShell: { borderRadius: radius.xl, overflow: 'hidden' },
  heroCard: { height: 400, justifyContent: 'space-between', backgroundColor: '#0B0E13' },
  heroCover: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  heroTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: spacing.md },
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
  pillDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.whatsapp },
  pillDotDraft: { backgroundColor: colors.warning },
  pillTxt: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1.4, color: ON_DARK },
  countdown: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: 'rgba(11,14,19,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  countdownBig: { fontFamily: fonts.displaySemiBold, fontSize: 17, color: ON_DARK },
  heroBottom: { padding: spacing.lg, gap: 6 },
  heroKicker: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 2, color: colors.accent },
  heroTitle: { fontFamily: fonts.displaySemiBold, fontSize: 32, lineHeight: 36, letterSpacing: -0.7, color: ON_DARK },
  heroLocation: { fontFamily: fonts.sans, fontSize: 13, color: 'rgba(255,255,255,0.78)' },
  heroStats: {
    marginTop: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.16)',
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroStat: { flex: 1, minWidth: 0, gap: 1 },
  heroStatValue: { fontFamily: fonts.displaySemiBold, fontSize: 18, color: ON_DARK },
  heroStatLabel: { fontFamily: fonts.sans, fontSize: 10, color: 'rgba(255,255,255,0.6)' },
  heroDivider: { width: 1, alignSelf: 'stretch', marginHorizontal: 8, backgroundColor: 'rgba(255,255,255,0.16)' },
  heroGo: {
    marginLeft: 8,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },

  emptyHero: { overflow: 'hidden', padding: spacing.lg, borderRadius: radius.xl, backgroundColor: colors.surfaceInverse, gap: 8 },
  emptyKicker: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 2, color: colors.accent },
  emptyTitle: { fontFamily: fonts.displaySemiBold, fontSize: 26, lineHeight: 30, color: colors.textOnInverse },
  emptyText: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textOnInverse, opacity: 0.72 },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: {
    width: '47%',
    flexGrow: 1,
    padding: 14,
    gap: 2,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tileIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSubtle,
    marginBottom: 8,
  },
  tileIconAccent: { backgroundColor: colors.accent },
  tileValue: { fontFamily: fonts.displaySemiBold, fontSize: 24, letterSpacing: -0.4, color: colors.textPrimary },
  tileLabel: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textSecondary },
  tileSub: { fontFamily: fonts.sans, fontSize: 11, color: colors.textMuted },
  tileSubLink: { fontFamily: fonts.sansSemiBold, color: colors.accentText },

  create: {
    overflow: 'hidden',
    padding: spacing.lg,
    gap: 12,
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceInverse,
  },
  createKicker: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 2, color: colors.accent },
  createTitle: { fontFamily: fonts.displaySemiBold, fontSize: 22, lineHeight: 27, letterSpacing: -0.3, color: colors.textOnInverse },
  features: { gap: 10, marginVertical: 4 },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  featureIcon: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(124,104,156,0.16)',
  },
  featureText: { flex: 1, fontFamily: fonts.sans, fontSize: 13, color: colors.textOnInverse, opacity: 0.85 },

  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  sectionTitle: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1.8, color: colors.textMuted },
  sectionGap: { marginBottom: 10 },
  seeAll: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  seeAllText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.accentText },
  carouselBleed: { marginHorizontal: -spacing.lg },
  carousel: { paddingHorizontal: spacing.lg, gap: 12 },
  mini: {
    width: 200,
    height: 240,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: '#0B0E13',
    justifyContent: 'flex-end',
  },
  miniBody: { padding: 14, gap: 3 },
  miniStatus: { fontFamily: fonts.monoSemiBold, fontSize: 9, letterSpacing: 1.4, color: colors.accent },
  miniTitle: { fontFamily: fonts.displaySemiBold, fontSize: 17, lineHeight: 21, color: ON_DARK },
  miniMeta: { fontFamily: fonts.sans, fontSize: 11, color: 'rgba(255,255,255,0.7)' },

  activityList: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  activityRowLast: { borderBottomWidth: 0 },
  activityIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  activityBody: { flex: 1, minWidth: 0 },
  activityTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  activityTime: { marginTop: 1, fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted },
}));
