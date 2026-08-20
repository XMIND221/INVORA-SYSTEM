import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef } from 'react';
import { Animated, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AccueilHeader } from '@/components/accueil/AccueilHeader';
import { AccueilHomeSkeleton } from '@/components/accueil/AccueilHomeSkeleton';
import { CachedCoverImage } from '@/components/media/CachedCoverImage';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { useAuth } from '@/contexts/AuthContext';
import { useCreateExperience } from '@/hooks/useCreateExperience';
import { useOrganizerEvents } from '@/hooks/useOrganizerEvents';
import { useUniversalProfile } from '@/hooks/useUniversalProfile';
import {
  accueilStatusLabel,
  buildAccueilActivity,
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
import { Badge } from '@/components/ux/Badge';
import { CtaButton } from '@/components/ux/CtaButton';
import { FadingRule } from '@/components/ux/FadingRule';
import { Kpi } from '@/components/ux/Kpi';
import { SurfaceCard } from '@/components/ux/SurfaceCard';

function firstNameFrom(fullName: string | undefined, email: string | undefined): string {
  if (fullName?.trim()) return fullName.trim().split(/\s+/)[0]!;
  return email?.split('@')[0] ?? 'Organisateur';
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
  const { data: events, isLoading, isRefetching, refetch } = useOrganizerEvents();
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

  const headerAnim = useRef(new Animated.Value(0)).current;
  const heroAnim = useRef(new Animated.Value(0)).current;
  const statsAnim = useRef(new Animated.Value(0)).current;
  const createAnim = useRef(new Animated.Value(0)).current;
  const activityAnim = useRef(new Animated.Value(0)).current;
  const heroScale = useRef(new Animated.Value(1)).current;
  const createScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isLoading) return;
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

  const pressScale = (value: Animated.Value) => ({
    onPressIn: () => Animated.spring(value, { toValue: 0.96, useNativeDriver: true, speed: 40, bounciness: 6 }).start(),
    onPressOut: () => Animated.spring(value, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 8 }).start(),
  });

  const displayName =
    identity?.fullName ??
    profile?.full_name ??
    user?.user_metadata?.full_name ??
    user?.email?.split('@')[0] ??
    'Organisateur';
  const firstName = firstNameFrom(displayName, user?.email);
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
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
        bounces
        alwaysBounceVertical
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={onRefresh} />}
      >
        <Animated.View style={enterStyle(headerAnim)}>
          <AccueilHeader firstName={firstName} subtitle={subtitle} />
          <PressableClean
            style={styles.vitrineLink}
            onPress={() => router.push('/(tabs)/explorer' as never)}
            pressedOpacity={0.88}
            accessibilityRole="button"
            accessibilityLabel="Voir la vitrine"
          >
            <InvoraIcon name="compass" size={16} color={colors.accentText} />
            <Text style={styles.vitrineLinkTxt}>Voir la vitrine</Text>
            <InvoraIcon name="chevron-forward" size={13} color={colors.accentText} />
          </PressableClean>
        </Animated.View>

        {/* Créer une expérience — au-dessus de Mes événements */}
        <Animated.View style={enterStyle(createAnim)}>
          <SectionHeader
            eyebrow="Prochaine action"
            title="Créer une expérience"
            titleVariant="braise"
            monoEyebrow
            style={styles.sectionRow}
            action={<InvoraIcon name="sparkles" size={16} color={colors.textMuted} />}
          />
          <Animated.View style={[styles.createCardShadow, { transform: [{ scale: createScale }] }]}>
            <TourTarget id="accueil-create">
            <SurfaceCard elevated hairline style={styles.createCard}>
              <View style={styles.createTopRow}>
                <Text style={styles.createTitle}>
                  Donnez une forme précise à votre prochain moment.
                </Text>
                <PressableClean
                  style={styles.createIconBtn}
                  onPress={() => void goToCreate()}
                  pressedOpacity={0.85}
                  {...pressScale(createScale)}
                >
                  <InvoraIcon name="add" size={18} color={colors.accentText} />
                </PressableClean>
              </View>
              <Text style={styles.createHint}>
                Lieu, invités, équipe et déroulé réunis au même endroit.
              </Text>
              <CtaButton
                label="Commencer"
                onPress={() => void goToCreate()}
                variant="primary"
                size="md"
                style={styles.createCta}
              />
            </SurfaceCard>
            </TourTarget>
          </Animated.View>
        </Animated.View>

        {/* Mes événements — carte héros avec le prochain événement réel */}
        <Animated.View style={enterStyle(heroAnim)}>
          <SectionHeader
            eyebrow="À l'affiche"
            title="Mes événements"
            titleVariant="braise"
            monoEyebrow
            style={styles.sectionRow}
            action={
              <PressableClean
                style={styles.seeAll}
                onPress={() => router.push('/(tabs)/evenements' as never)}
                pressedOpacity={0.7}
              >
                <Text style={styles.seeAllText}>Tout voir</Text>
                <InvoraIcon name="chevron-forward" size={13} color={colors.accentText} />
              </PressableClean>
            }
          />

          {featuredEvent ? (
            <Animated.View style={[styles.heroCardShadow, { transform: [{ scale: heroScale }] }]}>
              <PressableClean
                style={styles.heroCard}
                onPress={() => router.push('/(tabs)/evenements' as never)}
                pressedOpacity={0.96}
                {...pressScale(heroScale)}
              >
                <CachedCoverImage
                  uri={heroCoverUri}
                  source={heroCoverSource}
                  packModule={heroPackModule}
                  style={styles.heroCover}
                  placeholderColors={gradients.hero}
                  recyclingKey={featuredEvent.id}
                  priority="high"
                />
                <LinearGradient
                  colors={[...gradients.heroScrim]}
                  locations={[0, 0.48, 0.96]}
                  style={StyleSheet.absoluteFill}
                  pointerEvents="none"
                />
                <View style={styles.heroTopRow}>
                  <Badge
                    label={accueilStatusLabel(featuredEvent.status)}
                    tone={featuredEvent.status === 'published' ? 'pro' : 'warning'}
                  />
                </View>
                <View style={styles.heroBottom}>
                  <Text style={styles.heroMeta} numberOfLines={1}>
                    {featuredEvent.dateLabel || '—'}
                  </Text>
                  <Text style={styles.heroTitle} numberOfLines={1}>
                    {featuredEvent.title}
                  </Text>
                  {featuredEvent.locationAddress ? (
                    <Text style={styles.heroLocation} numberOfLines={1}>
                      {featuredEvent.locationAddress}
                    </Text>
                  ) : null}
                </View>
              </PressableClean>
            </Animated.View>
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
            <SectionHeader
              eyebrow="Les derniers signaux"
              title="Activité récente"
              titleVariant="braise"
              monoEyebrow
              style={styles.sectionRow}
            />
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

      </ScrollView>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  root: { flex: 1, backgroundColor: 'transparent' },
  scroll: { flex: 1 },
  body: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.lg,
    justifyContent: 'flex-start',
  },
  sectionRow: {
    marginBottom: spacing.sm,
  },
  vitrineLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
    alignSelf: 'flex-start',
  },
  vitrineLinkTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.accentText,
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
  heroCardShadow: {
    borderTopLeftRadius: radius.arch.topLeft,
    borderTopRightRadius: radius.arch.topRight,
    borderBottomLeftRadius: radius.arch.bottomLeft,
    borderBottomRightRadius: radius.arch.bottomRight,
    ...shadows.e2,
  },
  heroCard: {
    height: 220,
    borderTopLeftRadius: radius.arch.topLeft,
    borderTopRightRadius: radius.arch.topRight,
    borderBottomLeftRadius: radius.arch.bottomLeft,
    borderBottomRightRadius: radius.arch.bottomRight,
    overflow: 'hidden',
    justifyContent: 'space-between',
    padding: spacing.md,
    backgroundColor: colors.surface,
  },
  heroCover: { ...StyleSheet.absoluteFillObject },
  heroTopRow: { flexDirection: 'row' },
  heroBottom: { gap: 2 },
  heroMeta: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.textPrimary,
    opacity: 0.8,
  },
  heroTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -0.4,
    color: colors.textPrimary,
  },
  heroLocation: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textSecondary,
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
  createCard: {
    gap: 6,
  },
  createTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  createTitle: {
    flex: 1,
    fontFamily: fonts.displaySemiBold,
    fontSize: 18,
    lineHeight: 23,
    letterSpacing: -0.1,
    color: colors.textPrimary,
  },
  createIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSubtle,
  },
  createHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  createCta: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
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
    paddingVertical: spacing.sm + 2,
    minHeight: 52,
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
