import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Animated,
  Linking,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { PressableClean } from '@/components/PressableClean';
import { PublicVenueGallery } from '@/components/visitor/PublicVenueGallery';
import { VenueDiscoveryCodeChip } from '@/components/visitor/VenueDiscoveryCodeChip';
import { VenueContactBand, type VenueContactBandItem } from '@/components/visitor/VenueContactBand';
import { VenueLogoMedallion } from '@/components/visitor/VenueLogoMedallion';
import { VenueVitrineSection } from '@/components/visitor/VenueVitrineSection';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { VenueStaticMap } from '@/components/ux/VenueStaticMap';
import { useAuth } from '@/contexts/AuthContext';
import { usePublishedVenueProfile } from '@/hooks/usePublishedVenueProfile';
import { useVisitorLocation } from '@/hooks/useVisitorLocation';
import { findPinnedInvoraEvent, pinInvoraEventToAgenda } from '@/lib/agenda-pin';
import { formatExplorerMinPrice } from '@/lib/explorer-advanced-filters';
import { feedback } from '@/lib/feedback';
import { formatFcfa } from '@/lib/format-fcfa';
import { visitorTotalFcfa } from '@/lib/vendre-pricing';
import { distanceLabelBetween, isValidGeoPoint } from '@/lib/geo-distance';
import { openAddressInMaps, openDirectionsTo } from '@/lib/open-directions';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import { atmospherePage, VITRINE, vitrineFonts } from '@/lib/venue-vitrine-theme';
import { inviteComeBannerText } from '@/lib/invite-entry';
import { isComeWithMeParam } from '@/lib/visitor-come';
import { formatVisitorShareDate, notifyComeWithMeShare, shareComeWithMe, shareEventPublic, shareVenuePublic } from '@/lib/visitor-share';
import {
  buildVenuePublicEvents,
  combineVenueAbout,
  formatOfferSaleWindow,
  formatVenueAccessSections,
  formatVenueEventWhen,
  resolvePublicVenueMedia,
  sanitizePublicWebsite,
  sanitizeSocialLinks,
  truncateAbout,
  venueHasPracticalInfo,
  venueHasContactInfo,
  type VenueAccessBullet,
  type VenuePublicEventCard,
} from '@/lib/venue-public-profile';
import type { PublicOffer } from '@/services/venue-discovery.service';
import { ESTABLISHMENT_TYPE_LABEL, type EstablishmentType } from '@/types/professional-application';
import { spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

function typeLabel(type: string | null | undefined): string | null {
  if (!type) return null;
  return (ESTABLISHMENT_TYPE_LABEL as Record<string, string>)[type as EstablishmentType] ?? type;
}

function VenueAccessGuidanceBlock({
  title,
  body,
  bullets,
  icon,
}: {
  title: string;
  body: string | null;
  bullets?: VenueAccessBullet[];
  icon: 'qr' | 'location';
}) {
  if (!body && (!bullets || bullets.length === 0)) return null;
  return (
    <View style={styles.accessCard}>
      <View style={styles.accessCardHead}>
        <InvoraIcon name={icon === 'qr' ? 'scan' : 'information-circle'} size={18} color={VITRINE.accent} />
        <Text style={styles.accessCardTitle}>{title}</Text>
      </View>
      {body ? <Text style={styles.accessCardBody}>{body}</Text> : null}
      {bullets?.map((b) => (
        <Text key={b.label} style={styles.accessBullet}>
          · {b.label}
        </Text>
      ))}
    </View>
  );
}

function OfferChip({
  offer,
  selected,
  onSelect,
}: {
  offer: PublicOffer;
  selected: boolean;
  onSelect: () => void;
}) {
  const soldOut = offer.quantity != null && (offer.remaining ?? 0) <= 0;
  const price =
    offer.priceFcfa === 0 ? 'Gratuit' : formatFcfa(visitorTotalFcfa(offer.priceFcfa));
  const saleWindow = formatOfferSaleWindow(offer.saleStartsAt, offer.saleEndsAt);

  return (
    <PressableClean
      onPress={onSelect}
      pressedOpacity={0.94}
      disabled={soldOut}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled: soldOut }}
      accessibilityLabel={`${offer.name}, ${soldOut ? 'épuisé' : price}`}
      style={[styles.offerChip, selected && styles.offerChipOn, soldOut && styles.offerChipSold]}
    >
      <View style={styles.offerChipTop}>
        <Text
          style={[
            styles.offerKind,
            offer.productKind === 'pass' ? styles.offerKindPass : styles.offerKindEntry,
            soldOut && styles.offerMuted,
          ]}
        >
          {soldOut ? 'ÉPUISÉ' : offer.productKind === 'pass' ? 'PASS' : 'ENTRÉE'}
        </Text>
        <Text style={[styles.offerPrice, soldOut && styles.offerMuted]} numberOfLines={1}>
          {soldOut ? '—' : price}
        </Text>
      </View>
      <Text style={styles.offerName} numberOfLines={1}>
        {offer.name}
      </Text>
      {selected && !soldOut && offer.description ? (
        <Text style={styles.offerDesc} numberOfLines={1}>
          {offer.description}
        </Text>
      ) : null}
      {saleWindow ? <Text style={styles.offerMeta}>{saleWindow}</Text> : null}
    </PressableClean>
  );
}

function EventRailCard({
  ev,
  pinned,
  pinBusy,
  canPin,
  onPin,
}: {
  ev: VenuePublicEventCard;
  pinned: boolean;
  pinBusy: boolean;
  canPin: boolean;
  onPin: () => void;
}) {
  const when = formatVenueEventWhen(ev.startsAt);
  const evPrice = formatExplorerMinPrice(ev.minPriceCents);

  return (
    <View style={styles.eventCard}>
      <Text style={styles.eventEyebrow}>À venir</Text>
      <Text style={styles.eventTitle} numberOfLines={2}>
        {ev.title}
      </Text>
      {when ? (
        <Text style={styles.eventWhen} accessibilityLabel={`${when.date}, ${when.time}`}>
          {when.date}
          {'\n'}
          {when.time}
        </Text>
      ) : null}
      {ev.location ? (
        <Text style={styles.eventMeta} numberOfLines={2}>
          {ev.location}
        </Text>
      ) : null}
      <View style={styles.eventMetaRow}>
        {evPrice ? <Text style={styles.eventTag}>{evPrice}</Text> : null}
        {ev.hasAvailableOffer ? (
          <Text style={[styles.eventTag, styles.eventTagLive]}>Places ouvertes</Text>
        ) : null}
      </View>
      {canPin ? (
        <CtaButton
          label={pinned ? 'Dans mon agenda' : 'Ajouter à mon agenda'}
          onPress={onPin}
          disabled={pinBusy || pinned}
          loading={pinBusy}
          variant={pinned ? 'secondary' : 'glass'}
          size="sm"
        />
      ) : null}
    </View>
  );
}

function VenueMapBlock({
  title,
  address,
  city,
  locationLat,
  locationLng,
  visitorCoords,
}: {
  title: string;
  address?: string | null;
  city?: string | null;
  locationLat?: number | null;
  locationLng?: number | null;
  visitorCoords?: { lat: number; lng: number } | null;
}) {
  const point =
    locationLat != null && locationLng != null
      ? { lat: locationLat, lng: locationLng }
      : null;
  const hasCoords = isValidGeoPoint(point);
  const placeLine = [address, city].filter(Boolean).join(' · ') || null;
  const distanceLabel =
    hasCoords && visitorCoords && point
      ? distanceLabelBetween(visitorCoords, point)
      : null;

  if (!placeLine && !hasCoords) {
    return <Text style={styles.emptyInline}>Localisation non renseignée.</Text>;
  }

  async function onGo() {
    if (hasCoords && point) {
      const res = await openDirectionsTo(point, title);
      if (!res.opened) feedback.error(res.error ?? 'Itinéraire indisponible');
      return;
    }
    if (placeLine) {
      const ok = await openAddressInMaps(placeLine);
      if (!ok) feedback.error('Impossible d’ouvrir Maps');
    }
  }

  return (
    <View style={styles.mapBlock}>
      {hasCoords && point ? (
        <PressableClean onPress={() => void onGo()} pressedOpacity={0.96}>
          <VenueStaticMap
            lat={point.lat}
            lng={point.lng}
            height={148}
            accessibilityLabel={`Carte de ${title}`}
          />
        </PressableClean>
      ) : null}
      <View style={styles.mapCopy}>
        <InvoraIcon name="location" size={16} color={VITRINE.accent} />
        <View style={styles.mapTextCol}>
          {placeLine ? (
            <Text style={styles.mapAddr} numberOfLines={3}>
              {placeLine}
            </Text>
          ) : null}
          {distanceLabel ? (
            <Text style={styles.mapDist}>{distanceLabel} de vous</Text>
          ) : null}
        </View>
      </View>
      <View style={styles.mapCta}>
        <CtaButton label="S’y rendre" variant="glass" size="sm" onPress={() => void onGo()} />
      </View>
    </View>
  );
}

function InfoLine({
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
      <InvoraIcon name={icon} size={16} color={VITRINE.accent} />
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

/** Profil public établissement — vitrine visiteur (chrome Braise). */
export function PublicVenueOffersWorkspace() {
  useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height: winH } = useWindowDimensions();
  const { eventId, title, come, from } = useLocalSearchParams<{
    eventId: string;
    title?: string;
    come?: string | string[];
    from?: string | string[];
  }>();
  const comeWithMe = isComeWithMeParam(come);
  const fromRaw = Array.isArray(from) ? from[0] : from;
  const eventIdStr = eventId ? String(eventId) : '';
  const visitorLoc = useVisitorLocation({ autoRequest: true });
  const { user, profile: accountProfile } = useAuth();
  const queryClient = useQueryClient();
  const profile = usePublishedVenueProfile(eventIdStr);
  const [refreshing, setRefreshing] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [pinBusy, setPinBusy] = useState(false);
  const [pickedOfferId, setPickedOfferId] = useState<string | null>(null);
  const [comeBusy, setComeBusy] = useState(false);

  const reveal = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(reveal, {
      toValue: 1,
      duration: 520,
      useNativeDriver: true,
    }).start();
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.035, duration: 1400, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 1400, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [reveal, pulse]);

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
  const accessSections = useMemo(
    () =>
      formatVenueAccessSections({
        afterPurchaseInvora: venue?.afterPurchaseInvora,
        onSiteOnly: venue?.onSiteOnly,
        venueFlags: venue?.venueFlags,
      }),
    [venue?.afterPurchaseInvora, venue?.onSiteOnly, venue?.venueFlags],
  );
  const logoUri = useMemo(
    () => (venue?.logoUrl?.trim() ? resolveEventCoverUri(venue.logoUrl) : null),
    [venue?.logoUrl],
  );
  const hasPractical = venueHasPracticalInfo({
    openingHours: venue?.openingHours,
    accessibility: venue?.accessibility,
    parking: venue?.parking,
  });
  const hasContact = venueHasContactInfo({
    contactPhone: venue?.contactPhone,
    contactEmail: venue?.contactEmail,
    website,
    socialCount: socials.length,
  });
  const contactItems = useMemo((): VenueContactBandItem[] => {
    if (!venue) return [];
    const items: VenueContactBandItem[] = [];
    const phone = venue.contactPhone?.trim();
    if (phone) {
      items.push({
        id: 'phone',
        icon: 'chatbubble',
        label: phone,
        onPress: () => void Linking.openURL(`tel:${phone.replace(/\s+/g, '')}`),
      });
    }
    const mail = venue.contactEmail?.trim();
    if (mail) {
      items.push({
        id: 'email',
        icon: 'mail',
        label: mail,
        onPress: () => void Linking.openURL(`mailto:${mail}`),
      });
    }
    if (website) {
      items.push({
        id: 'website',
        icon: 'open',
        label: website.replace(/^https?:\/\//i, ''),
        onPress: () => void Linking.openURL(website),
      });
    }
    for (const social of socials) {
      items.push({
        id: social.url,
        icon: 'open',
        label: social.label,
        onPress: () => void Linking.openURL(social.url),
      });
    }
    return items;
  }, [socials, venue, website]);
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

  const supportLine = [category, venue?.city, distanceLabel ? `${distanceLabel} de vous` : null]
    .filter(Boolean)
    .join(' · ');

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

  async function onComeWithMe() {
    if (comeBusy) return;
    setComeBusy(true);
    try {
      const result = await shareComeWithMe({
        eventId: eventIdStr,
        title: displayTitle,
        location: placeLabel,
        dateLabel,
        startsAt: venue?.startsAt,
        fromName: accountProfile?.full_name?.trim() || null,
        slug: venue?.slug,
        discoveryCode: venue?.discoveryCode,
      });
      notifyComeWithMeShare(result);
    } finally {
      setComeBusy(false);
    }
  }

  async function onShareVenue() {
    const result =
      shareMode === 'venue'
        ? await shareVenuePublic({
            eventId: eventIdStr,
            title: displayTitle,
            address: venue?.locationAddress,
            city: venue?.city,
            slug: venue?.slug,
            discoveryCode: venue?.discoveryCode,
          })
        : await shareEventPublic({
            eventId: eventIdStr,
            title: displayTitle,
            location: placeLabel,
            dateLabel,
            startsAt: venue?.startsAt,
            slug: venue?.slug,
            discoveryCode: venue?.discoveryCode,
          });
    if (result === 'blocked') {
      feedback.error('Partage bloqué : données privées détectées.');
      return;
    }
    if (result === 'unavailable') {
      feedback.error('Partage indisponible sur cet appareil.');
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
  const heroH = Math.min(Math.max(winH * 0.48, 280), 420);

  function openCheckout() {
    router.push({
      pathname: '/(tabs)/explorer/etablissement/checkout' as never,
      params: { eventId, title: displayTitle },
    } as never);
  }

  const revealStyle = {
    opacity: reveal,
    transform: [
      {
        translateY: reveal.interpolate({
          inputRange: [0, 1],
          outputRange: [18, 0],
        }),
      },
    ],
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={[...atmospherePage.base]} style={StyleSheet.absoluteFill} />
      <LinearGradient
        colors={[...atmospherePage.top]}
        style={styles.atmosTop}
        pointerEvents="none"
      />

      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: 28 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} tintColor={VITRINE.accent} />
        }
      >
        {/* Hero plein écran — brand + titre + CTA */}
        <View style={[styles.hero, { height: heroH }]}>
          {media.cover ? (
            <Image
              source={{ uri: media.cover }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              recyclingKey={`hero-${venue.id}`}
              accessibilityLabel={`Photo de ${displayTitle}`}
              transition={220}
            />
          ) : (
            <LinearGradient
              colors={[VITRINE.surface2, VITRINE.bg, VITRINE.bgDeep]}
              start={{ x: 0.2, y: 0 }}
              end={{ x: 0.8, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          )}
          <LinearGradient
            colors={['rgba(15,13,12,0.15)', 'rgba(15,13,12,0.55)', VITRINE.bg]}
            locations={[0, 0.45, 1]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          <View style={styles.heroContent}>
            <View style={styles.heroSpacer} />
            <Animated.View style={[revealStyle, styles.heroIdentity]}>
              <VenueLogoMedallion
                uri={logoUri}
                size={84}
                label={`Logo de ${displayTitle}`}
                style={styles.heroLogo}
              />
              <View style={styles.heroTitleStack}>
                <Text style={styles.heroKicker}>{category || 'Établissement'}</Text>
                <Text style={styles.heroTitle} numberOfLines={3}>
                  {displayTitle}
                </Text>
              </View>
              {venue.discoveryCode ? (
                <VenueDiscoveryCodeChip code={venue.discoveryCode} variant="vitrine" />
              ) : null}
              {supportLine ? (
                <Text style={styles.heroSupport} numberOfLines={2}>
                  {supportLine}
                </Text>
              ) : null}
              <View style={styles.heroChips}>
                {venue.city ? <Text style={styles.heroChip}>{venue.city}</Text> : null}
                {distanceLabel ? <Text style={styles.heroChip}>{distanceLabel}</Text> : null}
                {venue.openingHours ? (
                  <Text style={styles.heroChip} numberOfLines={1}>
                    {venue.openingHours}
                  </Text>
                ) : null}
                {priceLabel ? <Text style={styles.heroChip}>Dès {priceLabel}</Text> : null}
              </View>
            </Animated.View>
          </View>
        </View>

        <Animated.View style={[styles.pad, revealStyle]}>
          {comeWithMe ? (
            <View style={styles.inviteStrip} accessibilityRole="text">
              <InvoraIcon name="heart" size={16} color={VITRINE.accent} />
              <Text style={styles.inviteTxt}>
                {inviteComeBannerText(displayTitle, fromRaw)}
              </Text>
            </View>
          ) : null}

          {/* CTA — Voir les billets (panier du lieu) puis Viens avec moi */}
          <View style={styles.ctaCluster}>
            {profile.offers.some((o) => o.remaining == null || (o.remaining ?? 0) > 0) ? (
              <CtaButton
                label="Voir les billets disponibles"
                variant="braise"
                size="lg"
                onPress={() => openCheckout()}
              />
            ) : profile.offers.length > 0 ? (
              <CtaButton label="Épuisé" variant="secondary" disabled onPress={() => undefined} />
            ) : null}

            <Animated.View style={{ transform: [{ scale: pulse }] }}>
              <PressableClean
                style={styles.magicBtn}
                onPress={() => void onComeWithMe()}
                disabled={comeBusy}
                pressedOpacity={0.9}
                accessibilityRole="button"
                accessibilityLabel="Viens avec moi — inviter quelqu’un"
              >
                <LinearGradient
                  colors={['rgba(227,171,85,0.22)', 'rgba(227,171,85,0.06)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.magicBtnInner}
                >
                  <InvoraIcon name="heart" size={18} color={VITRINE.accentText} />
                  <Text style={styles.magicLabel}>
                    {comeBusy ? 'Ouverture…' : 'Viens avec moi'}
                  </Text>
                </LinearGradient>
              </PressableClean>
            </Animated.View>

            {selectedOffer && priceLabel ? (
              <Text style={styles.ctaHint}>Accès sélectionné · {priceLabel}</Text>
            ) : null}
          </View>

          <VenueVitrineSection style={styles.sectionGap} label="Le lieu">
            {aboutBlock.full ? (
              <View style={styles.aboutBlock}>
                <Text style={styles.aboutText}>
                  {aboutOpen ? aboutBlock.full : aboutBlock.preview}
                </Text>
                {aboutBlock.truncated ? (
                  <PressableClean
                    onPress={() => setAboutOpen((v) => !v)}
                    pressedOpacity={0.85}
                    accessibilityRole="button"
                    accessibilityLabel={aboutOpen ? 'Réduire' : 'Voir plus'}
                    style={styles.seeMore}
                  >
                    <Text style={styles.seeMoreTxt}>{aboutOpen ? 'Réduire' : 'Voir plus'}</Text>
                  </PressableClean>
                ) : null}
              </View>
            ) : (
              <Text style={styles.emptyInline}>Pas encore de présentation publique.</Text>
            )}
          </VenueVitrineSection>

          {hasPractical ? (
            <VenueVitrineSection style={styles.sectionGap} label="Infos pratiques">
              <View style={styles.practicalBlock}>
                {venue.openingHours ? (
                  <InfoLine icon="time" label="Horaires" value={venue.openingHours} />
                ) : null}
                {venue.accessibility ? (
                  <InfoLine icon="people" label="Accessibilité" value={venue.accessibility} />
                ) : null}
                {venue.parking ? (
                  <InfoLine icon="business" label="Parking" value={venue.parking} />
                ) : null}
              </View>
            </VenueVitrineSection>
          ) : null}

          {media.gallery.length > 1 ? (
            <VenueVitrineSection style={styles.sectionGap} label="Galerie">
              <PublicVenueGallery uris={media.gallery} venueTitle={displayTitle} />
            </VenueVitrineSection>
          ) : null}

          <VenueVitrineSection style={styles.sectionGap} label="Localisation">
            <VenueMapBlock
              title={displayTitle}
              address={venue.locationAddress}
              city={venue.city}
              locationLat={venue.locationLat}
              locationLng={venue.locationLng}
              visitorCoords={visitorLoc.coords}
            />
          </VenueVitrineSection>

          <VenueVitrineSection style={styles.sectionGap} label="Accès">
            {profile.offersQuery.isLoading ? (
              <Text style={styles.emptyInline}>Chargement des accès…</Text>
            ) : profile.offersError ? (
              <ErrorState
                message="Impossible de charger les accès."
                onRetry={() => void profile.offersQuery.refetch()}
              />
            ) : profile.offers.length === 0 ? (
              <Text style={styles.emptyInline}>Aucun billet d’entrée publié.</Text>
            ) : (
              <View style={styles.offerList}>
                {profile.offers.map((offer) => (
                  <OfferChip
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
            )}
          </VenueVitrineSection>

          {(accessSections.afterPurchase || accessSections.onSite) && (
            <VenueVitrineSection style={styles.sectionGap} label="Votre visite">
              <VenueAccessGuidanceBlock
                title="Après votre achat"
                body={accessSections.afterPurchase}
                icon="qr"
              />
              <VenueAccessGuidanceBlock
                title="Sur place"
                body={accessSections.onSite}
                bullets={accessSections.onSiteBullets}
                icon="location"
              />
            </VenueVitrineSection>
          )}

          <VenueVitrineSection style={styles.sectionGap} label="Événements à venir">
            {events.length === 0 ? (
              <Text style={styles.emptyInline}>Aucun événement annoncé pour le moment.</Text>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.eventRail}
              >
                {events.map((ev) => (
                  <EventRailCard
                    key={ev.eventId}
                    ev={ev}
                    pinned={pinned}
                    pinBusy={pinBusy}
                    canPin={Boolean(user && ev.startsAt)}
                    onPin={() => void onPinAgenda()}
                  />
                ))}
              </ScrollView>
            )}
          </VenueVitrineSection>

          {hasContact ? (
            <VenueVitrineSection style={styles.sectionGap} label="Contact">
              <VenueContactBand items={contactItems} />
            </VenueVitrineSection>
          ) : null}

          <VenueVitrineSection style={styles.sectionGap} label="Partager">
            <PressableClean
              style={styles.shareBtn}
              onPress={() => void onShareVenue()}
              pressedOpacity={0.9}
              accessibilityRole="button"
              accessibilityLabel={
                shareMode === 'venue' ? 'Partager l’établissement' : 'Partager l’événement'
              }
            >
              <InvoraIcon name="share" size={18} color={VITRINE.text} />
              <Text style={styles.shareLabel}>
                {shareMode === 'venue' ? 'Partager l’établissement' : 'Partager l’événement'}
              </Text>
            </PressableClean>
          </VenueVitrineSection>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  root: {
    flex: 1,
    backgroundColor: VITRINE.bg,
  },
  atmosTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 180,
  },
  body: {
    flexGrow: 1,
  },
  hero: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: VITRINE.surface,
  },
  heroContent: {
    flex: 1,
    paddingHorizontal: spacing.screenGutter,
    paddingBottom: 28,
    justifyContent: 'flex-end',
  },
  heroSpacer: {
    flex: 1,
    minHeight: 24,
  },
  heroKicker: {
    fontFamily: vitrineFonts.uiMedium,
    fontSize: 11,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
    color: VITRINE.accentText,
    marginBottom: 8,
  },
  heroTitle: {
    fontFamily: vitrineFonts.serif,
    fontSize: 40,
    lineHeight: 44,
    color: VITRINE.text,
    letterSpacing: -0.4,
  },
  heroSupport: {
    marginTop: 10,
    fontFamily: vitrineFonts.ui,
    fontSize: 14,
    lineHeight: 20,
    color: VITRINE.text2,
  },
  heroIdentity: {
    gap: 12,
  },
  heroLogo: {
    marginBottom: 2,
  },
  heroTitleStack: {
    gap: 8,
  },
  heroChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  heroChip: {
    fontFamily: vitrineFonts.uiMedium,
    fontSize: 11,
    color: VITRINE.text2,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,248,238,0.10)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(242,217,152,0.28)',
  },
  accessCard: {
    marginTop: 10,
    padding: 14,
    borderRadius: 14,
    backgroundColor: VITRINE.surface2,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: VITRINE.line,
    gap: 8,
  },
  accessCardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  accessCardTitle: {
    fontFamily: vitrineFonts.uiSemiBold,
    fontSize: 13,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: VITRINE.accentText,
  },
  accessCardBody: {
    fontFamily: vitrineFonts.ui,
    fontSize: 14,
    lineHeight: 20,
    color: VITRINE.text2,
  },
  accessBullet: {
    fontFamily: vitrineFonts.ui,
    fontSize: 13,
    lineHeight: 18,
    color: VITRINE.muted,
  },
  pad: {
    paddingHorizontal: spacing.screenGutter,
    gap: 28,
    marginTop: 8,
  },
  inviteStrip: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: VITRINE.accentSoft,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(227,171,85,0.28)',
  },
  inviteTxt: {
    flex: 1,
    fontFamily: vitrineFonts.ui,
    fontSize: 13,
    lineHeight: 18,
    color: VITRINE.accentText,
  },
  ctaCluster: {
    gap: 12,
  },
  magicBtn: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(227,171,85,0.45)',
  },
  magicBtnInner: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 18,
  },
  magicLabel: {
    fontFamily: vitrineFonts.uiSemiBold,
    fontSize: 15,
    letterSpacing: 0.3,
    color: VITRINE.accentText,
  },
  ctaHint: {
    fontFamily: vitrineFonts.ui,
    fontSize: 12,
    color: VITRINE.muted,
    textAlign: 'center',
  },
  sectionGap: {
    marginTop: 14,
  },
  emptyInline: {
    fontFamily: vitrineFonts.ui,
    fontSize: 14,
    lineHeight: 20,
    color: VITRINE.muted,
  },
  eventRail: {
    gap: 12,
    paddingRight: 8,
  },
  eventCard: {
    width: 268,
    gap: 8,
    padding: 16,
    borderRadius: 16,
    backgroundColor: VITRINE.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: VITRINE.lineStrong,
  },
  eventEyebrow: {
    fontFamily: vitrineFonts.uiMedium,
    fontSize: 10,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: VITRINE.accent,
  },
  eventTitle: {
    fontFamily: vitrineFonts.serif,
    fontSize: 22,
    lineHeight: 26,
    color: VITRINE.text,
  },
  eventWhen: {
    fontFamily: vitrineFonts.ui,
    fontSize: 13,
    lineHeight: 18,
    color: VITRINE.text2,
    textTransform: 'capitalize',
  },
  eventMeta: {
    fontFamily: vitrineFonts.ui,
    fontSize: 12,
    lineHeight: 16,
    color: VITRINE.muted,
  },
  eventMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  eventTag: {
    fontFamily: vitrineFonts.uiMedium,
    fontSize: 11,
    color: VITRINE.text2,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: VITRINE.surface2,
    overflow: 'hidden',
  },
  eventTagLive: {
    color: VITRINE.successText,
    backgroundColor: 'rgba(82,169,140,0.12)',
  },
  offerList: {
    gap: 8,
  },
  offerChip: {
    gap: 2,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: VITRINE.surface,
    borderWidth: 1,
    borderColor: VITRINE.line,
    borderLeftWidth: 3,
    borderLeftColor: VITRINE.accent,
  },
  offerKindEntry: {
    color: VITRINE.accent,
  },
  offerKindPass: {
    color: VITRINE.successText ?? VITRINE.accent,
  },
  offerChipOn: {
    borderColor: VITRINE.accent,
    backgroundColor: VITRINE.accentSoft,
  },
  offerChipSold: {
    opacity: 0.55,
  },
  offerChipTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  offerKind: {
    fontFamily: vitrineFonts.uiMedium,
    fontSize: 10,
    letterSpacing: 1.6,
    color: VITRINE.accent,
  },
  offerPrice: {
    fontFamily: vitrineFonts.uiSemiBold,
    fontSize: 14,
    color: VITRINE.text,
  },
  offerMuted: {
    color: VITRINE.muted,
  },
  offerName: {
    fontFamily: vitrineFonts.uiSemiBold,
    fontSize: 16,
    color: VITRINE.text,
  },
  offerDesc: {
    fontFamily: vitrineFonts.ui,
    fontSize: 13,
    lineHeight: 18,
    color: VITRINE.text2,
  },
  offerMeta: {
    fontFamily: vitrineFonts.ui,
    fontSize: 12,
    color: VITRINE.muted,
  },
  offerPick: {
    fontFamily: vitrineFonts.uiMedium,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: VITRINE.accent,
    marginTop: 2,
  },
  aboutBlock: {
    gap: 10,
  },
  aboutText: {
    fontFamily: vitrineFonts.ui,
    fontSize: 15,
    lineHeight: 23,
    color: VITRINE.text2,
  },
  seeMore: {
    minHeight: 44,
    justifyContent: 'center',
  },
  seeMoreTxt: {
    fontFamily: vitrineFonts.uiSemiBold,
    fontSize: 14,
    color: VITRINE.accent,
  },
  practicalBlock: {
    gap: 4,
    paddingVertical: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    minHeight: 48,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: VITRINE.line,
  },
  infoCopy: { flex: 1, minWidth: 0, gap: 2 },
  infoLabel: {
    fontFamily: vitrineFonts.uiBold,
    fontSize: 11,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: VITRINE.accentText,
  },
  infoValue: {
    fontFamily: vitrineFonts.ui,
    fontSize: 14,
    lineHeight: 20,
    color: VITRINE.text,
  },
  mapBlock: {
    gap: 12,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: VITRINE.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: VITRINE.lineStrong,
    paddingBottom: 14,
  },
  mapImage: {
    width: '100%',
    height: 148,
    backgroundColor: VITRINE.surface2,
  },
  mapCopy: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingHorizontal: 14,
  },
  mapTextCol: { flex: 1, gap: 4 },
  mapAddr: {
    fontFamily: vitrineFonts.ui,
    fontSize: 14,
    lineHeight: 20,
    color: VITRINE.text,
  },
  mapDist: {
    fontFamily: vitrineFonts.uiMedium,
    fontSize: 12,
    color: VITRINE.accent,
  },
  mapCta: {
    paddingHorizontal: 14,
  },
  shareBtn: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: VITRINE.lineStrong,
    backgroundColor: VITRINE.surface,
    paddingHorizontal: 16,
  },
  shareLabel: {
    fontFamily: vitrineFonts.uiMedium,
    fontSize: 14,
    color: VITRINE.text,
  },
}));
