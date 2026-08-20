import { useCallback, useMemo, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Linking, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { PressableClean } from '@/components/PressableClean';
import { PublicVenueGallery } from '@/components/visitor/PublicVenueGallery';
import { VenueLocationSection } from '@/components/visitor/VenueLocationSection';
import { VisitorShareActions } from '@/components/visitor/VisitorShareActions';
import { Badge } from '@/components/ux/Badge';
import { BraiseText } from '@/components/ux/BraiseText';
import { CtaButton } from '@/components/ux/CtaButton';
import { FadingRule } from '@/components/ux/FadingRule';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { InvoraBrandMark } from '@/components/ux/InvoraBrandMark';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { useAuth } from '@/contexts/AuthContext';
import { usePublishedVenueProfile } from '@/hooks/usePublishedVenueProfile';
import { useVisitorLocation } from '@/hooks/useVisitorLocation';
import { findPinnedInvoraEvent, pinInvoraEventToAgenda } from '@/lib/agenda-pin';
import { formatExplorerMinPrice } from '@/lib/explorer-advanced-filters';
import { feedback } from '@/lib/feedback';
import { formatFcfa } from '@/lib/format-fcfa';
import { distanceLabelBetween, isValidGeoPoint } from '@/lib/geo-distance';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import { isComeWithMeParam } from '@/lib/visitor-come';
import { formatVisitorShareDate } from '@/lib/visitor-share';
import {
  buildVenueActivityLines,
  buildVenuePublicEvents,
  combineVenueAbout,
  formatOfferSaleWindow,
  formatVenueEventWhen,
  resolvePublicVenueMedia,
  sanitizePublicWebsite,
  sanitizeSocialLinks,
  truncateAbout,
  venueHasPracticalInfo,
} from '@/lib/venue-public-profile';
import type { PublicOffer } from '@/services/venue-discovery.service';
import { ESTABLISHMENT_TYPE_LABEL, type EstablishmentType } from '@/types/professional-application';
import { colors, fonts, gradients, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

function typeLabel(type: string | null | undefined): string | null {
  if (!type) return null;
  return (ESTABLISHMENT_TYPE_LABEL as Record<string, string>)[type as EstablishmentType] ?? type;
}

function OfferRow({
  offer,
  selected,
  onSelect,
}: {
  offer: PublicOffer;
  selected: boolean;
  onSelect: () => void;
}) {
  const availability =
    offer.quantity == null
      ? 'Disponible'
      : offer.remaining && offer.remaining > 0
        ? `${offer.remaining} restant(s)`
        : 'Épuisé';
  const soldOut = offer.quantity != null && (offer.remaining ?? 0) <= 0;
  const saleWindow = formatOfferSaleWindow(offer.saleStartsAt, offer.saleEndsAt);

  return (
    <PressableClean
      onPress={onSelect}
      pressedOpacity={0.94}
      disabled={soldOut}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled: soldOut }}
      accessibilityLabel={`${offer.name}, ${soldOut ? 'épuisé' : offer.priceFcfa === 0 ? 'gratuit' : formatFcfa(offer.priceFcfa)}`}
    >
      <SurfaceCard elevated style={[styles.card, selected && styles.cardOn]}>
        <View style={styles.cardTop}>
          <Badge
            label={offer.productKind === 'pass' ? 'PASS' : 'BILLET'}
            tone={offer.productKind === 'pass' ? 'accent' : 'neutral'}
          />
          <Badge
            label={availability}
            tone={soldOut ? 'error' : availability === 'Disponible' ? 'success' : 'warning'}
          />
        </View>
        <View style={styles.cardTitleRow}>
          <Text style={styles.cardTitle}>{offer.name}</Text>
          <Text style={styles.cardPrice}>
            {offer.priceFcfa === 0 ? 'Gratuit' : formatFcfa(offer.priceFcfa)}
          </Text>
        </View>
        {offer.description ? <Text style={styles.cardDesc}>{offer.description}</Text> : null}
        {offer.conditions ? <Text style={styles.cardMeta}>Conditions : {offer.conditions}</Text> : null}
        {saleWindow ? <Text style={styles.cardMeta}>{saleWindow}</Text> : null}
        {offer.productKind === 'pass' && (offer.validFrom || offer.validUntil) ? (
          <Text style={styles.cardMeta}>
            Valable {offer.validFrom ? `du ${new Date(offer.validFrom).toLocaleDateString('fr-FR')} ` : ''}
            {offer.validUntil ? `au ${new Date(offer.validUntil).toLocaleDateString('fr-FR')}` : ''}
          </Text>
        ) : null}
        {selected && !soldOut ? <Text style={styles.cardPick}>Sélectionné</Text> : null}
      </SurfaceCard>
    </PressableClean>
  );
}

function InfoRow({
  icon,
  label,
  value,
  onPress,
  accessibilityLabel,
}: {
  icon: 'time' | 'chatbubble' | 'mail' | 'open' | 'people' | 'business';
  label: string;
  value: string;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  const inner = (
    <>
      <InvoraIcon name={icon} size={16} color={colors.goldSoft} />
      <View style={styles.infoCopy}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </>
  );
  if (!onPress) {
    return (
      <View style={styles.infoRow} accessible accessibilityLabel={`${label} : ${value}`}>
        {inner}
      </View>
    );
  }
  return (
    <PressableClean
      style={styles.infoRow}
      onPress={onPress}
      pressedOpacity={0.88}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? `${label} : ${value}`}
    >
      {inner}
    </PressableClean>
  );
}

function VenueHeroFallback({ title }: { title: string }) {
  useTheme();
  return (
    <View style={styles.heroMedia} accessibilityLabel={`${title}, aucune photo publique`}>
      <LinearGradient
        colors={[...gradients.hero]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={[...gradients.heroScrim]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View style={styles.heroFallbackCopy}>
        <InvoraBrandMark variant="lockup" height={34} luminous style={styles.brandMark} />
        <Text style={styles.heroFallbackTitle} numberOfLines={2}>
          {title}
        </Text>
      </View>
    </View>
  );
}

/** Profil public établissement — vitrine visiteur (Phase 8). */
export function PublicVenueOffersWorkspace() {
  useTheme();
  const router = useRouter();
  const { eventId, title, come } = useLocalSearchParams<{
    eventId: string;
    title?: string;
    come?: string | string[];
  }>();
  const comeWithMe = isComeWithMeParam(come);
  const eventIdStr = eventId ? String(eventId) : '';
  const visitorLoc = useVisitorLocation({ autoRequest: true });
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const profile = usePublishedVenueProfile(eventIdStr);
  const [refreshing, setRefreshing] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [pinBusy, setPinBusy] = useState(false);
  const [pickedOfferId, setPickedOfferId] = useState<string | null>(null);

  const venue = profile.venue;
  const displayTitle = venue?.title || title || 'Établissement';

  const pinQuery = useQuery({
    queryKey: ['agenda-pin', eventIdStr, user?.id],
    queryFn: () => findPinnedInvoraEvent(eventIdStr),
    enabled: !!user && !!eventIdStr && !!venue?.startsAt,
    staleTime: 30_000,
  });

  useFocusEffect(
    useCallback(() => {
      void profile.refetch();
    }, [eventIdStr]),
  );

  async function onRefresh() {
    setRefreshing(true);
    await profile.refetch();
    if (user && venue?.startsAt) await pinQuery.refetch();
    setRefreshing(false);
  }

  const media = useMemo(
    () =>
      resolvePublicVenueMedia({
        coverUrl: venue?.coverUrl,
        galleryUrls: venue?.galleryUrls,
        resolveUri: resolveEventCoverUri,
      }),
    [venue?.coverUrl, venue?.galleryUrls],
  );

  const aboutText = useMemo(
    () =>
      combineVenueAbout({
        description: venue?.description,
        about: venue?.about,
        history: venue?.history,
      }),
    [venue?.description, venue?.about, venue?.history],
  );
  const aboutBlock = truncateAbout(aboutText);

  const events = useMemo(
    () =>
      venue
        ? buildVenuePublicEvents({
            id: venue.id,
            title: venue.title,
            startsAt: venue.startsAt,
            endsAt: venue.endsAt,
            locationAddress: venue.locationAddress,
            city: venue.city,
            minPriceCents: venue.minPriceCents,
            hasAvailableOffer: venue.hasAvailableOffer,
          })
        : [],
    [venue],
  );

  const socials = useMemo(() => sanitizeSocialLinks(venue?.socialLinks), [venue?.socialLinks]);
  const website = sanitizePublicWebsite(venue?.website);
  const category = typeLabel(venue?.establishmentType);
  const priceLabel = formatExplorerMinPrice(venue?.minPriceCents);
  const placeLabel = [venue?.locationAddress, venue?.city].filter(Boolean).join(' · ') || null;
  const dateLabel = formatVisitorShareDate(venue?.startsAt);
  const shareMode = venue?.startsAt ? 'event' : 'venue';
  const venuePoint =
    venue?.locationLat != null && venue?.locationLng != null
      ? { lat: venue.locationLat, lng: venue.locationLng }
      : null;
  const distanceLabel =
    isValidGeoPoint(venuePoint) && visitorLoc.coords
      ? distanceLabelBetween(visitorLoc.coords, venuePoint)
      : null;
  const activityLines = buildVenueActivityLines({
    offerCount: profile.offers.length,
    hasAvailableOffer: Boolean(venue?.hasAvailableOffer),
    hasEvent: events.length > 0,
    minPriceLabel: priceLabel,
  });
  const hasPractical = venueHasPracticalInfo({
    openingHours: venue?.openingHours,
    contactPhone: venue?.contactPhone,
    contactEmail: venue?.contactEmail,
    website,
    accessibility: venue?.accessibility,
    parking: venue?.parking,
    socialCount: socials.length,
  });
  const buyableOffers = useMemo(
    () =>
      profile.offers.filter(
        (offer) => offer.quantity == null || (offer.remaining ?? 0) > 0,
      ),
    [profile.offers],
  );
  const featuredOffer = useMemo(() => {
    if (buyableOffers.length === 0) return null;
    return [...buyableOffers].sort((a, b) => a.priceFcfa - b.priceFcfa)[0] ?? null;
  }, [buyableOffers]);
  const selectedOffer =
    buyableOffers.find((offer) => offer.id === pickedOfferId) ?? featuredOffer;

  async function onPinAgenda() {
    if (!eventIdStr || pinBusy || pinQuery.data) return;
    setPinBusy(true);
    try {
      await pinInvoraEventToAgenda(eventIdStr);
      feedback.success('Ajouté à mon agenda');
      await queryClient.invalidateQueries({ queryKey: ['calendar'] });
      await pinQuery.refetch();
    } catch (err) {
      feedback.error(err instanceof Error ? err.message : 'Action impossible');
    } finally {
      setPinBusy(false);
    }
  }

  if (!eventIdStr) {
    return (
      <EmptyState
        icon="business"
        title="Établissement introuvable"
        description="Le lien ne contient pas d’identifiant de lieu."
      />
    );
  }

  if (profile.loading && !venue) {
    return <LoadingState message="Chargement du profil…" />;
  }

  if (profile.venueError) {
    return (
      <ErrorState
        message="Impossible de charger cet établissement. Vérifiez votre connexion."
        onRetry={() => void profile.refetch()}
      />
    );
  }

  if (!venue) {
    return (
      <EmptyState
        icon="business"
        title="Établissement introuvable"
        description="Ce lieu n’est pas publié ou n’existe pas."
        actionLabel="Retour à Explorer"
        onAction={() => router.replace('/(tabs)/explorer' as never)}
      />
    );
  }

  const pinned = Boolean(pinQuery.data);

  function openCheckout(offerId: string) {
    router.push({
      pathname: '/(tabs)/explorer/etablissement/checkout/[offerId]' as never,
      params: { offerId, eventId, title: displayTitle },
    } as never);
  }

  const offersBlock =
    profile.offersQuery.isLoading ? (
      <LoadingState message="Chargement des offres…" />
    ) : profile.offersError ? (
      <ErrorState
        message="Impossible de charger les offres."
        onRetry={() => void profile.offersQuery.refetch()}
      />
    ) : profile.offers.length === 0 ? (
      <EmptyState
        icon="ticket"
        title="Aucune offre disponible"
        description="Cet établissement n’a pas encore publié de billet ou de pass."
      />
    ) : (
      <View style={styles.list}>
        {profile.offers.map((offer) => (
          <OfferRow
            key={offer.id}
            offer={offer}
            selected={selectedOffer?.id === offer.id}
            onSelect={() => {
              if (offer.quantity != null && (offer.remaining ?? 0) <= 0) return;
              setPickedOfferId(offer.id);
            }}
          />
        ))}
      </View>
    );

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} />}
    >
      {media.cover ? (
        <View style={styles.heroMedia}>
          <Image
            source={{ uri: media.cover }}
            style={styles.heroImage}
            contentFit="cover"
            recyclingKey={`hero-${venue.id}`}
            accessibilityLabel={`Photo de ${displayTitle}`}
            transition={200}
          />
          <LinearGradient
            colors={[...gradients.heroScrim]}
            locations={[0, 0.55, 1]}
            style={styles.heroScrim}
            pointerEvents="none"
          />
        </View>
      ) : (
        <VenueHeroFallback title={displayTitle} />
      )}

      {media.gallery.length > 1 ? (
        <PublicVenueGallery uris={media.gallery} venueTitle={displayTitle} />
      ) : null}

      <View style={styles.identity}>
        <View style={styles.heroTop}>
          <View style={styles.heroCopy}>
            <BraiseText variant="overline" muted>
              Établissement
            </BraiseText>
            <BraiseText variant="h1">{displayTitle}</BraiseText>
          </View>
        </View>
        <View style={styles.metaRow}>
          {category ? <Badge label={category} tone="accent" /> : null}
          {venue.hasAvailableOffer ? <Badge label="Disponible" tone="success" /> : null}
          {priceLabel ? <Badge label={priceLabel} tone="neutral" /> : null}
        </View>
        {placeLabel ? (
          <Text style={styles.placeLine} accessibilityLabel={`Lieu : ${placeLabel}`}>
            {placeLabel}
          </Text>
        ) : null}
        {distanceLabel ? (
          <Text style={styles.distance} accessibilityLabel={`Distance ${distanceLabel} de vous`}>
            {distanceLabel} de vous
          </Text>
        ) : null}
        {selectedOffer ? (
          <CtaButton
            label="Acheter"
            variant="braise"
            onPress={() => openCheckout(selectedOffer.id)}
          />
        ) : profile.offers.length > 0 ? (
          <CtaButton label="Épuisé" variant="secondary" disabled onPress={() => undefined} />
        ) : null}
        <FadingRule inset />
      </View>

      <VenueLocationSection
        compact
        title={displayTitle}
        address={venue.locationAddress}
        city={venue.city}
        locationLat={venue.locationLat}
        locationLng={venue.locationLng}
        visitorCoords={visitorLoc.coords}
      />

      <SectionHeader eyebrow="Offres" title="Billets & Pass" titleVariant="braise" monoEyebrow />
      {offersBlock}

      {comeWithMe ? (
        <SurfaceCard elevated style={styles.comeCard}>
          <Badge label="Viens avec moi" tone="accent" />
          <BraiseText variant="body" accessibilityRole="text">
            Quelqu’un vous invite à découvrir {displayTitle}. Explorez le lieu, puis réservez votre
            propre billet si une offre est disponible.
          </BraiseText>
        </SurfaceCard>
      ) : null}

      <VisitorShareActions
        mode={shareMode}
        venue={{
          eventId: eventIdStr,
          title: displayTitle,
          address: venue.locationAddress,
          city: venue.city,
        }}
        event={{
          eventId: eventIdStr,
          title: displayTitle,
          location: placeLabel,
          dateLabel,
          startsAt: venue.startsAt,
        }}
        showComeWithMe
      />

      <SectionHeader eyebrow="À propos" title="Le lieu" titleVariant="braise" monoEyebrow />
      {aboutBlock.full ? (
        <SurfaceCard elevated style={styles.aboutCard}>
          <Text style={styles.aboutText}>{aboutOpen ? aboutBlock.full : aboutBlock.preview}</Text>
          {aboutBlock.truncated ? (
            <PressableClean
              onPress={() => setAboutOpen((v) => !v)}
              pressedOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel={aboutOpen ? 'Réduire la description' : 'Voir plus'}
              style={styles.seeMore}
            >
              <Text style={styles.seeMoreTxt}>{aboutOpen ? 'Réduire' : 'Voir plus'}</Text>
            </PressableClean>
          ) : null}
        </SurfaceCard>
      ) : (
        <EmptyState
          icon="newspaper"
          title="Pas encore de présentation"
          description="Cet établissement n’a pas publié de description."
        />
      )}

      <SectionHeader
        eyebrow="Découvrir"
        title="Ce qu’on peut y faire"
        titleVariant="braise"
        monoEyebrow
      />
      {activityLines.length > 0 ? (
        <SurfaceCard elevated style={styles.activityCard}>
          {activityLines.map((line) => (
            <Text key={line} style={styles.activityLine}>
              {line}
            </Text>
          ))}
        </SurfaceCard>
      ) : (
        <EmptyState
          icon="sparkles"
          title="Rien de publié pour l’instant"
          description="Aucune offre ni événement n’est encore annoncé."
        />
      )}

      <SectionHeader
        eyebrow="Agenda"
        title="Événements à venir"
        titleVariant="braise"
        monoEyebrow
      />
      {events.length === 0 ? (
        <EmptyState
          icon="calendar"
          title="Aucun événement annoncé"
          description="Ce lieu n’a pas encore de date publique."
        />
      ) : (
        <View style={styles.list}>
          {events.map((ev) => {
            const when = formatVenueEventWhen(ev.startsAt);
            const evPrice = formatExplorerMinPrice(ev.minPriceCents);
            return (
              <SurfaceCard key={ev.eventId} elevated style={styles.card}>
                <Badge label="Événement" tone="accent" />
                <Text style={styles.cardTitle}>{ev.title}</Text>
                {when ? (
                  <Text style={styles.cardDesc} accessibilityLabel={`${when.date}, ${when.time}`}>
                    {when.date}
                    {'\n'}
                    {when.time}
                  </Text>
                ) : null}
                {ev.location ? <Text style={styles.cardMeta}>{ev.location}</Text> : null}
                <View style={styles.metaRow}>
                  {evPrice ? <Badge label={evPrice} tone="neutral" /> : null}
                  {ev.hasAvailableOffer ? (
                    <Badge label="Places disponibles" tone="success" />
                  ) : null}
                </View>
                {user && ev.startsAt ? (
                  <CtaButton
                    label={pinned ? 'Déjà dans mon agenda' : 'Ajouter à mon agenda'}
                    onPress={() => void onPinAgenda()}
                    disabled={pinBusy || pinQuery.isLoading || pinned}
                    variant={pinned ? 'secondary' : 'braise'}
                    style={styles.buyBtn}
                  />
                ) : null}
              </SurfaceCard>
            );
          })}
        </View>
      )}

      {hasPractical ? (
        <>
          <SectionHeader
            eyebrow="Pratique"
            title="Informations utiles"
            titleVariant="braise"
            monoEyebrow
          />
          <SurfaceCard elevated style={styles.practicalCard}>
            {venue.openingHours ? (
              <InfoRow icon="time" label="Horaires" value={venue.openingHours} />
            ) : null}
            {venue.contactPhone ? (
              <InfoRow
                icon="chatbubble"
                label="Téléphone"
                value={venue.contactPhone}
                onPress={() =>
                  void Linking.openURL(`tel:${venue.contactPhone!.replace(/\s+/g, '')}`)
                }
                accessibilityLabel={`Appeler ${venue.contactPhone}`}
              />
            ) : null}
            {venue.contactEmail ? (
              <InfoRow
                icon="mail"
                label="E-mail"
                value={venue.contactEmail}
                onPress={() => void Linking.openURL(`mailto:${venue.contactEmail}`)}
                accessibilityLabel={`Écrire à ${venue.contactEmail}`}
              />
            ) : null}
            {website ? (
              <InfoRow
                icon="open"
                label="Site web"
                value={website.replace(/^https?:\/\//i, '')}
                onPress={() => void Linking.openURL(website)}
                accessibilityLabel="Ouvrir le site web"
              />
            ) : null}
            {venue.accessibility ? (
              <InfoRow icon="people" label="Accessibilité" value={venue.accessibility} />
            ) : null}
            {venue.parking ? (
              <InfoRow icon="business" label="Parking" value={venue.parking} />
            ) : null}
            {socials.map((s) => (
              <InfoRow
                key={s.url}
                icon="open"
                label={s.label}
                value={s.url.replace(/^https?:\/\//i, '')}
                onPress={() => void Linking.openURL(s.url)}
                accessibilityLabel={`Ouvrir ${s.label}`}
              />
            ))}
          </SurfaceCard>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  body: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.md,
    paddingBottom: 64,
    gap: spacing.md,
  },
  heroMedia: {
    height: 220,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
  },
  heroImage: { width: '100%', height: '100%' },
  heroScrim: { ...StyleSheet.absoluteFillObject },
  heroFallbackCopy: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.md,
    gap: 4,
  },
  brandMark: {
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  heroFallbackTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 28,
    lineHeight: 32,
    color: colors.textPrimary,
  },
  comeCard: { gap: spacing.sm },
  identity: { gap: 8 },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  heroCopy: { flex: 1, minWidth: 0, gap: 4 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  placeLine: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  distance: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    letterSpacing: 0.4,
    color: colors.goldSoft,
  },
  aboutCard: { gap: spacing.sm },
  aboutText: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  seeMore: { minHeight: 44, justifyContent: 'center' },
  seeMoreTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.accent,
  },
  activityCard: { gap: 8 },
  activityLine: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textPrimary,
  },
  list: { gap: spacing.cardGap },
  card: { gap: 8 },
  cardOn: {
    borderWidth: 1,
    borderColor: colors.goldSoft,
  },
  cardPick: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.goldSoft,
  },
  buyBtn: { marginTop: spacing.xs },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cardTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cardTitle: {
    flex: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  cardPrice: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
  cardDesc: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  cardMeta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
  practicalCard: { gap: spacing.sm },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    minHeight: 44,
    paddingVertical: 4,
  },
  infoCopy: { flex: 1, minWidth: 0, gap: 2 },
  infoLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 0.4,
    color: colors.textMuted,
  },
  infoValue: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textPrimary,
  },
}));
