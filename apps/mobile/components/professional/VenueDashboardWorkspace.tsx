import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { PressableClean } from '@/components/PressableClean';
import { Badge, type BadgeTone } from '@/components/ux/Badge';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { Kpi } from '@/components/ux/Kpi';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { useOrganizerDashboard } from '@/hooks/useOrganizerDashboard';
import { formatFcfa } from '@/lib/format-fcfa';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import {
  formatOrganizerEventStatus,
  organizerEventAnalyticsHref,
  organizerManageEventHref,
  organizerPublicProfileHref,
  organizerStatusTone,
} from '@/lib/organizer-dashboard';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import type { OrganizerEventListItem } from '@/services/events.service';
import type { ProfessionalApplication } from '@/types/professional-application';
import { ESTABLISHMENT_TYPE_LABEL } from '@/types/professional-application';
import { colors, fonts, gradients, radius, shadows, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const BASE = '/(tabs)/compte/professionnel/etablissement';

type Action = {
  id: string;
  icon: InvoraIconName;
  title: string;
  subtitle: string;
  href: string;
};

function ActionTile({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: InvoraIconName;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <PressableClean
      style={styles.tile}
      onPress={onPress}
      pressedOpacity={0.92}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
    >
      <View style={styles.tileIcon}>
        <InvoraIcon name={icon} size={20} color={colors.accent2Text} />
      </View>
      <Text style={styles.tileTitle}>{title}</Text>
      <Text style={styles.tileSub} numberOfLines={2}>
        {subtitle}
      </Text>
    </PressableClean>
  );
}

const PRO_STATUS: Record<ProfessionalApplication['status'], { label: string; tone: BadgeTone }> = {
  pending: { label: 'Vérification', tone: 'warning' },
  approved: { label: 'Pro validé', tone: 'pro' },
  rejected: { label: 'À corriger', tone: 'error' },
  suspended: { label: 'Suspendu', tone: 'error' },
};

function EventRow({
  event,
  venueEventId,
  onManage,
  onPublic,
  onAnalytics,
}: {
  event: OrganizerEventListItem;
  venueEventId: string | null;
  onManage: () => void;
  onPublic?: () => void;
  onAnalytics: () => void;
}) {
  const cover = resolveEventCoverUri(event.coverUrl);
  const isVenue = venueEventId === event.id || event.isProfessionalVenue;
  const status = formatOrganizerEventStatus(event.status);
  const sold = event.analytics?.ticketsSold ?? event.metrics?.tickets ?? 0;
  const cap = event.metrics?.ticketsMax ?? 0;

  return (
    <SurfaceCard elevated style={styles.eventCard}>
      <View style={styles.eventRow}>
        {cover ? (
          <Image
            source={{ uri: cover }}
            style={styles.eventCover}
            accessibilityLabel={`Couverture de ${event.title}`}
          />
        ) : (
          <View style={styles.eventCoverFallback} accessibilityLabel={`${event.title}, sans photo`}>
            <InvoraIcon name="image" size={18} color={colors.textMuted} />
          </View>
        )}
        <View style={styles.eventCopy}>
          <Text style={styles.eventTitle} numberOfLines={2}>
            {event.title}
          </Text>
          <Text style={styles.eventMeta} numberOfLines={1}>
            {[event.dateLabel !== '—' ? event.dateLabel : null, event.locationAddress || event.location]
              .filter(Boolean)
              .join(' · ')}
          </Text>
          <View style={styles.badgeRow}>
            <Badge label={status} tone={organizerStatusTone(event.status)} />
            {isVenue ? <Badge label="Établissement" tone="accent" /> : null}
            {sold > 0 ? <Badge label={`${sold} vendu${sold > 1 ? 's' : ''}`} tone="neutral" /> : null}
            {cap > 0 ? <Badge label={`Capacité ${cap}`} tone="neutral" /> : null}
          </View>
        </View>
      </View>
      <View style={styles.eventActions}>
        <CtaButton label="Gérer" variant="pro" size="sm" onPress={onManage} style={styles.eventCta} />
        <CtaButton
          label="Analytics"
          variant="secondary"
          size="sm"
          onPress={onAnalytics}
          style={styles.eventCta}
        />
        {onPublic ? (
          <CtaButton
            label="Voir le profil public"
            variant="secondary"
            size="sm"
            onPress={onPublic}
            style={styles.eventCta}
          />
        ) : null}
      </View>
    </SurfaceCard>
  );
}

/** Espace établissement — dashboard pro (Phase 9). */
export function VenueDashboardWorkspace() {
  useTheme();
  const router = useRouter();
  const dash = useOrganizerDashboard();
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (dash.authenticated) void dash.refetch();
    }, [dash.authenticated]),
  );

  async function onRefresh() {
    setRefreshing(true);
    await dash.refetch();
    setRefreshing(false);
  }

  const venue = dash.venue;
  const application = dash.application;
  const snapshot = dash.snapshot;
  const offers = dash.offers;
  const summary = dash.summary;
  const isPublished = snapshot.venueIsPublished || venue?.status === 'published' || venue?.status === 'live';
  const activeOffers = offers.filter((o) => o.isActive).length;
  const sold = snapshot.ticketsSold;
  const remaining = snapshot.ticketsRemaining;
  const net = summary?.organizerNetFcfa;
  const showNet = typeof net === 'number' && Number.isFinite(net);

  const organizerName =
    dash.profile?.full_name?.trim() ||
    dash.user?.email?.split('@')[0] ||
    'Organisateur';

  const primary = useMemo(() => {
    if (!venue) {
      return {
        title: 'Créer mon établissement',
        hint: 'Votre vitrine publique commence par un lieu.',
        cta: 'Créer mon établissement',
        href: `${BASE}/creer`,
      };
    }
    if (offers.length === 0) {
      return {
        title: 'Créer une offre',
        hint: 'Billet ou pass — prix, stock, validité.',
        cta: 'Créer une offre',
        href: `${BASE}/offres/creer`,
      };
    }
    if (!isPublished) {
      return {
        title: 'Publier l’établissement',
        hint: 'Visible dans Explorer pour que le public achète.',
        cta: 'Compléter & publier',
        href: `${BASE}/modifier`,
      };
    }
    if (sold === 0) {
      return {
        title: 'Voir le profil public',
        hint: 'Partagez votre établissement pour lancer les ventes.',
        cta: 'Voir le profil public',
        href: 'preview',
      };
    }
    return {
      title: 'Contrôler les entrées',
      hint: `${sold} billet${sold > 1 ? 's' : ''} vendu${sold > 1 ? 's' : ''} · scanner les accès.`,
      cta: 'Ouvrir le scanner',
      href: `${BASE}/scanner`,
    };
  }, [venue, offers.length, isPublished, sold]);

  if (!dash.authenticated) {
    return (
      <EmptyState
        icon="person"
        title="Connexion requise"
        description="Connectez-vous pour accéder à l’espace organisateur."
      />
    );
  }

  if (dash.loading && !venue && !dash.events.length) {
    return <LoadingState message="Chargement de l’espace organisateur…" />;
  }

  if (dash.error && !venue && !dash.events.length) {
    return (
      <ErrorState
        message={dash.error instanceof Error ? dash.error.message : 'Impossible de charger le dashboard.'}
        onRetry={() => void dash.refetch()}
      />
    );
  }

  const coverUri = resolveEventCoverUri(venue?.coverUrl ?? snapshot.venueCoverUrl);
  const typeLabel = application
    ? ESTABLISHMENT_TYPE_LABEL[application.establishmentType]
    : snapshot.venueEstablishmentType
      ? ESTABLISHMENT_TYPE_LABEL[
          snapshot.venueEstablishmentType as keyof typeof ESTABLISHMENT_TYPE_LABEL
        ]
      : null;
  const place =
    venue?.locationAddress?.split(',')[0]?.trim() ||
    application?.city ||
    snapshot.venueCity ||
    typeLabel ||
    'Établissement';
  const proMeta = application ? PRO_STATUS[application.status] : null;
  const venueId = venue?.id ?? snapshot.venueEventId;
  const venueTitle = venue?.title || snapshot.venueTitle || 'Établissement';

  const actions: Action[] = [
    {
      id: 'offers',
      icon: 'ticket',
      title: 'Offres',
      subtitle:
        offers.length === 0
          ? 'Aucune offre'
          : `${offers.length} · ${activeOffers} active${activeOffers > 1 ? 's' : ''}`,
      href: `${BASE}/offres`,
    },
    {
      id: 'sales',
      icon: 'stats',
      title: 'Ventes',
      subtitle: sold === 0 ? 'Pas encore de ventes' : `${sold} vendu${sold > 1 ? 's' : ''}`,
      href: `${BASE}/ventes`,
    },
    {
      id: 'scanner',
      icon: 'scan',
      title: 'Scanner',
      subtitle: 'Contrôle d’accès',
      href: `${BASE}/scanner`,
    },
    {
      id: 'profile',
      icon: 'settings',
      title: 'Profil public',
      subtitle: 'Infos, horaires, galerie',
      href: `${BASE}/modifier`,
    },
  ];

  function open(href: string) {
    if (href === 'preview' && venueId) {
      router.push({
        pathname: '/(tabs)/explorer/etablissement/[eventId]' as never,
        params: { eventId: venueId, title: venueTitle },
      } as never);
      return;
    }
    router.push(href as never);
  }

  const listedEvents = dash.events.slice(0, 8);

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} />}
    >
      <View style={styles.identity}>
        <SectionEyebrow mono>Espace établissement</SectionEyebrow>
        <Text style={styles.identityName}>{organizerName}</Text>
        <Text style={styles.identityHint}>Pilotez vos établissements, événements et offres.</Text>
      </View>

      {venue || snapshot.venueEventId ? (
        <View style={styles.heroShadow}>
          <View style={styles.heroCard}>
            {coverUri ? (
              <Image
                source={{ uri: coverUri }}
                style={styles.heroCover}
                accessibilityLabel={`Photo de ${venueTitle}`}
              />
            ) : (
              <LinearGradient
                colors={[...gradients.vendre]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
            )}
            <LinearGradient
              colors={[...gradients.heroScrim]}
              locations={[0, 0.45, 1]}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
            <View style={styles.heroTop}>
              <SectionEyebrow mono style={styles.heroEyebrow}>
                Établissement
              </SectionEyebrow>
              <View style={styles.badgeRow}>
                <Badge
                  label={formatOrganizerEventStatus(venue?.status ?? snapshot.venueStatus)}
                  tone={organizerStatusTone(venue?.status ?? snapshot.venueStatus)}
                />
                {proMeta && application?.status !== 'approved' ? (
                  <Badge label={proMeta.label} tone={proMeta.tone} />
                ) : null}
              </View>
            </View>
            <View style={styles.heroBottom}>
              <Text style={styles.heroPlace} numberOfLines={1}>
                {place}
              </Text>
              <Text style={styles.heroTitle} numberOfLines={2}>
                {venueTitle}
              </Text>
            </View>
          </View>
        </View>
      ) : null}

      <View style={styles.kpiRow}>
        <Kpi label="Actifs" value={String(snapshot.eventsPublished + snapshot.eventsLive)} />
        <Kpi label="À venir" value={String(snapshot.eventsUpcoming)} />
        <Kpi label="Brouillons" value={String(snapshot.eventsDraft)} />
      </View>
      <View style={styles.kpiRow}>
        <Kpi label="Vendus" value={String(sold)} />
        {remaining > 0 ? <Kpi label="Restants" value={String(remaining)} /> : <Kpi label="Offres" value={String(snapshot.offersActive || activeOffers)} />}
        {showNet ? <Kpi label="Net" value={formatFcfa(net)} featured /> : <Kpi label="Événements" value={String(snapshot.eventsTotal)} />}
      </View>

      <SurfaceCard elevated hairline style={styles.primaryCard}>
        <SectionEyebrow mono>À faire maintenant</SectionEyebrow>
        <Text style={styles.primaryTitle}>{primary.title}</Text>
        <Text style={styles.primaryHint}>{primary.hint}</Text>
        <CtaButton
          label={primary.cta}
          variant="pro"
          onPress={() => open(primary.href)}
          style={styles.primaryCta}
        />
      </SurfaceCard>

      <SectionHeader
        eyebrow="Lieux"
        title="Mes établissements"
        titleVariant="braise"
        monoEyebrow
      />
      {venue || snapshot.venueEventId ? (
        <SurfaceCard elevated style={styles.estabCard}>
          <Text style={styles.eventTitle}>{venueTitle}</Text>
          <Text style={styles.eventMeta}>
            {[typeLabel, application?.city || snapshot.venueCity].filter(Boolean).join(' · ')}
          </Text>
          <View style={styles.badgeRow}>
            <Badge
              label={formatOrganizerEventStatus(venue?.status ?? snapshot.venueStatus)}
              tone={organizerStatusTone(venue?.status ?? snapshot.venueStatus)}
            />
            {isPublished ? <Badge label="Visible dans Explorer" tone="success" /> : null}
          </View>
          <View style={styles.eventActions}>
            <CtaButton
              label="Gérer"
              variant="pro"
              size="sm"
              onPress={() => open(`${BASE}/modifier`)}
              style={styles.eventCta}
            />
            {venueId ? (
              <CtaButton
                label="Analytics"
                variant="secondary"
                size="sm"
                onPress={() => open(organizerEventAnalyticsHref(venueId))}
                style={styles.eventCta}
              />
            ) : null}
            {isPublished && venueId ? (
              <CtaButton
                label="Voir le profil public"
                variant="secondary"
                size="sm"
                onPress={() => open('preview')}
                style={styles.eventCta}
              />
            ) : null}
          </View>
        </SurfaceCard>
      ) : (
        <EmptyState
          icon="business"
          title="Aucun établissement"
          description="Créez votre lieu pour alimenter la vitrine publique."
          actionLabel="Créer mon établissement"
          onAction={() => open(`${BASE}/creer`)}
        />
      )}

      <SectionHeader
        eyebrow="Programme"
        title="Mes événements"
        titleVariant="braise"
        monoEyebrow
      />
      {listedEvents.length === 0 ? (
        <EmptyState
          icon="calendar"
          title="Aucun événement"
          description="Vos événements apparaîtront ici dès qu’ils seront créés."
          actionLabel="Créer un événement"
          onAction={() => router.push('/(tabs)/evenements/create' as never)}
        />
      ) : (
        <View style={styles.list}>
          {listedEvents.map((ev) => {
            const published =
              ev.status === 'published' || ev.status === 'live';
            const isThisVenue = (venueId && ev.id === venueId) || ev.isProfessionalVenue;
            return (
              <EventRow
                key={ev.id}
                event={ev}
                venueEventId={venueId}
                onManage={() =>
                  router.push(
                    organizerManageEventHref({
                      id: ev.id,
                      isProfessionalVenue: ev.isProfessionalVenue,
                      venueEventId: venueId,
                    }) as never,
                  )
                }
                onPublic={
                  published && isThisVenue
                    ? () =>
                        router.push({
                          pathname: organizerPublicProfileHref(ev.id) as never,
                          params: { eventId: ev.id, title: ev.title },
                        } as never)
                    : undefined
                }
                onAnalytics={() =>
                  router.push(organizerEventAnalyticsHref(ev.id) as never)
                }
              />
            );
          })}
        </View>
      )}

      <SectionEyebrow mono style={styles.gridEyebrow}>
        Actions rapides
      </SectionEyebrow>
      <View style={styles.grid}>
        {actions.map((a) => (
          <ActionTile
            key={a.id}
            icon={a.icon}
            title={a.title}
            subtitle={a.subtitle}
            onPress={() => open(a.href)}
          />
        ))}
      </View>

      <PressableClean
        style={styles.secondaryRow}
        onPress={() => open(`${BASE}/equipe`)}
        pressedOpacity={0.9}
        accessibilityRole="button"
        accessibilityLabel="Équipe terrain"
      >
        <InvoraIcon name="people-circle" size={18} color={colors.textSecondary} />
        <Text style={styles.secondaryTxt}>Équipe terrain</Text>
        <InvoraIcon name="chevron-forward" size={14} color={colors.textMuted} />
      </PressableClean>

      {showNet ? (
        <PressableClean
          style={styles.secondaryRow}
          onPress={() => open(`${BASE}/revenus`)}
          pressedOpacity={0.9}
          accessibilityRole="button"
          accessibilityLabel="Revenus"
        >
          <InvoraIcon name="wallet" size={18} color={colors.textSecondary} />
          <Text style={styles.secondaryTxt}>Revenus</Text>
          <InvoraIcon name="chevron-forward" size={14} color={colors.textMuted} />
        </PressableClean>
      ) : null}

      <PressableClean
        style={styles.secondaryRow}
        onPress={() => router.push('/(tabs)/evenements/create' as never)}
        pressedOpacity={0.9}
        accessibilityRole="button"
        accessibilityLabel="Créer un événement"
      >
        <InvoraIcon name="add" size={18} color={colors.textSecondary} />
        <Text style={styles.secondaryTxt}>Créer un événement</Text>
        <InvoraIcon name="chevron-forward" size={14} color={colors.textMuted} />
      </PressableClean>

      {isPublished && venueId ? (
        <PressableClean
          style={styles.secondaryRow}
          onPress={() => open('preview')}
          pressedOpacity={0.9}
          accessibilityRole="button"
          accessibilityLabel="Voir le profil public"
        >
          <InvoraIcon name="compass" size={18} color={colors.textSecondary} />
          <Text style={styles.secondaryTxt}>Voir le profil public</Text>
          <InvoraIcon name="chevron-forward" size={14} color={colors.textMuted} />
        </PressableClean>
      ) : null}
    </ScrollView>
  );
}

const archRadius = {
  borderTopLeftRadius: radius.arch.topLeft,
  borderTopRightRadius: radius.arch.topRight,
  borderBottomLeftRadius: radius.arch.bottomLeft,
  borderBottomRightRadius: radius.arch.bottomRight,
} as const;

const styles = createThemedStyles(() => ({
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: 64,
    gap: spacing.md,
  },
  identity: { gap: 4 },
  identityName: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.4,
    color: colors.textPrimary,
  },
  identityHint: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  heroShadow: { ...archRadius, ...shadows.e2 },
  heroCard: {
    height: 180,
    ...archRadius,
    overflow: 'hidden',
    justifyContent: 'space-between',
    padding: spacing.md,
    backgroundColor: colors.surface,
  },
  heroCover: { ...StyleSheet.absoluteFillObject },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'flex-end' },
  heroEyebrow: { color: 'rgba(255,255,255,0.72)' },
  heroBottom: { gap: 2 },
  heroPlace: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: 'rgba(255,255,255,0.78)',
  },
  heroTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.4,
    color: colors.textPrimary,
  },
  kpiRow: { flexDirection: 'row', gap: spacing.cardGap },
  primaryCard: { gap: spacing.xs },
  primaryTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.2,
    color: colors.textPrimary,
  },
  primaryHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  primaryCta: { marginTop: spacing.xs },
  list: { gap: spacing.sm },
  estabCard: { gap: 8 },
  eventCard: { gap: spacing.sm },
  eventRow: { flexDirection: 'row', gap: spacing.sm },
  eventCover: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceElevated,
  },
  eventCoverFallback: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  eventCopy: { flex: 1, minWidth: 0, gap: 4 },
  eventTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  eventMeta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
  eventActions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  eventCta: { flexGrow: 1, minWidth: 120 },
  gridEyebrow: { marginBottom: -4 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tile: {
    width: '48%',
    flexGrow: 1,
    minWidth: '46%',
    gap: 4,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    minHeight: 108,
  },
  tileIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent2Subtle,
    marginBottom: 4,
  },
  tileTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  tileSub: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 16,
  },
  secondaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 44,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  secondaryTxt: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.textPrimary,
  },
}));
