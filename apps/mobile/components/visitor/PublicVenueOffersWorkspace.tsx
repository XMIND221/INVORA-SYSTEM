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
import { InvoraIon } from '@/components/invora/IconSymbol';
import { PublicVenueGallery } from '@/components/visitor/PublicVenueGallery';
import { VenueDiscoveryCodeChip } from '@/components/visitor/VenueDiscoveryCodeChip';
import { VenueLogoMedallion } from '@/components/visitor/VenueLogoMedallion';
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
import { inviteComeBannerText } from '@/lib/invite-entry';
import { isComeWithMeParam } from '@/lib/visitor-come';
import {
  formatVisitorShareDate,
  notifyComeWithMeShare,
  shareComeWithMe,
  shareEventPublic,
  shareVenuePublic,
} from '@/lib/visitor-share';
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
import { fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const LUX = {
  bg: '#100F17',
  surface: '#1C1A28',
  surfaceDeep: '#10141A',
  gold: '#B9A6F7',
  goldBright: '#AD9ED1',
  goldDeep: '#6E5F92',
  ivory: '#EEEAF4',
  muted: '#A8ADB8',
  dim: '#7A818F',
  line: 'rgba(255,255,255,0.07)',
  goldLine: 'rgba(185,166,247,0.26)',
  green: '#3DD68C',
} as const;

function typeLabel(type: string | null | undefined): string | null {
  if (!type) return null;
  return (ESTABLISHMENT_TYPE_LABEL as Record<string, string>)[type as EstablishmentType] ?? type;
}

function EditorialHeading({
  title,
  right,
  onRightPress,
}: {
  title: string;
  right?: string;
  onRightPress?: () => void;
}) {
  return (
    <View style={styles.sectionHead}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {right ? (
        onRightPress ? (
          <PressableClean onPress={onRightPress} pressedOpacity={0.8}>
            <Text style={styles.sectionRight}>{right}</Text>
          </PressableClean>
        ) : (
          <Text style={styles.sectionRight}>{right}</Text>
        )
      ) : null}
    </View>
  );
}

function VenueAccessGuidanceBlock({
  title,
  body,
  bullets,
  icon,
  divider = false,
}: {
  title: string;
  body: string | null;
  bullets?: VenueAccessBullet[];
  icon: 'qr' | 'location';
  divider?: boolean;
}) {
  if (!body && (!bullets || bullets.length === 0)) return null;
  return (
    <View style={[styles.visitRow, divider && styles.visitRowDivider]}>
      <View style={styles.visitIconBox}>
        <InvoraIon
          name={icon === 'qr' ? 'qr-code-outline' : 'enter-outline'}
          size={20}
          color={LUX.gold}
        />
      </View>
      <View style={styles.visitCopy}>
        <Text style={styles.visitTitle}>{title}</Text>
        {body ? <Text style={styles.visitBody}>{body}</Text> : null}
        {bullets?.map((b) => (
          <Text key={b.label} style={styles.visitBullet}>
            · {b.label}
          </Text>
        ))}
      </View>
      <InvoraIon name="chevron-forward" size={16} color={LUX.dim} />
    </View>
  );
}

function OfferRowCard({
  offer,
  selected,
  thumbUri,
  onSelect,
}: {
  offer: PublicOffer;
  selected: boolean;
  thumbUri: string | null;
  onSelect: () => void;
}) {
  const soldOut = offer.quantity != null && (offer.remaining ?? 0) <= 0;
  const price =
    offer.priceFcfa === 0 ? 'Gratuit' : formatFcfa(visitorTotalFcfa(offer.priceFcfa));
  const saleWindow = formatOfferSaleWindow(offer.saleStartsAt, offer.saleEndsAt);
  const subtitle =
    offer.description?.trim() ||
    (offer.productKind === 'pass' ? 'Accès pass exclusif' : 'Entrée individuelle');

  return (
    <PressableClean
      onPress={onSelect}
      pressedOpacity={0.92}
      disabled={soldOut}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled: soldOut }}
      accessibilityLabel={`${offer.name}, ${soldOut ? 'épuisé' : price}`}
      style={[
        styles.offerRow,
        selected && styles.offerRowSelected,
        soldOut && styles.offerRowSold,
      ]}
    >
      <View style={styles.offerThumbWrap}>
        {thumbUri ? (
          <Image
            source={{ uri: thumbUri }}
            style={styles.offerThumb}
            contentFit="cover"
            transition={180}
          />
        ) : (
          <LinearGradient
            colors={['#252B36', '#1C1A28']}
            style={styles.offerThumbFallback}
          >
            <InvoraIon name="ticket-outline" size={20} color={LUX.gold} />
          </LinearGradient>
        )}
      </View>

      <View style={styles.offerMain}>
        <Text style={styles.offerName} numberOfLines={1}>
          {offer.name}
        </Text>
        <Text style={styles.offerDesc} numberOfLines={1}>
          {soldOut ? 'Complet' : saleWindow || subtitle}
        </Text>
        <Text style={[styles.offerPrice, soldOut && styles.offerPriceMuted]} numberOfLines={1}>
          {soldOut ? 'Épuisé' : price}
        </Text>
      </View>

      <InvoraIon
        name="chevron-forward"
        size={17}
        color={selected ? LUX.goldBright : LUX.dim}
      />
    </PressableClean>
  );
}

function parseEventBadge(startsAt?: string | null): { dow: string; day: string; mon: string } | null {
  if (!startsAt) return null;
  const d = new Date(startsAt);
  if (Number.isNaN(d.getTime())) return null;
  const dow = d
    .toLocaleDateString('fr-FR', { weekday: 'short' })
    .replace('.', '')
    .toUpperCase()
    .slice(0, 3);
  const day = String(d.getDate());
  const mon = d
    .toLocaleDateString('fr-FR', { month: 'short' })
    .replace('.', '')
    .toUpperCase()
    .slice(0, 3);
  return { dow, day, mon };
}

function EventPhotoCard({
  ev,
  coverUri,
  pinned,
  pinBusy,
  canPin,
  onPin,
}: {
  ev: VenuePublicEventCard;
  coverUri: string | null;
  pinned: boolean;
  pinBusy: boolean;
  canPin: boolean;
  onPin: () => void;
}) {
  const badge = parseEventBadge(ev.startsAt);
  const when = formatVenueEventWhen(ev.startsAt);
  const evPrice = formatExplorerMinPrice(ev.minPriceCents);

  return (
    <View style={styles.eventPhotoCard}>
      {coverUri ? (
        <Image source={{ uri: coverUri }} style={StyleSheet.absoluteFill} contentFit="cover" />
      ) : (
        <LinearGradient
          colors={['#232836', '#11151B']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      )}
      <LinearGradient
        colors={['rgba(11,14,19,0.2)', 'rgba(11,14,19,0.55)', 'rgba(11,14,19,0.92)']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
      />

      {badge ? (
        <View style={styles.eventDateBadge}>
          <Text style={styles.eventDateDow}>{badge.dow}</Text>
          <Text style={styles.eventDateDay}>{badge.day}</Text>
          <Text style={styles.eventDateMon}>{badge.mon}</Text>
        </View>
      ) : null}

      <View style={styles.eventBottomRow}>
        <View style={styles.eventTextCol}>
          <Text style={styles.eventCardTitle} numberOfLines={1}>
            {ev.title}
          </Text>
          <Text style={styles.eventCardSub} numberOfLines={1}>
            {[when?.time, evPrice, ev.location].filter(Boolean).join(' · ') || 'À venir'}
          </Text>
        </View>
        {canPin ? (
          <PressableClean
            onPress={onPin}
            disabled={pinBusy || pinned}
            pressedOpacity={0.82}
            accessibilityRole="button"
            accessibilityLabel={pinned ? 'Dans mon agenda' : 'Ajouter à mon agenda'}
            style={[styles.eventPinBtn, pinned && styles.eventPinBtnOn]}
          >
            <InvoraIon
              name={pinned ? 'checkmark' : 'calendar-outline'}
              size={16}
              color={pinned ? '#100F17' : LUX.goldBright}
            />
          </PressableClean>
        ) : null}
      </View>
    </View>
  );
}

function VenueMapCard({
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
    locationLat != null && locationLng != null ? { lat: locationLat, lng: locationLng } : null;
  const hasCoords = isValidGeoPoint(point);
  const placeLine = [address, city].filter(Boolean).join(', ') || null;
  const distanceLabel =
    hasCoords && visitorCoords && point ? distanceLabelBetween(visitorCoords, point) : null;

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
    <View style={styles.mapCard}>
      {hasCoords && point ? (
        <PressableClean onPress={() => void onGo()} pressedOpacity={0.94} style={styles.mapVisualWrap}>
          <VenueStaticMap
            lat={point.lat}
            lng={point.lng}
            height={132}
            accessibilityLabel={`Carte de ${title}`}
          />
        </PressableClean>
      ) : null}

      <View style={styles.mapInfoCol}>
        {placeLine ? (
          <View style={styles.mapMetaLine}>
            <InvoraIon name="location-outline" size={14} color={LUX.gold} />
            <Text style={styles.mapAddr} numberOfLines={3}>
              {placeLine}
            </Text>
          </View>
        ) : null}
        {hasCoords && point ? (
          <View style={styles.mapMetaLine}>
            <InvoraIon name="compass-outline" size={14} color={LUX.gold} />
            <Text style={styles.mapCoords} numberOfLines={1}>
              {point.lat.toFixed(4)}, {point.lng.toFixed(4)}
            </Text>
          </View>
        ) : null}
        {distanceLabel ? (
          <View style={styles.mapMetaLine}>
            <InvoraIon name="navigate-outline" size={14} color={LUX.gold} />
            <Text style={styles.mapDist} numberOfLines={1}>
              À {distanceLabel} de vous
            </Text>
          </View>
        ) : null}
        <PressableClean
          onPress={() => void onGo()}
          pressedOpacity={0.86}
          accessibilityRole="button"
          accessibilityLabel="Itinéraire"
          style={styles.mapRouteBtn}
        >
          <InvoraIon name="navigate" size={13} color={LUX.goldBright} />
          <Text style={styles.mapRouteText}>Itinéraire</Text>
        </PressableClean>
      </View>
    </View>
  );
}

type ContactTile = {
  id: string;
  label: string;
  icon: 'call-outline' | 'logo-whatsapp' | 'logo-instagram' | 'globe-outline' | 'mail-outline';
  iconColor: string;
  onPress: () => void;
};

/** Profil public établissement — vitrine éditoriale premium (maquette de référence). */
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

  useEffect(() => {
    Animated.timing(reveal, {
      toValue: 1,
      duration: 460,
      useNativeDriver: true,
    }).start();
  }, [reveal]);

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

  const contactTiles = useMemo((): ContactTile[] => {
    if (!venue) return [];
    const tiles: ContactTile[] = [];
    const phone = venue.contactPhone?.trim();
    if (phone) {
      const cleanDigits = phone.replace(/\D/g, '');
      tiles.push({
        id: 'call',
        label: 'Appeler',
        icon: 'call-outline',
        iconColor: LUX.ivory,
        onPress: () => void Linking.openURL(`tel:${phone.replace(/\s+/g, '')}`),
      });
      if (cleanDigits.length >= 8) {
        tiles.push({
          id: 'whatsapp',
          label: 'WhatsApp',
          icon: 'logo-whatsapp',
          iconColor: '#25D366',
          onPress: () => void Linking.openURL(`https://wa.me/${cleanDigits}`),
        });
      }
    }
    const insta = socials.find((s) => /insta/i.test(s.label) || /instagram/i.test(s.url));
    if (insta) {
      tiles.push({
        id: 'instagram',
        label: 'Instagram',
        icon: 'logo-instagram',
        iconColor: '#E1306C',
        onPress: () => void Linking.openURL(insta.url),
      });
    } else {
      const mail = venue.contactEmail?.trim();
      if (mail) {
        tiles.push({
          id: 'email',
          label: 'E-mail',
          icon: 'mail-outline',
          iconColor: LUX.goldBright,
          onPress: () => void Linking.openURL(`mailto:${mail}`),
        });
      }
    }
    if (website) {
      tiles.push({
        id: 'website',
        label: 'Site web',
        icon: 'globe-outline',
        iconColor: LUX.ivory,
        onPress: () => void Linking.openURL(website),
      });
    }
    for (const s of socials) {
      if (insta && s.url === insta.url) continue;
      if (tiles.length >= 4) break;
      tiles.push({
        id: s.url,
        label: s.label,
        icon: 'globe-outline',
        iconColor: LUX.goldBright,
        onPress: () => void Linking.openURL(s.url),
      });
    }
    return tiles.slice(0, 4);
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

  const hasAvailableOffers = buyableOffers.length > 0;
  const minPriceDisplay =
    priceLabel ||
    (featuredOffer
      ? featuredOffer.priceFcfa === 0
        ? 'Gratuit'
        : formatFcfa(visitorTotalFcfa(featuredOffer.priceFcfa))
      : null);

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
  const heroH = Math.min(Math.max(winH * 0.34, 220), 290);
  const showStickyBar = true;

  function openCheckout(offerOverride?: PublicOffer) {
    const target = offerOverride ?? selectedOffer;
    if (!target) return;
    router.push({
      pathname: '/(tabs)/explorer/etablissement/checkout' as never,
      params: {
        eventId,
        title: displayTitle,
        ...(target?.id ? { offerId: target.id } : {}),
      },
    } as never);
  }

  const revealStyle = {
    opacity: reveal,
    transform: [
      {
        translateY: reveal.interpolate({
          inputRange: [0, 1],
          outputRange: [14, 0],
        }),
      },
    ],
  };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollBody,
          { paddingBottom: (showStickyBar ? 104 : 32) + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void onRefresh()}
            tintColor={LUX.gold}
          />
        }
      >
        {/* 1. Photographie immersive pleine largeur */}
        <View style={[styles.heroPhotoWrap, { height: heroH }]}>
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
              colors={['#1E2430', '#12161E', LUX.bg]}
              start={{ x: 0.2, y: 0 }}
              end={{ x: 0.8, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          )}
          <LinearGradient
            colors={['rgba(11,14,19,0.28)', 'rgba(11,14,19,0.22)', 'rgba(11,14,19,0.88)', LUX.bg]}
            locations={[0, 0.42, 0.84, 1]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
        </View>

        {/* 2. Médaillon flottant + Identité éditoriale centrée */}
        <Animated.View style={[styles.identitySection, revealStyle]}>
          <View style={styles.medallionFloat}>
            <VenueLogoMedallion
              uri={logoUri}
              size={86}
              label={`Logo de ${displayTitle}`}
              style={styles.heroLogo}
            />
            <View style={styles.verifiedDot}>
              <InvoraIon name="checkmark" size={11} color="#100F17" />
            </View>
          </View>

          <View style={styles.categoryPill}>
            <Text style={styles.categoryPillText}>{category || 'Établissement'}</Text>
          </View>

          <Text style={styles.venueTitle} numberOfLines={3}>
            {displayTitle}
          </Text>

          {venue.discoveryCode ? (
            <VenueDiscoveryCodeChip code={venue.discoveryCode} variant="vitrine" />
          ) : null}

          {supportLine ? (
            <Text style={styles.venueSupport} numberOfLines={2}>
              {supportLine}
            </Text>
          ) : null}

          {/* 3. Rangée des 4 blocs d’infos essentielles */}
          <View style={styles.infoGrid}>
            <View style={styles.infoTile}>
              <InvoraIon name="location-outline" size={17} color={LUX.gold} />
              <Text style={styles.infoTileValue} numberOfLines={1}>
                {venue.city || '—'}
              </Text>
            </View>
            <View style={styles.infoTile}>
              <InvoraIon name="navigate-outline" size={17} color={LUX.gold} />
              <Text style={styles.infoTileValue} numberOfLines={1}>
                {distanceLabel || 'Sur place'}
              </Text>
            </View>
            <View style={styles.infoTile}>
              <InvoraIon name="time-outline" size={17} color={LUX.gold} />
              {venue.openingHours ? (
                <>
                  <Text style={styles.infoTileOpen}>Ouvert</Text>
                  <Text style={styles.infoTileSub} numberOfLines={1}>
                    {venue.openingHours}
                  </Text>
                </>
              ) : (
                <Text style={styles.infoTileValue} numberOfLines={1}>
                  Horaires
                </Text>
              )}
            </View>
            <View style={styles.infoTile}>
              <InvoraIon name="pricetag-outline" size={17} color={LUX.gold} />
              <Text style={styles.infoTileSub}>Dès</Text>
              <Text style={styles.infoTileValue} numberOfLines={1}>
                {minPriceDisplay ? minPriceDisplay.replace(' FCFA', ' F') : '—'}
              </Text>
            </View>
          </View>

          {/* 4. Boutons d’action */}
          <View style={styles.ctaStack}>
            <PressableClean
              onPress={() => openCheckout()}
              disabled={!hasAvailableOffers}
              pressedOpacity={0.9}
              accessibilityRole="button"
              accessibilityLabel="Voir les billets disponibles"
              style={[styles.goldCtaWrap, !hasAvailableOffers && styles.stickyCtaDisabled]}
            >
              <LinearGradient
                colors={[LUX.goldBright, LUX.gold, LUX.goldDeep]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.goldCta}
              >
                <InvoraIon name="ticket-outline" size={19} color="#120E08" />
                <Text style={styles.goldCtaText}>
                  {hasAvailableOffers
                    ? 'Voir les billets disponibles'
                    : profile.offers.length > 0
                      ? 'Billets épuisés'
                      : 'Billets bientôt disponibles'}
                </Text>
                {hasAvailableOffers ? (
                  <InvoraIon name="arrow-forward" size={17} color="#120E08" />
                ) : null}
              </LinearGradient>
            </PressableClean>

            <PressableClean
              onPress={() => void onComeWithMe()}
              disabled={comeBusy}
              pressedOpacity={0.88}
              accessibilityRole="button"
              accessibilityLabel="Viens avec moi — inviter quelqu’un"
              style={styles.secondaryCta}
            >
              <InvoraIon name="heart-outline" size={18} color={LUX.goldBright} />
              <Text style={styles.secondaryCtaText}>
                {comeBusy ? 'Ouverture…' : 'Viens avec moi'}
              </Text>
            </PressableClean>

            {comeWithMe ? (
              <View style={styles.inviteStrip} accessibilityRole="text">
                <InvoraIon name="people-outline" size={17} color={LUX.goldBright} />
                <Text style={styles.inviteTxt}>{inviteComeBannerText(displayTitle, fromRaw)}</Text>
              </View>
            ) : null}
          </View>
        </Animated.View>

        {/* 5. Corps éditorial */}
        <Animated.View style={[styles.editorialBody, revealStyle]}>
          {/* L’expérience */}
          <View style={styles.block}>
            <EditorialHeading title="L’expérience" />
            {aboutBlock.full ? (
              <View style={styles.aboutWrap}>
                <Text style={styles.aboutText}>
                  {aboutOpen ? aboutBlock.full : aboutBlock.preview}
                </Text>
                {aboutBlock.truncated ? (
                  <PressableClean
                    onPress={() => setAboutOpen((v) => !v)}
                    pressedOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel={aboutOpen ? 'Réduire' : 'Voir plus'}
                    style={styles.seeMoreRow}
                  >
                    <Text style={styles.seeMoreTxt}>{aboutOpen ? 'Réduire' : 'Voir plus'}</Text>
                    <InvoraIon
                      name={aboutOpen ? 'chevron-up' : 'chevron-down'}
                      size={14}
                      color={LUX.gold}
                    />
                  </PressableClean>
                ) : null}
              </View>
            ) : (
              <Text style={styles.emptyInline}>Pas encore de présentation publique.</Text>
            )}
          </View>

          {/* Galerie photographique */}
          {media.gallery.length > 1 ? (
            <View style={styles.block}>
              <EditorialHeading title="Galerie" right={`Voir tout (${media.gallery.length})`} />
              <PublicVenueGallery uris={media.gallery} venueTitle={displayTitle} />
            </View>
          ) : null}

          {/* Nos offres d’accès */}
          <View style={styles.block}>
            <EditorialHeading
              title="Nos offres d’accès"
              right={
                profile.offers.length > 0
                  ? `${profile.offers.length} offre${profile.offers.length > 1 ? 's' : ''}`
                  : undefined
              }
            />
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
                {profile.offers.map((offer, idx) => (
                  <OfferRowCard
                    key={offer.id}
                    offer={offer}
                    selected={selectedOffer?.id === offer.id}
                    thumbUri={media.gallery[idx % Math.max(media.gallery.length, 1)] ?? media.cover}
                    onSelect={() => {
                      if (offer.quantity != null && (offer.remaining ?? 0) <= 0) return;
                      setPickedOfferId(offer.id);
                      openCheckout(offer);
                    }}
                  />
                ))}
              </View>
            )}
          </View>

          {/* Infos pratiques */}
          {hasPractical ? (
            <View style={styles.block}>
              <EditorialHeading title="Infos pratiques" />
              <View style={styles.practicalCard}>
                {venue.openingHours ? (
                  <View style={styles.practicalCol}>
                    <InvoraIon name="time-outline" size={20} color={LUX.gold} />
                    <Text style={styles.practicalLabel}>Horaires</Text>
                    <Text style={styles.practicalValue} numberOfLines={2}>
                      {venue.openingHours}
                    </Text>
                  </View>
                ) : null}
                {venue.parking ? (
                  <View style={[styles.practicalCol, Boolean(venue.openingHours) && styles.practicalDivider]}>
                    <InvoraIon name="car-outline" size={20} color={LUX.gold} />
                    <Text style={styles.practicalLabel}>Parking</Text>
                    <Text style={styles.practicalValue} numberOfLines={2}>
                      {venue.parking}
                    </Text>
                  </View>
                ) : null}
                {venue.accessibility ? (
                  <View
                    style={[
                      styles.practicalCol,
                      Boolean(venue.openingHours || venue.parking) && styles.practicalDivider,
                    ]}
                  >
                    <InvoraIon name="accessibility-outline" size={20} color={LUX.gold} />
                    <Text style={styles.practicalLabel}>Accessibilité</Text>
                    <Text style={styles.practicalValue} numberOfLines={2}>
                      {venue.accessibility}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
          ) : null}

          {/* Localisation */}
          <View style={styles.block}>
            <EditorialHeading title="Localisation" />
            <VenueMapCard
              title={displayTitle}
              address={venue.locationAddress}
              city={venue.city}
              locationLat={venue.locationLat}
              locationLng={venue.locationLng}
              visitorCoords={visitorLoc.coords}
            />
          </View>

          {/* Votre visite */}
          {(accessSections.afterPurchase || accessSections.onSite) ? (
            <View style={styles.block}>
              <EditorialHeading title="Votre visite" />
              <View style={styles.visitCard}>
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
                  divider={Boolean(accessSections.afterPurchase)}
                />
              </View>
            </View>
          ) : null}

          {/* Événements à venir */}
          <View style={styles.block}>
            <EditorialHeading title="Événements à venir" />
            {events.length === 0 ? (
              <Text style={styles.emptyInline}>Aucun événement annoncé pour le moment.</Text>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.eventRail}
              >
                {events.map((ev, i) => (
                  <EventPhotoCard
                    key={ev.eventId}
                    ev={ev}
                    coverUri={media.gallery[i % Math.max(media.gallery.length, 1)] ?? media.cover}
                    pinned={pinned}
                    pinBusy={pinBusy}
                    canPin={Boolean(user && ev.startsAt)}
                    onPin={() => void onPinAgenda()}
                  />
                ))}
              </ScrollView>
            )}
          </View>

          {/* Contact */}
          {hasContact && contactTiles.length > 0 ? (
            <View style={styles.block}>
              <EditorialHeading title="Contact" />
              <View style={styles.contactGrid}>
                {contactTiles.map((item) => (
                  <PressableClean
                    key={item.id}
                    onPress={item.onPress}
                    pressedOpacity={0.84}
                    accessibilityRole="button"
                    accessibilityLabel={item.label}
                    style={styles.contactTile}
                  >
                    <InvoraIon name={item.icon} size={20} color={item.iconColor} />
                    <Text style={styles.contactTileLabel} numberOfLines={1}>
                      {item.label}
                    </Text>
                  </PressableClean>
                ))}
              </View>
            </View>
          ) : null}

          {/* Partager */}
          <PressableClean
            style={styles.shareRow}
            onPress={() => void onShareVenue()}
            pressedOpacity={0.86}
            accessibilityRole="button"
            accessibilityLabel={
              shareMode === 'venue' ? 'Partager l’établissement' : 'Partager l’événement'
            }
          >
            <InvoraIcon name="share" size={18} color={LUX.gold} />
            <Text style={styles.shareLabel}>
              {shareMode === 'venue' ? 'Partager l’établissement' : 'Partager l’événement'}
            </Text>
            <InvoraIon name="chevron-forward" size={16} color={LUX.dim} />
          </PressableClean>
        </Animated.View>
      </ScrollView>

      {/* Barre d’action fixe en bas */}
      {showStickyBar ? (
        <View style={[styles.stickyBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <View style={styles.stickyPriceCol}>
            <Text style={styles.stickyPriceLabel}>À partir de</Text>
            <Text style={styles.stickyPriceValue} numberOfLines={1}>
              {minPriceDisplay ?? 'Sur place'}
            </Text>
          </View>
          <PressableClean
            onPress={() => openCheckout()}
            disabled={!hasAvailableOffers}
            pressedOpacity={0.9}
            accessibilityRole="button"
            accessibilityLabel="Acheter un billet"
            style={[styles.stickyCtaWrap, !hasAvailableOffers && styles.stickyCtaDisabled]}
          >
            <LinearGradient
              colors={[LUX.goldBright, LUX.gold, LUX.goldDeep]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.stickyCta}
            >
              <Text style={styles.stickyCtaText}>
                {hasAvailableOffers ? 'Acheter un billet' : 'Bientôt disponible'}
              </Text>
              {hasAvailableOffers ? (
                <InvoraIon name="arrow-forward" size={15} color="#120E08" />
              ) : null}
            </LinearGradient>
          </PressableClean>
        </View>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  root: {
    flex: 1,
    backgroundColor: LUX.bg,
  },
  scrollBody: {
    flexGrow: 1,
  },
  heroPhotoWrap: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: LUX.surface,
  },
  identitySection: {
    paddingHorizontal: 18,
    alignItems: 'center',
    gap: 10,
  },
  medallionFloat: {
    marginTop: -46,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroLogo: {
    borderWidth: 2,
    borderColor: LUX.gold,
    backgroundColor: '#0E1117',
  },
  verifiedDot: {
    position: 'absolute',
    right: 0,
    bottom: 2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: LUX.goldBright,
    borderWidth: 2,
    borderColor: LUX.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryPill: {
    marginTop: 2,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.goldLine,
  },
  categoryPillText: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.4,
    color: LUX.goldBright,
  },
  venueTitle: {
    fontFamily: fonts.serif,
    fontSize: 32,
    lineHeight: 37,
    letterSpacing: -0.3,
    color: LUX.ivory,
    textAlign: 'center',
  },
  venueSupport: {
    fontFamily: fonts.serifItalic,
    fontSize: 13.5,
    lineHeight: 18,
    color: LUX.muted,
    textAlign: 'center',
  },
  infoGrid: {
    marginTop: 6,
    width: '100%',
    flexDirection: 'row',
    gap: 8,
  },
  infoTile: {
    flex: 1,
    minHeight: 72,
    borderRadius: 14,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.line,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    paddingVertical: 10,
    gap: 4,
  },
  infoTileOpen: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    color: LUX.green,
  },
  infoTileSub: {
    fontFamily: fonts.sans,
    fontSize: 10,
    color: LUX.muted,
    textAlign: 'center',
  },
  infoTileValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11.5,
    color: LUX.ivory,
    textAlign: 'center',
  },
  ctaStack: {
    marginTop: 6,
    width: '100%',
    gap: 10,
  },
  goldCtaWrap: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  goldCta: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 18,
  },
  goldCtaText: {
    fontFamily: fonts.sansBold,
    fontSize: 15,
    color: '#120E08',
    letterSpacing: 0.2,
  },
  soldOutBtn: {
    minHeight: 50,
    borderRadius: 14,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  soldOutBtnText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: LUX.dim,
  },
  secondaryCta: {
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.goldLine,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingHorizontal: 16,
  },
  secondaryCtaText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: LUX.ivory,
  },
  inviteStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(185,166,247,0.12)',
    borderWidth: 1,
    borderColor: LUX.goldLine,
  },
  inviteTxt: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 12.5,
    lineHeight: 17,
    color: LUX.goldBright,
  },
  editorialBody: {
    paddingHorizontal: 18,
    marginTop: 26,
    gap: 28,
  },
  block: {
    gap: 12,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 12,
  },
  sectionTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 26,
    color: LUX.ivory,
  },
  sectionRight: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: LUX.gold,
  },
  aboutWrap: {
    gap: 8,
  },
  aboutText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 22,
    color: LUX.muted,
  },
  seeMoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
  },
  seeMoreTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: LUX.gold,
  },
  emptyInline: {
    fontFamily: fonts.sans,
    fontSize: 13.5,
    lineHeight: 20,
    color: LUX.dim,
  },
  offerList: {
    gap: 10,
  },
  offerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 16,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.line,
  },
  offerRowSelected: {
    borderColor: LUX.goldLine,
  },
  offerRowSold: {
    opacity: 0.5,
  },
  offerThumbWrap: {
    width: 68,
    height: 54,
    borderRadius: 10,
    overflow: 'hidden',
  },
  offerThumb: {
    width: '100%',
    height: '100%',
  },
  offerThumbFallback: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  offerMain: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  offerName: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14.5,
    color: LUX.ivory,
  },
  offerDesc: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: LUX.muted,
  },
  offerPrice: {
    marginTop: 2,
    fontFamily: fonts.sansBold,
    fontSize: 13.5,
    color: LUX.goldBright,
  },
  offerPriceMuted: {
    color: LUX.dim,
  },
  practicalCard: {
    flexDirection: 'row',
    borderRadius: 16,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.line,
    paddingVertical: 14,
  },
  practicalCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    gap: 5,
  },
  practicalDivider: {
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderLeftColor: LUX.line,
  },
  practicalLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    color: LUX.ivory,
  },
  practicalValue: {
    fontFamily: fonts.sans,
    fontSize: 11.5,
    color: LUX.muted,
    textAlign: 'center',
  },
  mapCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.line,
    alignItems: 'center',
  },
  mapVisualWrap: {
    width: '46%',
    borderRadius: 12,
    overflow: 'hidden',
  },
  mapInfoCol: {
    flex: 1,
    minWidth: 0,
    gap: 7,
  },
  mapMetaLine: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  mapAddr: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 12.5,
    lineHeight: 17,
    color: LUX.ivory,
  },
  mapCoords: {
    flex: 1,
    fontFamily: fonts.mono,
    fontSize: 11,
    color: LUX.muted,
  },
  mapDist: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: LUX.muted,
  },
  mapRouteBtn: {
    marginTop: 4,
    minHeight: 34,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: LUX.goldLine,
    backgroundColor: 'rgba(185,166,247,0.08)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
  },
  mapRouteText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    color: LUX.goldBright,
  },
  visitCard: {
    borderRadius: 16,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.line,
    overflow: 'hidden',
  },
  visitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  visitRowDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: LUX.line,
  },
  visitIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: 'rgba(185,166,247,0.1)',
    borderWidth: 1,
    borderColor: LUX.goldLine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  visitCopy: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  visitTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13.5,
    color: LUX.ivory,
  },
  visitBody: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: LUX.muted,
  },
  visitBullet: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: LUX.dim,
  },
  eventRail: {
    gap: 12,
    paddingRight: 8,
  },
  eventPhotoCard: {
    width: 248,
    height: 144,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: LUX.line,
    justifyContent: 'space-between',
    padding: 12,
  },
  eventDateBadge: {
    alignSelf: 'flex-start',
    minWidth: 44,
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(11,14,19,0.78)',
    borderWidth: 1,
    borderColor: LUX.goldLine,
    alignItems: 'center',
  },
  eventDateDow: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 8.5,
    letterSpacing: 0.8,
    color: LUX.goldBright,
  },
  eventDateDay: {
    fontFamily: fonts.sansBold,
    fontSize: 16,
    lineHeight: 18,
    color: LUX.ivory,
  },
  eventDateMon: {
    fontFamily: fonts.sansMedium,
    fontSize: 8.5,
    letterSpacing: 0.6,
    color: LUX.muted,
  },
  eventBottomRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  eventTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  eventCardTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14.5,
    color: LUX.ivory,
  },
  eventCardSub: {
    fontFamily: fonts.sans,
    fontSize: 11.5,
    color: LUX.muted,
  },
  eventPinBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(11,14,19,0.78)',
    borderWidth: 1,
    borderColor: LUX.goldLine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventPinBtnOn: {
    backgroundColor: LUX.goldBright,
    borderColor: LUX.goldBright,
  },
  contactGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  contactTile: {
    flex: 1,
    minHeight: 68,
    borderRadius: 14,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.line,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    gap: 6,
  },
  contactTileLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 11.5,
    color: LUX.ivory,
  },
  shareRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.line,
  },
  shareLabel: {
    flex: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: LUX.ivory,
  },
  stickyBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    paddingTop: 12,
    paddingHorizontal: 18,
    backgroundColor: 'rgba(11,14,19,0.96)',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: LUX.goldLine,
  },
  stickyPriceCol: {
    minWidth: 0,
    gap: 1,
  },
  stickyPriceLabel: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: LUX.muted,
  },
  stickyPriceValue: {
    fontFamily: fonts.sansBold,
    fontSize: 17,
    color: LUX.ivory,
  },
  stickyCtaWrap: {
    flex: 1,
    maxWidth: 220,
    borderRadius: 13,
    overflow: 'hidden',
  },
  stickyCtaDisabled: {
    opacity: 0.45,
  },
  stickyCta: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  stickyCtaText: {
    fontFamily: fonts.sansBold,
    fontSize: 13.5,
    color: '#120E08',
  },
}));
