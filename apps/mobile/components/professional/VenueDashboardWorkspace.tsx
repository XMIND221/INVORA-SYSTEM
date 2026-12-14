import { useCallback, useMemo, useState } from 'react';
import { useRouter, useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, Text, View } from 'react-native';
import {
  LUX,
  VenueCard,
  VenueChip,
  VenuePill,
  VenueScroll,
  VenueStatLine,
  VenueTiles,
  type VenueTile,
} from '@/components/professional/venue/VenueUi';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { useOrganizerDashboard } from '@/hooks/useOrganizerDashboard';
import { formatFcfa } from '@/lib/format-fcfa';
import {
  formatOrganizerEventStatus,
  organizerEventAnalyticsHref,
} from '@/lib/organizer-dashboard';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import { venueDiscoveryKey } from '@/lib/venue-discovery-key';
import { ESTABLISHMENT_TYPE_LABEL, type VenueMode } from '@/types/professional-application';
import { feedback } from '@/lib/feedback';
import {
  hostsVisitors,
  organizesEvents,
  resolveVenueMode,
  VENUE_MODE_HINT,
  VENUE_MODE_LABEL,
} from '@/lib/venue-mode';
import { professionalApplicationService } from '@/services/professional-application.service';
import { colors, fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const BASE = '/(tabs)/compte/professionnel/etablissement';
/** Vraie création d'événement (parcours organisateur). */
const EVENT_CREATE = '/(tabs)/evenements/create/category';

/* Palette : celle de l'espace pro (jetons du thème), importée de VenueUi. */

type QuickTile = {
  id: string;
  icon: React.ComponentProps<typeof InvoraIon>['name'];
  title: string;
  sub: string;
  href: string;
};

function initialOf(title: string): string {
  const clean = title.replace(/^(le|la|les|l’|l')\s+/i, '').trim();
  return (clean[0] ?? title[0] ?? 'I').toUpperCase();
}

/** Tableau de bord professionnel — vitrine, accès rapides, aperçu du mois & abonnement. */
export function VenueDashboardWorkspace() {
  useTheme();
  const router = useRouter();
  const dash = useOrganizerDashboard();
  const [refreshing, setRefreshing] = useState(false);
  const [savingMode, setSavingMode] = useState<VenueMode | null>(null);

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
  const isPublished =
    snapshot.venueIsPublished || venue?.status === 'published' || venue?.status === 'live';
  const activeOffers = offers.filter((o) => o.isActive).length;
  const offersCount = snapshot.offersActive || activeOffers || offers.length;
  const sold = snapshot.ticketsSold;
  const net = summary?.organizerNetFcfa;
  const showNet = typeof net === 'number' && Number.isFinite(net);
  const mode = resolveVenueMode(application);
  const modeChosen = !!application?.venueMode;
  const visitors = hostsVisitors(mode);
  const events = organizesEvents(mode);

  async function chooseMode(m: VenueMode) {
    setSavingMode(m);
    try {
      await professionalApplicationService.setVenueMode(m);
      feedback.success(`Activité enregistrée : ${VENUE_MODE_LABEL[m]}.`);
      await dash.refetch();
    } catch (e) {
      feedback.error(
        e instanceof Error ? e.message : 'L’activité n’a pas pu être enregistrée. Réessayez.',
      );
    } finally {
      setSavingMode(null);
    }
  }

  const primary = useMemo(() => {
    if (!venue) {
      return {
        title: 'Créer mon établissement',
        hint: 'Votre vitrine publique commence par un lieu.',
        cta: 'Créer mon établissement',
        href: `${BASE}/creer`,
      };
    }
    if (events && !visitors && snapshot.eventsTotal === 0) {
      return {
        title: 'Créer votre premier événement',
        hint: 'Soirée, salon, conférence : billetterie et invitations INVORA.',
        cta: 'Créer un événement',
        href: EVENT_CREATE,
      };
    }
    if (visitors && offers.length === 0) {
      return {
        title: 'Créer votre premier accès',
        hint: 'Billet ou pass — prix, stock et validité.',
        cta: 'Créer un accès',
        href: `${BASE}/offres/lot`,
      };
    }
    if (!isPublished) {
      return {
        title: 'Publier l’établissement',
        hint: 'Rendez votre lieu visible dans Explorer pour ouvrir la billetterie.',
        cta: 'Compléter & publier',
        href: `${BASE}/modifier`,
      };
    }
    return null;
  }, [venue, offers.length, isPublished, events, visitors, snapshot.eventsTotal]);

  if (!dash.authenticated) {
    return (
      <EmptyState
        icon="person"
        title="Connexion requise"
        description="Connectez-vous pour accéder à l’espace établissement."
      />
    );
  }

  if (dash.loading && !venue && !dash.events.length) {
    return <LoadingState message="Chargement de l’espace établissement…" />;
  }

  if (dash.error && !venue && !dash.events.length) {
    return (
      <ErrorState
        message={
          dash.error instanceof Error ? dash.error.message : 'Impossible de charger le dashboard.'
        }
        onRetry={() => void dash.refetch()}
      />
    );
  }

  const coverUri = resolveEventCoverUri(venue?.coverUrl ?? snapshot.venueCoverUrl);
  const logoUri = resolveEventCoverUri(application?.logoUrl ?? null);
  const typeLabel = application
    ? ESTABLISHMENT_TYPE_LABEL[application.establishmentType]
    : snapshot.venueEstablishmentType
      ? ESTABLISHMENT_TYPE_LABEL[
          snapshot.venueEstablishmentType as keyof typeof ESTABLISHMENT_TYPE_LABEL
        ]
      : null;
  const cityLabel = application?.city || snapshot.venueCity || null;
  const subtitleLine = [typeLabel, cityLabel].filter(Boolean).join(' · ') || 'Établissement INVORA';
  const venueId = venue?.id ?? snapshot.venueEventId;
  const venueTitle =
    venue?.title ||
    snapshot.venueTitle ||
    application?.establishmentPublicName ||
    application?.establishmentName ||
    'Mon établissement';

  const statusBadgeLabel =
    application?.status === 'approved'
      ? 'Validé'
      : formatOrganizerEventStatus(venue?.status ?? snapshot.venueStatus);

  const quickTiles: QuickTile[] = [
    ...(visitors
      ? [
          {
            id: 'offers',
            icon: 'ticket-outline',
            title: 'Accès',
            sub: `(${offersCount})`,
            href: `${BASE}/offres`,
          } as QuickTile,
          {
            id: 'scanner',
            icon: 'qr-code-outline',
            title: 'Scanner',
            sub: 'Passes visiteurs',
            href: `${BASE}/scanner`,
          } as QuickTile,
        ]
      : []),
    ...(events
      ? [
          {
            id: 'events',
            icon: 'calendar-outline',
            title: 'Événements',
            sub: snapshot.eventsTotal ? `(${snapshot.eventsTotal}) · Créer` : 'Créer',
            href: EVENT_CREATE,
          } as QuickTile,
          {
            id: 'partner',
            icon: 'phone-portrait-outline',
            title: 'Partenaire',
            sub: 'Faire venir l’app',
            href: `${BASE}/partenaire`,
          } as QuickTile,
        ]
      : []),
    {
      id: 'team',
      icon: 'people-outline',
      title: 'Équipe',
      sub: 'Staff & rôles',
      href: `${BASE}/equipe`,
    },
    {
      id: 'settings',
      icon: 'image-outline',
      title: 'Vitrine',
      sub: isPublished ? 'Page publique' : 'Compléter',
      href: `${BASE}/modifier`,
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

  const revenueDisplay = showNet
    ? formatFcfa(net!).replace(/FCFA/gi, 'F')
    : '0 F';

  const tiles: VenueTile[] = quickTiles.map((t) => ({
    id: t.id,
    icon: t.icon as VenueTile['icon'],
    label: t.title,
    value: t.id === 'offers' ? String(offersCount) : undefined,
    onPress: () => open(t.href),
  }));

  return (
    <VenueScroll refreshing={refreshing} onRefresh={() => void onRefresh()}>
      {/* Carte d'identité compacte */}
      <View style={styles.idCard}>
        {coverUri ? (
          <Image source={{ uri: coverUri }} style={[StyleSheet.absoluteFill, styles.idCover]} resizeMode="cover" />
        ) : null}
        <LinearGradient
          colors={[colors.accentSubtle, colors.surface]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={styles.idLogo}>
          {logoUri ? (
            <Image source={{ uri: logoUri }} style={styles.logoImg} resizeMode="cover" />
          ) : (
            <Text style={styles.logoMonogram}>{initialOf(venueTitle)}</Text>
          )}
        </View>
        <View style={styles.idCopy}>
          <Text style={styles.idName} numberOfLines={1}>
            {venueTitle}
          </Text>
          <Text style={styles.idSub} numberOfLines={1}>
            {subtitleLine}
          </Text>
          <View style={styles.idPills}>
            <VenuePill label={isPublished ? 'PUBLIÉ' : statusBadgeLabel.toUpperCase()} tone={isPublished ? 'ok' : 'wait'} />
            <VenuePill label={VENUE_MODE_LABEL[mode].toUpperCase()} tone="off" />
          </View>
        </View>
        {venueId ? (
          <PressableClean
            style={styles.idView}
            onPress={() => open('preview')}
            pressedOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Voir comme un visiteur"
          >
            <InvoraIon name="eye-outline" size={17} color={LUX.gold} />
          </PressableClean>
        ) : null}
      </View>

      {/* Prochaine action — une ligne */}
      {primary ? (
        <PressableClean
          style={styles.nextRow}
          onPress={() => open(primary.href)}
          pressedOpacity={0.9}
          accessibilityRole="button"
          accessibilityLabel={primary.cta}
        >
          <View style={styles.nextIcon}>
            <InvoraIon name="sparkles" size={15} color={LUX.onGold} />
          </View>
          <View style={styles.idCopy}>
            <Text style={styles.nextKicker}>À FAIRE MAINTENANT</Text>
            <Text style={styles.nextTitle} numberOfLines={1}>
              {primary.title}
            </Text>
          </View>
          <InvoraIon name="arrow-forward" size={16} color={LUX.gold} />
        </PressableClean>
      ) : null}

      {/* Activité — à confirmer une fois */}
      {application && !modeChosen ? (
        <VenueCard kicker="VOTRE ACTIVITÉ" aside={<Text style={styles.modeAside}>à confirmer</Text>}>
          <View style={styles.modeChips}>
            {(['visitors', 'events', 'both'] as const).map((m) => (
              <VenueChip
                key={m}
                label={savingMode === m ? '…' : VENUE_MODE_LABEL[m]}
                on={m === mode}
                onPress={() => void chooseMode(m)}
              />
            ))}
          </View>
          <Text style={styles.modeHint}>{VENUE_MODE_HINT[mode]}</Text>
        </VenueCard>
      ) : null}

      <VenueTiles tiles={tiles} />

      {/* Ce mois-ci — une ligne fine */}
      <View style={styles.monthHead}>
        <Text style={styles.monthKicker}>CE MOIS-CI</Text>
        <PressableClean
          onPress={() => open(venueId ? organizerEventAnalyticsHref(venueId) : `${BASE}/ventes`)}
          pressedOpacity={0.8}
          hitSlop={8}
        >
          <Text style={styles.monthLink}>Statistiques</Text>
        </PressableClean>
      </View>
      <PressableClean onPress={() => open(venueId ? organizerEventAnalyticsHref(venueId) : `${BASE}/ventes`)} pressedOpacity={0.92}>
        <VenueStatLine
          items={[
            { label: 'Accès vendus', value: String(sold) },
            { label: 'Revenus', value: revenueDisplay },
            ...(events
              ? [{ label: 'Événements publiés', value: String(snapshot.eventsPublished + snapshot.eventsLive) }]
              : []),
          ]}
        />
      </PressableClean>

      {/* Présence gratuite — ligne discrète */}
      <PressableClean
        style={styles.planRow}
        onPress={() => open(`${BASE}/revenus`)}
        pressedOpacity={0.9}
        accessibilityRole="button"
      >
        <InvoraIon name="ribbon-outline" size={15} color={LUX.gold} />
        <Text style={styles.planRowTxt} numberOfLines={1}>
          Présence gratuite · sans abonnement · 100 % du prix pour vous
        </Text>
        <InvoraIon name="chevron-forward" size={14} color={LUX.muted} />
      </PressableClean>
    </VenueScroll>
  );
}

const styles = createThemedStyles(() => ({
  idCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  idCover: { opacity: 0.35 },
  idLogo: {
    width: 52,
    height: 52,
    borderRadius: 15,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  idCopy: { flex: 1, minWidth: 0 },
  idName: { fontFamily: fonts.displaySemiBold, fontSize: 18, letterSpacing: -0.3, color: LUX.ivory },
  idSub: { fontFamily: fonts.sans, fontSize: 12, color: LUX.muted, marginTop: 1 },
  idPills: { flexDirection: 'row', gap: 6, marginTop: 6, flexWrap: 'wrap' },
  idView: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSubtle,
    borderWidth: 1,
    borderColor: colors.border,
  },
  nextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: colors.accentSubtle,
    borderWidth: 1,
    borderColor: colors.border,
  },
  nextIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: LUX.goldBright,
  },
  nextKicker: { fontFamily: fonts.monoSemiBold, fontSize: 8.5, letterSpacing: 1.4, color: LUX.gold },
  nextTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: LUX.ivory, marginTop: 1 },
  modeAside: { fontFamily: fonts.sans, fontSize: 11, color: LUX.muted },
  modeChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  modeHint: { fontFamily: fonts.sans, fontSize: 11.5, color: LUX.muted },
  monthHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: -4 },
  monthKicker: { fontFamily: fonts.monoSemiBold, fontSize: 9.5, letterSpacing: 1.6, color: LUX.gold },
  monthLink: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: LUX.gold },
  planRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 4, paddingVertical: 4 },
  planRowTxt: { flex: 1, fontFamily: fonts.sans, fontSize: 11.5, color: LUX.muted },
  root: {
    flex: 1,
    backgroundColor: LUX.bg,
  },
  body: {
    paddingBottom: 120,
    gap: 18,
  },

  /* ── Hero Couverture + Médaillon ── */
  heroWrap: {
    width: '100%',
    alignItems: 'center',
  },
  heroCoverBox: {
    width: '100%',
    height: 148,
    position: 'relative',
    overflow: 'hidden',
  },
  validatedBadge: {
    position: 'absolute',
    top: 12,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colors.successSubtle,
    borderWidth: 1,
    borderColor: colors.success,
  },
  validatedTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11.5,
    color: colors.success,
  },
  heroCenter: {
    alignItems: 'center',
    marginTop: -42,
    paddingHorizontal: 18,
    gap: 6,
    width: '100%',
  },
  logoMedallion: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: LUX.bg,
    borderWidth: 1.5,
    borderColor: LUX.goldBright,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logoImg: {
    width: '100%',
    height: '100%',
  },
  logoMonogram: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 32,
    color: LUX.gold,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 4,
  },
  venueTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 25,
    lineHeight: 30,
    color: LUX.ivory,
    textAlign: 'center',
  },
  venueSub: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    color: LUX.muted,
    textAlign: 'center',
  },
  viewVenueBtn: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  viewVenueTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: LUX.ivory,
  },

  /* ── Next Step Banner ── */
  modeCard: {
    marginHorizontal: 18,
    padding: 16,
    gap: 8,
    borderRadius: 18,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modeCardTitle: { fontFamily: fonts.displaySemiBold, fontSize: 18, lineHeight: 23, color: LUX.ivory },
  modeChoices: { gap: 8, marginTop: 4 },
  modeChoice: {
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: LUX.border,
    backgroundColor: colors.scrim,
  },
  modeChoiceSuggested: { borderColor: colors.borderStrong },
  modeChoiceTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: LUX.ivory },
  modeChoiceHint: { fontFamily: fonts.sans, fontSize: 11.5, color: colors.textMuted, marginTop: 1 },
  nextStepCard: {
    marginHorizontal: 18,
    padding: 16,
    borderRadius: 18,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    gap: 12,
  },
  nextStepCopy: {
    gap: 3,
  },
  nextStepEyebrow: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.5,
    color: LUX.gold,
  },
  nextStepTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 19,
    color: LUX.ivory,
  },
  nextStepHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: LUX.muted,
  },
  nextStepBtnWrap: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  nextStepBtn: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  nextStepBtnTxt: {
    fontFamily: fonts.sansBold,
    fontSize: 13.5,
    color: colors.buttonText,
  },

  /* ── Accès rapides 3×2 ── */
  tilesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 18,
    gap: 10,
  },
  quickTile: {
    width: '31%',
    minHeight: 92,
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 16,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  quickTileTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: LUX.ivory,
    textAlign: 'center',
    marginTop: 2,
  },
  quickTileSub: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: LUX.muted,
    textAlign: 'center',
  },

  /* ── Aperçu du mois ── */
  sectionBlock: {
    paddingHorizontal: 18,
    gap: 12,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 20,
    color: LUX.ivory,
  },
  seeMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  seeMoreTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 12.5,
    color: LUX.gold,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: 16,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontFamily: fonts.sansBold,
    fontSize: 16,
    color: LUX.ivory,
    marginTop: 2,
  },
  statLabel: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: LUX.muted,
    textAlign: 'center',
  },

  /* ── Carte présence gratuite ── */
  planCard: {
    marginHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  planIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.accentSubtle,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planCopy: {
    flex: 1,
    gap: 3,
  },
  planTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  planTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: LUX.ivory,
  },
  activePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: colors.successSubtle,
    borderWidth: 1,
    borderColor: colors.success,
  },
  activePillTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10.5,
    color: colors.success,
  },
  planSub: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: LUX.muted,
  },
}));
