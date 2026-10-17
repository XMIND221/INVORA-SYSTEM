import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Image, RefreshControl, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { PressableClean } from '@/components/PressableClean';
import { InvoraSealQr } from '@/components/invora/InvoraSealQr';
import { Badge } from '@/components/ux/Badge';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { VenueDiscoveryCodeChip } from '@/components/visitor/VenueDiscoveryCodeChip';
import { VenueLogoMedallion } from '@/components/visitor/VenueLogoMedallion';
import { useOrganizerDashboard } from '@/hooks/useOrganizerDashboard';
import { feedback } from '@/lib/feedback';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import { buildVisitorDiscoveryUrl } from '@/lib/visitor-share-messages';
import { shareVenuePublic } from '@/lib/visitor-share';
import { getVenueChecklist } from '@/services/professional-venue.service';
import type { VenueChecklist } from '@/types/professional-venue';
import { ESTABLISHMENT_TYPE_LABEL } from '@/types/professional-application';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { colors, fonts, radius, shadows, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const BASE = '/(tabs)/compte/professionnel/etablissement';
const MODIFIER = `${BASE}/modifier` as const;

type CompletenessItem = {
  id: keyof VenueChecklist;
  label: string;
  done: boolean;
};

function completenessItems(list: VenueChecklist | null | undefined): CompletenessItem[] {
  if (!list) return [];
  return [
    { id: 'coverImage', label: 'Photo de couverture', done: list.coverImage },
    { id: 'logo', label: 'Logo', done: list.logo },
    { id: 'description', label: 'Présentation', done: list.description },
    { id: 'address', label: 'Adresse', done: list.address },
    { id: 'openingHours', label: 'Horaires', done: list.openingHours },
    { id: 'contactPhone', label: 'Téléphone', done: list.contactPhone },
    { id: 'hasActiveOffer', label: 'Accès publié', done: list.hasActiveOffer },
    { id: 'afterPurchaseInvora', label: 'Consignes après achat', done: list.afterPurchaseInvora },
  ];
}

function ActionRow({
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
      style={styles.row}
      onPress={onPress}
      pressedOpacity={0.92}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
    >
      <View style={styles.rowIcon}>
        <InvoraIcon name={icon} size={18} color={colors.goldSoft} />
      </View>
      <View style={styles.rowCopy}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowSub} numberOfLines={2}>
          {subtitle}
        </Text>
      </View>
      <InvoraIcon name="chevron-forward" size={16} color={colors.textMuted} />
    </PressableClean>
  );
}

/** Profil établissement — identité publique du lieu (distinct du compte personnel). */
export function VenueEstablishmentProfileWorkspace() {
  useTheme();
  const router = useRouter();
  const dash = useOrganizerDashboard();
  const [refreshing, setRefreshing] = useState(false);

  const venue = dash.venue;
  const application = dash.application;
  const venueId = venue?.id ?? application?.venueEventId ?? null;

  const checklistQuery = useQuery({
    queryKey: ['venue-establishment-checklist', venueId],
    queryFn: () => getVenueChecklist(venueId!),
    enabled: Boolean(venueId),
    staleTime: 15_000,
  });

  useFocusEffect(
    useCallback(() => {
      if (dash.authenticated) {
        void dash.refetch();
        void checklistQuery.refetch();
      }
    }, [dash.authenticated]),
  );

  async function onRefresh() {
    setRefreshing(true);
    await Promise.all([dash.refetch(), checklistQuery.refetch()]);
    setRefreshing(false);
  }

  const coverUri = venue?.coverUrl ? resolveEventCoverUri(venue.coverUrl) : null;
  const logoUri = application?.logoUrl ? resolveEventCoverUri(application.logoUrl) : null;
  const isPublished =
    dash.snapshot.venueIsPublished || venue?.status === 'published' || venue?.status === 'live';
  const typeLabel = application?.establishmentType
    ? ESTABLISHMENT_TYPE_LABEL[application.establishmentType]
    : null;
  const city = application?.city?.trim() || null;
  const address = venue?.locationAddress?.trim() || null;
  const placeLine = [address, city].filter(Boolean).join(' · ');
  const lieuCode = venue?.venueDiscoveryCode?.trim() || null;
  const vitrineUrl = venueId
    ? buildVisitorDiscoveryUrl(venueId, {
        slug: venue?.slug,
        discoveryCode: venue?.venueDiscoveryCode,
      })
    : null;

  const checks = completenessItems(checklistQuery.data);
  const doneCount = checks.filter((c) => c.done).length;
  const missing = checks.filter((c) => !c.done);
  const readyPct = checks.length ? Math.round((doneCount / checks.length) * 100) : 0;
  const offersActive = dash.offers.filter((o) => o.isActive).length;

  const heroKicker = [typeLabel, city].filter(Boolean).join(' · ') || 'Identité lieu';

  async function copyLink() {
    if (!vitrineUrl) return;
    await Share.share({ message: vitrineUrl, url: vitrineUrl });
  }

  async function onShare() {
    if (!venueId) return;
    const result = await shareVenuePublic({
      eventId: venueId,
      title: venue?.title ?? 'Établissement',
      address: venue?.locationAddress,
      city: application?.city,
      slug: venue?.slug,
      discoveryCode: venue.venueDiscoveryCode,
    });
    if (result === 'blocked') feedback.error('Partage bloqué : données privées détectées.');
    if (result === 'unavailable') feedback.error('Partage indisponible sur cet appareil.');
  }

  if (!dash.authenticated) {
    return (
      <EmptyState
        icon="lock-closed"
        title="Connexion requise"
        description="Connectez-vous pour gérer le profil de votre établissement."
        actionLabel="Se connecter"
        onAction={() => router.replace('/(auth)/login' as never)}
      />
    );
  }

  if (dash.loading && !venue) {
    return <LoadingState message="Chargement du profil…" />;
  }

  if (dash.error && !venue) {
    return (
      <ErrorState
        message="Impossible de charger le profil établissement."
        onRetry={() => void dash.refetch()}
      />
    );
  }

  if (!venue) {
    return (
      <EmptyState
        icon="business"
        title="Aucun établissement"
        description="Créez d’abord votre lieu pour composer son profil public."
        actionLabel="Créer mon établissement"
        onAction={() => router.push(`${BASE}/nouveau` as never)}
      />
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} tintColor={colors.gold} />
      }
    >
      <View style={styles.heroWrap}>
        <View style={styles.hero}>
          {coverUri ? (
            <Image
              source={{ uri: coverUri }}
              style={StyleSheet.absoluteFill}
              resizeMode="cover"
              accessibilityLabel={`Couverture de ${venue.title}`}
            />
          ) : (
            <LinearGradient
              colors={[colors.surfaceElevated, colors.bgSecondary, colors.bgBase]}
              start={{ x: 0.15, y: 0 }}
              end={{ x: 0.85, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          )}
          <LinearGradient
            colors={['transparent', 'rgba(12,10,9,0.55)', colors.bgBase]}
            locations={[0.2, 0.72, 1]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          <View style={styles.heroBadges}>
            <Badge label={isPublished ? 'Publié' : 'Brouillon'} tone={isPublished ? 'success' : 'warning'} />
            {offersActive > 0 ? (
              <Badge label={`${offersActive} accès`} tone="neutral" />
            ) : (
              <Badge label="Sans accès" tone="warning" />
            )}
          </View>
        </View>

        <View style={styles.identity}>
          <VenueLogoMedallion
            uri={logoUri}
            size={78}
            label={`Logo de ${venue.title}`}
            emptyLabel="Ajouter un logo"
            onPress={() => router.push(MODIFIER as never)}
            style={styles.logo}
          />
          <Text style={styles.kicker}>{heroKicker}</Text>
          <Text style={styles.title} numberOfLines={3}>
            {venue.title}
          </Text>
          {placeLine ? (
            <Text style={styles.place} numberOfLines={2}>
              {placeLine}
            </Text>
          ) : (
            <Text style={styles.placeMuted}>Adresse encore à renseigner</Text>
          )}
        </View>
      </View>

      <View style={styles.ctaPair}>
        <View style={styles.ctaFlex}>
          <CtaButton
            label="Modifier"
            variant="braise"
            onPress={() => router.push(MODIFIER as never)}
          />
        </View>
        <View style={styles.ctaFlex}>
          <CtaButton
            label="Voir le public"
            variant="secondary"
            onPress={() =>
              router.push({
                pathname: '/(tabs)/explorer/etablissement/[eventId]' as never,
                params: { eventId: venue.id, title: venue.title },
              } as never)
            }
          />
        </View>
      </View>

      {checks.length > 0 ? (
      <View style={styles.card}>
        <View style={styles.cardHead}>
          <Text style={styles.cardEyebrow}>Complétude</Text>
          <Text style={styles.cardPct}>{readyPct} %</Text>
        </View>
        <View style={styles.barTrack} accessibilityRole="progressbar">
          <View style={[styles.barFill, { width: `${readyPct}%` }]} />
        </View>
        <Text style={styles.cardHint}>
          {missing.length === 0
            ? 'Profil prêt à être montré au public.'
            : `${missing.length} élément${missing.length > 1 ? 's' : ''} à compléter pour une vitrine solide.`}
        </Text>
        {missing.slice(0, 4).map((item) => (
          <PressableClean
            key={item.id}
            style={styles.gapRow}
            onPress={() => router.push(MODIFIER as never)}
            pressedOpacity={0.9}
            accessibilityRole="button"
            accessibilityLabel={`Compléter ${item.label}`}
          >
            <InvoraIcon name="alert-circle" size={16} color={colors.warning} />
            <Text style={styles.gapLabel}>{item.label}</Text>
            <Text style={styles.gapCta}>Compléter</Text>
          </PressableClean>
        ))}
      </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.cardEyebrow}>Identité lieu</Text>
        <Text style={styles.idLead}>
          Ce que le visiteur voit d’abord : votre nom, votre code, votre lien.
        </Text>
        {lieuCode ? (
          <VenueDiscoveryCodeChip code={lieuCode} style={styles.codeChip} />
        ) : (
          <Text style={styles.muted}>Code LIEU en cours d’attribution.</Text>
        )}
        {vitrineUrl ? (
          <PressableClean
            style={styles.linkRow}
            onPress={() => void copyLink()}
            pressedOpacity={0.9}
            accessibilityRole="button"
            accessibilityLabel="Partager le lien vitrine"
          >
            <InvoraIcon name="copy-link" size={16} color={colors.goldSoft} />
            <Text style={styles.linkTxt} numberOfLines={1}>
              {vitrineUrl.replace(/^https?:\/\//i, '')}
            </Text>
          </PressableClean>
        ) : null}
        <View style={styles.qrBox}>
          <InvoraSealQr
            value={vitrineUrl ?? `invora://venue/${venue.id}`}
            size={168}
            accent={colors.warmForeground}
            variant="scan"
            label="Scanner pour ouvrir la vitrine"
          />
        </View>
      </View>

      <View style={styles.actions}>
        <ActionRow
          icon="share"
          title="Partager l’établissement"
          subtitle="Lien public, sans données privées"
          onPress={() => void onShare()}
        />
        <ActionRow
          icon="image"
          title="Cartes sociales"
          subtitle="Visuels prêts pour Instagram, Facebook, Snapchat"
          onPress={() => router.push(`${BASE}/cartes-sociales` as never)}
        />
        <ActionRow
          icon="person-circle"
          title="Compte personnel"
          subtitle="Identité INVORA, distincte de ce lieu"
          onPress={() => router.push('/(tabs)/compte' as never)}
        />
      </View>
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  body: {
    paddingBottom: spacing.xxl,
  },
  heroWrap: {
    marginBottom: spacing.md,
  },
  hero: {
    height: 210,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  heroBadges: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.screenGutter,
    flexDirection: 'row',
    gap: 8,
  },
  identity: {
    marginTop: -44,
    paddingHorizontal: spacing.screenGutter,
    alignItems: 'flex-start',
  },
  logo: {
    marginBottom: spacing.sm,
  },
  kicker: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.goldSoft,
    marginBottom: 6,
  },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 28,
    lineHeight: 32,
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  place: {
    marginTop: 8,
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  placeMuted: {
    marginTop: 8,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textMuted,
  },
  ctaPair: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: spacing.screenGutter,
    marginBottom: spacing.lg,
  },
  ctaFlex: {
    flex: 1,
  },
  card: {
    marginHorizontal: spacing.screenGutter,
    marginBottom: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    gap: 10,
    ...shadows.card,
  },
  cardHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  cardEyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.goldSoft,
  },
  cardPct: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  barTrack: {
    height: 6,
    borderRadius: 99,
    backgroundColor: colors.surfaceElevated,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 99,
    backgroundColor: colors.gold,
  },
  cardHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  gapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
  },
  gapLabel: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textPrimary,
  },
  gapCta: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.goldSoft,
  },
  idLead: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  muted: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textMuted,
  },
  codeChip: {
    alignSelf: 'flex-start',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
  },
  linkTxt: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
  },
  qrBox: {
    alignItems: 'center',
    paddingTop: 4,
  },
  actions: {
    marginHorizontal: spacing.screenGutter,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSubtle,
  },
  rowCopy: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  rowSub: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
}));
