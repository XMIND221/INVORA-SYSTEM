import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { EventOsEmptyHero } from '@/components/eventos/EventOsEmptyHero';
import {
  EventOsHeroGradient,
  EventOsSurfaceCard,
} from '@/components/eventos/EventOsHeroCard';
import { EventOsPageHeader } from '@/components/eventos/EventOsPageHeader';
import { EventOsSectionTitle } from '@/components/eventos/EventOsSectionTitle';
import { EventOsScreen } from '@/components/Screen';
import { PressableClean } from '@/components/PressableClean';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { OfflineState } from '@/components/states/OfflineState';
import { useCreateExperience } from '@/hooks/useCreateExperience';
import { useOrganizerEvents } from '@/hooks/useOrganizerEvents';
import { useWalletWithOfflineFallback } from '@/hooks/useWalletAccesses';
import { useAuth } from '@/contexts/AuthContext';
import { EventMissionProgress } from '@/components/event-hub/EventMissionProgress';
import {
  buildMissionCardContent,
} from '@/lib/card-mission-copy';
import {
  computeMotherCardListSummary,
  pickActiveMotherCard,
} from '@/lib/mother-card-list-summary';
import { openMotherCardHub } from '@/lib/mother-card-hub';
import { formatUniverseLabel } from '@/lib/format-event-status';
import { formatUserError, isOfflineError } from '@/lib/user-error';
import { colors, fonts, gradients, radius, spacing } from '@/constants/theme';

export default function AccueilScreen() {
  const router = useRouter();
  const { profile } = useAuth();
  const { goToCreate, creating } = useCreateExperience();
  const eventsQuery = useOrganizerEvents();
  const wallet = useWalletWithOfflineFallback();

  useFocusEffect(
    useCallback(() => {
      void eventsQuery.refetch();
    }, [eventsQuery.refetch]),
  );

  const events = eventsQuery.data ?? [];
  const activeMotherCard = useMemo(() => pickActiveMotherCard(events), [events]);
  const summary = useMemo(
    () => (activeMotherCard ? computeMotherCardListSummary(activeMotherCard) : null),
    [activeMotherCard],
  );
  const firstName = profile?.full_name?.split(' ')[0];
  const greeting = firstName ?? 'Bonjour';
  const accent = activeMotherCard?.universe === 'inviter' ? colors.gold : colors.accent;
  const recentAccess = (wallet.data ?? []).slice(0, 4);

  const alerts = useMemo(() => {
    if (!activeMotherCard || !summary) return [];
    const items: { id: string; title: string; hint: string; level: 'warning' | 'info' }[] = [];
    if (summary.lifecyclePhase === 'draft') {
      items.push({
        id: 'publish',
        title: 'Mother Card non publiée',
        hint: summary.nextActionLabel,
        level: 'warning',
      });
    }
    if (summary.lifecyclePhase === 'preparation' && summary.readinessScore < 60) {
      items.push({
        id: 'readiness',
        title: 'Préparation incomplète',
        hint: summary.currentStepLabel,
        level: 'info',
      });
    }
    return items;
  }, [activeMotherCard, summary]);

  if (eventsQuery.isLoading) {
    return (
      <EventOsScreen>
        <LoadingState skeleton count={1} />
      </EventOsScreen>
    );
  }

  if (eventsQuery.isError) {
    return (
      <EventOsScreen>
        {isOfflineError(eventsQuery.error) ? (
          <OfflineState onRetry={() => void eventsQuery.refetch()} />
        ) : (
          <ErrorState
            message={formatUserError(eventsQuery.error, 'events')}
            onRetry={() => void eventsQuery.refetch()}
          />
        )}
      </EventOsScreen>
    );
  }

  if (!activeMotherCard || !summary) {
    return (
      <EventOsScreen>
        <EventOsPageHeader eyebrow="Bonjour" title={greeting} />
        <EventOsEmptyHero onCreate={() => void goToCreate()} creating={creating} />
      </EventOsScreen>
    );
  }

  const city = activeMotherCard.location?.split(',')[0]?.trim() || activeMotherCard.location;
  const isInviter = activeMotherCard.universe === 'inviter';
  const mission = buildMissionCardContent(activeMotherCard, summary);

  return (
    <EventOsScreen>
      <EventOsPageHeader eyebrow="Bonjour" title={greeting} />

      <EventOsHeroGradient accent={accent}>
        <Text style={styles.modeBadge}>{formatUniverseLabel(activeMotherCard.universe)}</Text>
        <Text style={styles.nextEyebrow}>Prochaine étape</Text>
        <Text style={styles.nextTitle}>{mission.nextStepTitle}</Text>
        <Text style={styles.nextHint}>{mission.nextStepHint}</Text>
        <EventMissionProgress
          label={mission.progressLabel}
          line={mission.progressLine}
          pct={mission.progressPct}
          accent={accent}
        />
        <PressableClean
          style={styles.nextCta}
          onPress={() => openMotherCardHub(router, activeMotherCard.id)}
        >
          <Text style={styles.nextCtaTxt}>{mission.ctaLabel}</Text>
          <Ionicons name="chevron-forward" size={14} color={colors.primaryForeground} />
        </PressableClean>
      </EventOsHeroGradient>

      <EventOsSectionTitle
        eyebrow="Votre focus"
        title={activeMotherCard.title}
        action={
          <PressableClean onPress={() => openMotherCardHub(router, activeMotherCard.id)}>
            <Text style={styles.linkAction}>Hub →</Text>
          </PressableClean>
        }
      />

      <PressableClean onPress={() => openMotherCardHub(router, activeMotherCard.id)}>
        <View style={styles.activeCard}>
          {activeMotherCard.coverUrl ? (
            <>
              <Image source={{ uri: activeMotherCard.coverUrl }} style={StyleSheet.absoluteFillObject} />
              <LinearGradient
                colors={['rgba(0,0,0,0.35)', 'rgba(0,0,0,0.85)']}
                style={StyleSheet.absoluteFill}
              />
            </>
          ) : (
            <LinearGradient
              colors={[...(isInviter ? gradients.inviter : gradients.vendre)]}
              style={StyleSheet.absoluteFill}
            />
          )}
          <View style={styles.activeInner}>
            <Text style={styles.activeMeta}>
              {activeMotherCard.dateLabel} · {city}
            </Text>
            <Text style={styles.activeTitle}>{activeMotherCard.title}</Text>
            <Text style={styles.activeMission}>{mission.nextStepHint}</Text>
          </View>
        </View>
      </PressableClean>

      {alerts.length > 0 ? (
        <>
          <EventOsSectionTitle eyebrow="Urgences" title="Alertes" />
          {alerts.map((a) => (
            <EventOsSurfaceCard key={a.id} style={styles.alertCard}>
              <View style={styles.alertRow}>
                <View
                  style={[
                    styles.alertDot,
                    { backgroundColor: a.level === 'warning' ? colors.warning : colors.accent },
                  ]}
                />
                <View style={styles.alertText}>
                  <Text style={styles.alertTitle}>{a.title}</Text>
                  <Text style={styles.alertHint}>{a.hint}</Text>
                </View>
                <Ionicons name="arrow-up-outline" size={16} color={colors.mutedForeground} />
              </View>
            </EventOsSurfaceCard>
          ))}
        </>
      ) : null}

      {recentAccess.length > 0 ? (
        <>
          <EventOsSectionTitle
            eyebrow="Mes accès"
            title="Récemment"
            action={
              <PressableClean onPress={() => router.push('/(tabs)/wallet' as never)}>
                <Text style={styles.linkAction}>Tout voir →</Text>
              </PressableClean>
            }
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.accessScroll}>
            {recentAccess.map((access) => (
              <PressableClean
                key={access.accessId}
                style={styles.accessCard}
                onPress={() => router.push(`/(tabs)/wallet/${access.accessId}` as never)}
              >
                <Text style={styles.accessRole}>{access.accessTypeLabel}</Text>
                <Text style={styles.accessEvent} numberOfLines={2}>
                  {access.eventTitle}
                </Text>
                <Text style={styles.accessDate}>
                  {access.eventDate
                    ? new Date(access.eventDate).toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: 'short',
                      })
                    : '—'}
                </Text>
              </PressableClean>
            ))}
          </ScrollView>
        </>
      ) : null}
    </EventOsScreen>
  );
}

const styles = StyleSheet.create({
  modeBadge: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.mutedForeground,
    marginBottom: spacing.xs,
  },
  nextEyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  nextTitle: {
    marginTop: 4,
    fontFamily: fonts.sansSemiBold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.foreground,
  },
  nextHint: {
    marginTop: 6,
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.mutedForeground,
  },
  nextCta: {
    marginTop: spacing.md,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.foreground,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
  },
  nextCtaTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.primaryForeground,
  },
  linkAction: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  activeCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    minHeight: 140,
  },
  activeInner: { padding: spacing.lg },
  activeTitle: {
    marginTop: spacing.sm,
    fontFamily: fonts.sansSemiBold,
    fontSize: 20,
    color: '#fff',
  },
  activeMeta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: 'rgba(255,255,255,0.75)',
  },
  activeMission: {
    marginTop: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(255,255,255,0.9)',
  },
  alertCard: { marginBottom: spacing.sm, padding: spacing.md },
  alertRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  alertDot: { width: 8, height: 8, borderRadius: 4 },
  alertText: { flex: 1 },
  alertTitle: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.foreground },
  alertHint: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
  accessScroll: { marginHorizontal: -spacing.lg, paddingHorizontal: spacing.lg },
  accessCard: {
    width: 220,
    marginRight: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
  },
  accessRole: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    color: colors.accent,
    marginBottom: spacing.sm,
  },
  accessEvent: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.foreground,
  },
  accessDate: {
    marginTop: 4,
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
  },
});
