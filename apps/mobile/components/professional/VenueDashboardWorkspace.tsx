import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { useFocusEffect } from 'expo-router';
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
  organizerStatusTone,
} from '@/lib/organizer-dashboard';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import { venueDiscoveryKey } from '@/lib/venue-discovery-key';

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
        href: `${BASE}/offres/lot`,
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
    if (sold === 0) return null;
    return {
      title: 'Contrôler les accès',
      hint: `${sold} billet${sold > 1 ? 's' : ''} vendu${sold > 1 ? 's' : ''} · scanner à l’entrée.`,
      cta: 'Ouvrir Scanner',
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
      id: 'profile',
      icon: 'settings',
      title: 'Profil',
      subtitle: isPublished ? 'Infos · horaires · galerie' : 'Compléter & publier',
      href: `${BASE}/modifier`,
    },
    {
      id: 'sales',
      icon: 'stats',
      title: 'Ventes',
      subtitle: sold === 0 ? 'Pas encore de ventes' : `${sold} vendu${sold > 1 ? 's' : ''}`,
      href: `${BASE}/ventes`,
    },
    {
      id: 'revenue',
      icon: 'wallet',
      title: 'Revenus',
      subtitle: showNet ? formatFcfa(net!) : 'Suivi des encaissements',
      href: `${BASE}/revenus`,
    },
    {
      id: 'social',
      icon: 'share',
      title: 'Cartes sociales',
      subtitle: isPublished ? 'Invitation · offre à poster' : 'Publiez pour composer',
      href: `${BASE}/partager`,
    },
  ];

  function open(href: string) {
    if (href === 'preview' && venueId) {
      router.push({
        pathname: '/(tabs)/explorer/etablissement/[eventId]' as never,
        params: {
          eventId: venueDiscoveryKey({
            eventId: venueId,
            slug: venue?.slug,
            discoveryCode: venue?.venueDiscoveryCode,
          }),
          title: venueTitle,
        },
      } as never);
      return;
    }
    router.push(href as never);
  }

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} />}
    >
      <View style={styles.identity}>
        <SectionEyebrow mono>Espace établissement</SectionEyebrow>
        <Text style={styles.identityName}>{organizerName}</Text>
        <Text style={styles.identityHint}>
          Gérez le profil, les accès, le scanner et les ventes de votre lieu.
        </Text>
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
              {venue?.venueDiscoveryCode ? (
                <Text style={styles.heroCode} numberOfLines={1}>
                  {venue.venueDiscoveryCode}
                </Text>
              ) : null}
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
        <Kpi label="Offres" value={String(snapshot.offersActive || activeOffers)} />
        {showNet ? <Kpi label="Net" value={formatFcfa(net)} featured /> : <Kpi label="Événements" value={String(snapshot.eventsTotal)} />}
      </View>

      {primary ? (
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
      ) : null}

      <SectionHeader
        eyebrow="Lieu"
        title="Mon établissement"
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
          {venueId ? (
            <View style={styles.eventActions}>
              <CtaButton
                label="Profil public"
                variant="secondary"
                size="sm"
                onPress={() => open('preview')}
                style={styles.eventCta}
              />
              <CtaButton
                label="Analytics"
                variant="pro"
                size="sm"
                onPress={() => open(organizerEventAnalyticsHref(venueId))}
                style={styles.eventCta}
              />
            </View>
          ) : null}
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
        eyebrow="Pilotage"
        title="Gérer mon établissement"
        titleVariant="braise"
        monoEyebrow
      />
      <SectionEyebrow mono style={styles.gridEyebrow}>
        Profil · publications · terrain · ventes · revenus · cartes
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
    color: colors.warmForeground,
  },
  heroCode: {
    marginTop: 4,
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    letterSpacing: 1.2,
    color: colors.gold,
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
  estabCard: { gap: 8 },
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
}));
