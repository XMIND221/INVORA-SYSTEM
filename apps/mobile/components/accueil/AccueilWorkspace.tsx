import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef } from 'react';
import { Animated, Platform, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AccueilHeader } from '@/components/accueil/AccueilHeader';
import { InvoraFineScrollView } from '@/components/ux/InvoraFineScrollView';
import { AccueilHomeSkeleton } from '@/components/accueil/AccueilHomeSkeleton';
import { CachedCoverImage } from '@/components/media/CachedCoverImage';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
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
import { colors, fonts, gradients, radius, shadows, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { CtaButton } from '@/components/ux/CtaButton';
import { FadingRule } from '@/components/ux/FadingRule';
import { Kpi } from '@/components/ux/Kpi';
import { SurfaceCard } from '@/components/ux/SurfaceCard';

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

function timeAgoLabel(iso: string): string {
  const diff = Date.now() - Date.parse(iso);
  if (Number.isNaN(diff)) return '';
  const min = Math.floor(diff / 60_000);
  if (min < 1) return "à l'instant";
  if (min < 60) return `il y a ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `il y a ${h} h`;
  const d = Math.floor(h / 24);
  return `il y a ${d} j`;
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
  const creditsUnderCreateLabel = creditsLoading
    ? 'Recharger des crédits'
    : `Recharger · ${formatCredits(credits.remaining)} cr`;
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
    return [featuredEvent.dateLabel, place].filter(Boolean).join(' · ');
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
  const createScale = useRef(new Animated.Value(1)).current;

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

        {/* Créer un événement */}
        <Animated.View style={enterStyle(createAnim)}>
          <Animated.View style={[styles.createCardShadow, { transform: [{ scale: createScale }] }]}>
            <TourTarget id="accueil-create">
            <View style={styles.createBlock}>
              <SectionEyebrow mono style={styles.createEyebrow}>
                Prochaine action
              </SectionEyebrow>
              <Text style={styles.createTitle}>Créer un événement</Text>
              <View style={styles.createActions}>
                <CtaButton
                  label="Créer"
                  onPress={() => void goToCreate()}
                  variant="primary"
                  size="md"
                  style={styles.createCta}
                />
              </View>
              <PressableClean
                onPress={() => router.push('/(tabs)/compte/credits' as never)}
                pressedOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel={creditsUnderCreateLabel}
                style={styles.creditsLink}
              >
                <Text style={styles.creditsLinkTxt}>{creditsUnderCreateLabel}</Text>
                <InvoraIcon name="chevron-forward" size={12} color={colors.accentText} />
              </PressableClean>
            </View>
            </TourTarget>
          </Animated.View>
        </Animated.View>

        {/* Mes événements */}
        <Animated.View style={enterStyle(heroAnim)}>
          <View style={styles.sectionRow}>
            <SectionEyebrow mono>Mes événements</SectionEyebrow>
            <PressableClean
              style={styles.seeAll}
              onPress={() => router.push('/(tabs)/evenements' as never)}
              pressedOpacity={0.7}
            >
              <Text style={styles.seeAllText}>Tout voir</Text>
              <InvoraIcon name="chevron-forward" size={13} color={colors.accentText} />
            </PressableClean>
          </View>

          {featuredEvent ? (
            <PressableClean
              style={styles.heroShell}
              onPress={() => router.push('/(tabs)/evenements' as never)}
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
                  recyclingKey={featuredEvent.id}
                  priority="high"
                />
                <LinearGradient
                  colors={['rgba(12,10,9,0.08)', 'transparent', 'rgba(12,10,9,0.88)']}
                  locations={[0, 0.4, 1]}
                  style={StyleSheet.absoluteFill}
                  pointerEvents="none"
                />
                <View style={styles.heroTopRow}>
                  <View style={styles.heroBadge}>
                    <Text style={styles.heroBadgeTxt}>
                      {accueilStatusLabel(featuredEvent.status)}
                    </Text>
                  </View>
                </View>
                <View style={styles.heroBottom}>
                  <Text style={styles.heroTitle} numberOfLines={2}>
                    {featuredEvent.title}
                  </Text>
                  {heroMeta ? (
                    <Text style={styles.heroLocation} numberOfLines={1}>
                      {heroMeta}
                    </Text>
                  ) : null}
                </View>
              </View>
            </PressableClean>
          ) : (
            <View style={styles.heroEmpty}>
              <Text style={styles.heroEmptyText}>Aucun événement pour l'instant.</Text>
            </View>
          )}
        </Animated.View>

        {/* Chiffres-clés réels */}
        <Animated.View style={[styles.statsRow, enterStyle(statsAnim)]}>
          <Kpi label="Événements" value={String(eventCount).padStart(2, '0')} />
          <Kpi label="Invités" value={invitedTotal} featured />
          <Kpi label="À finaliser" value={String(draftCount).padStart(2, '0')} />
        </Animated.View>

        {/* Activité récente — dérivée des vraies métriques événements */}
        {activity.length > 0 ? (
          <Animated.View style={enterStyle(activityAnim)}>
            <SectionEyebrow mono style={styles.sectionRow}>
              Activité récente
            </SectionEyebrow>
            <SurfaceCard flat style={styles.activityList}>
              {activity.map((item, index) => {
                const icon = activityIcon(item.id);
                return (
                  <View key={item.id}>
                    <View style={styles.activityRow}>
                      <View style={[styles.activityIcon, { backgroundColor: `${icon.tint}1F` }]}>
                        <InvoraIcon name={icon.name} size={15} color={icon.tint} />
                      </View>
                      <View style={styles.activityBody}>
                        <Text style={styles.activityTitle} numberOfLines={1}>
                          {item.label}
                        </Text>
                        <Text style={styles.activityTime}>{timeAgoLabel(item.at)}</Text>
                      </View>
                      <InvoraIcon name="chevron-forward" size={14} color={colors.textMuted} />
                    </View>
                    {index < activity.length - 1 ? <FadingRule /> : null}
                  </View>
                );
              })}
            </SurfaceCard>
          </Animated.View>
        ) : null}

      </InvoraFineScrollView>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  root: { flex: 1, backgroundColor: 'transparent' },
  scroll: { flex: 1 },
  body: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: 96,
    gap: spacing.md,
    justifyContent: 'flex-start',
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  seeAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAllText: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.accentText,
  },
  heroShell: {
    borderRadius: radius.lg,
    ...shadows.e2,
  },
  heroCard: {
    height: 200,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: '#0C0A09',
  },
  heroCover: { ...StyleSheet.absoluteFillObject },
  heroTopRow: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
  },
  heroBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  heroBadgeTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.92)',
  },
  heroBottom: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
    gap: 4,
  },
  heroTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: -0.3,
    color: '#FFFFFF',
  },
  heroLocation: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: 'rgba(255,255,255,0.78)',
  },
  heroEmpty: {
    height: 140,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEmptyText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.cardGap,
  },
  createCardShadow: {},
  createBlock: {
    gap: 4,
  },
  createEyebrow: {
    marginBottom: 2,
  },
  createTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.1,
    color: colors.textPrimary,
  },
  createActions: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  createCta: {
    alignSelf: 'stretch',
  },
  creditsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    flexShrink: 1,
    minWidth: 0,
    paddingVertical: 6,
    paddingHorizontal: 2,
  },
  creditsLinkTxt: {
    flexShrink: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.accentText,
  },
  activityList: {
    padding: 0,
    overflow: 'hidden',
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
    minHeight: 48,
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityBody: { flex: 1, minWidth: 0, gap: 1 },
  activityTitle: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textPrimary,
  },
  activityTime: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.textMuted,
  },
}));
