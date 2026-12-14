import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import {
  AccessibilityInfo,
  Alert,
  Animated,
  Image,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useAuth } from '@/contexts/AuthContext';
import { feedback } from '@/lib/feedback';
import { invalidateVisitorDiscovery } from '@/lib/visitor-discovery-cache';
import { mergeVenueGalleryUrls } from '@/lib/organizer-dashboard';
import { VITRINE, VITRINE_GALLERY_MAX, vitrineFonts } from '@/lib/venue-vitrine-theme';
import { VenueStaticMap } from '@/components/ux/VenueStaticMap';
import { type VenueContactBandItem } from '@/components/visitor/VenueContactBand';
import { VenueLogoMedallion } from '@/components/visitor/VenueLogoMedallion';
import { VenueVitrineSection } from '@/components/visitor/VenueVitrineSection';
import { detectCurrentRegion, geocodeAddress } from '@/services/location.service';
import {
  fillIfEmpty,
  normalizeSocialHandle,
  normalizeWebsite,
  OPENING_HOUR_PRESETS,
  profileContactFill,
} from '@/lib/profile-smart-fill';
import {
  pickGalleryImageFromCamera,
  pickGalleryImagesFromDevice,
} from '@/lib/pick-gallery-images';
import { colors, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useQueryClient } from '@tanstack/react-query';
import {
  uploadEventCover,
  uploadEventMedia,
  uploadEstablishmentLogo,
  useCoverDisplayUri,
} from '@/services/cover-upload.service';
import { professionalApplicationService } from '@/services/professional-application.service';
import {
  getMyVenue,
  getVenueChecklist,
  publishProfessionalVenue,
  unpublishProfessionalVenue,
  updateVenueBasics,
  updateVenueProfile,
} from '@/services/professional-venue.service';
import {
  applyPlaybookToEmptyProfile,
  playbookForType,
  readVenueProfileExtended,
} from '@/lib/venue-readiness-playbook';
import type { VenueOperatingFlags } from '@/types/professional-venue';
import { listTicketTypes } from '@/services/ticket-types.service';
import type { OrganizerEventListItem } from '@/services/events.service';
import type { ProfessionalApplication } from '@/types/professional-application';
import { ESTABLISHMENT_TYPE_LABEL } from '@/types/professional-application';

import type { VenueProfile } from '@/types/professional-venue';

const SOFT_CHECK_TOTAL = 11;
const AFTER_PURCHASE_MIN = 20;
const ON_SITE_MIN = 3;

type EditSheet =
  | null
  | 'lieu'
  | 'horaires'
  | 'adresse'
  | 'contact'
  | 'checklist'
  | 'typeVille'
  | 'afterPurchase'
  | 'onSite'
  | 'accessFlags'
  | 'logo';

const DEEP_LINK_SHEETS: Exclude<EditSheet, null>[] = [
  'lieu',
  'horaires',
  'adresse',
  'contact',
  'typeVille',
  'afterPurchase',
  'onSite',
  'accessFlags',
  'logo',
];

type SoftChecks = {
  cover: boolean;
  logo: boolean;
  name: boolean;
  type: boolean;
  gallery: boolean;
  description: boolean;
  practical: boolean;
  afterPurchase: boolean;
  onSite: boolean;
  offers: boolean;
};

function confirmPublishWithoutGps(): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(
      'Position manquante',
      'Sans position, votre établissement n’apparaîtra pas dans « Près de vous ». Publier quand même ?',
      [
        { text: 'Annuler', style: 'cancel', onPress: () => resolve(false) },
        { text: 'Publier', onPress: () => resolve(true) },
      ],
    );
  });
}

async function pickImage(source: 'camera' | 'library') {
  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Caméra', 'Autorisez la caméra pour photographier votre établissement.');
      return null;
    }
    return ImagePicker.launchCameraAsync({ quality: 0.85 });
  }
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    Alert.alert('Galerie', "Autorisez l'accès à vos photos.");
    return null;
  }
  return ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 });
}

function BreathingRing({ active, size = 44 }: { active: boolean; size?: number }) {
  const pulse = useRef(new Animated.Value(0)).current;
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  useEffect(() => {
    if (!active || reduceMotion) {
      pulse.setValue(reduceMotion && active ? 0.3 : 0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1450, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 1450, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [active, reduceMotion, pulse]);

  if (!active) return null;

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.35] });
  const opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0] });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.breathRing,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          transform: [{ scale }],
          opacity,
        },
      ]}
    />
  );
}

export function VenueShowcaseEditWorkspace() {
  useTheme();
  const queryClient = useQueryClient();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, profile } = useAuth();

  const [venue, setVenue] = useState<OrganizerEventListItem | null | undefined>(undefined);
  const [application, setApplication] = useState<ProfessionalApplication | null>(null);
  const [offerCount, setOfferCount] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [coverLocal, setCoverLocal] = useState<string | null>(null);
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [about, setAbout] = useState('');
  const [description, setDescription] = useState('');
  const [openingHours, setOpeningHours] = useState('');
  const [address, setAddress] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [instagram, setInstagram] = useState('');
  const [facebook, setFacebook] = useState('');
  const [locationLat, setLocationLat] = useState<number | null>(null);
  const [locationLng, setLocationLng] = useState<number | null>(null);
  const [logoUri, setLogoUri] = useState('');
  const [afterPurchaseInvora, setAfterPurchaseInvora] = useState('');
  const [onSiteOnly, setOnSiteOnly] = useState('');
  const [venueFlags, setVenueFlags] = useState<VenueOperatingFlags>({});
  const [draftTicketsDetail, setDraftTicketsDetail] = useState('');
  const [draftPhysicalTicketing, setDraftPhysicalTicketing] = useState('');
  const [draftMultiStep, setDraftMultiStep] = useState('');

  const [sheet, setSheet] = useState<EditSheet>(null);
  const [draftText, setDraftText] = useState('');
  const [draftPhone, setDraftPhone] = useState('');
  const [draftEmail, setDraftEmail] = useState('');
  const [draftWeb, setDraftWeb] = useState('');
  const [draftIg, setDraftIg] = useState('');
  const [draftFb, setDraftFb] = useState('');
  const [savingZone, setSavingZone] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [locating, setLocating] = useState(false);
  const [zoneError, setZoneError] = useState<string | null>(null);

  const displayCover = useCoverDisplayUri(coverLocal ?? venue?.coverUrl ?? null);
  const nameRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const typeLabel = useMemo(() => {
    if (!application) return '';
    if (application.establishmentType === 'autre') {
      return application.establishmentTypeOther?.trim() || ESTABLISHMENT_TYPE_LABEL.autre;
    }
    return ESTABLISHMENT_TYPE_LABEL[application.establishmentType] ?? '';
  }, [application]);

  const cityLabel = application?.city?.trim() ?? '';

  const soft: SoftChecks = useMemo(() => {
    const lieuText = (about.trim() || description.trim()).length > 0;
    const hasGps = locationLat != null && locationLng != null;
    const hasLogo = logoUri.trim().length > 0 && /^https?:\/\//i.test(logoUri.trim());
    return {
      cover: Boolean(displayCover),
      logo: hasLogo,
      name: title.trim().length >= 2,
      type: Boolean(typeLabel && cityLabel),
      gallery: galleryUrls.length >= 3,
      description: lieuText,
      practical: Boolean(openingHours.trim() && address.trim() && hasGps),
      afterPurchase: afterPurchaseInvora.trim().length >= AFTER_PURCHASE_MIN,
      onSite: onSiteOnly.trim().length >= ON_SITE_MIN,
      offers: offerCount > 0,
    };
  }, [
    displayCover,
    logoUri,
    title,
    typeLabel,
    cityLabel,
    galleryUrls.length,
    about,
    description,
    openingHours,
    address,
    locationLat,
    locationLng,
    afterPurchaseInvora,
    onSiteOnly,
    offerCount,
  ]);

  const softScore = useMemo(
    () => Object.values(soft).filter(Boolean).length,
    [soft],
  );

  const contactItems = useMemo((): VenueContactBandItem[] => {
    const items: VenueContactBandItem[] = [];
    const phone = contactPhone.trim();
    if (phone) {
      items.push({
        id: 'phone',
        icon: 'chatbubble',
        label: phone,
        onPress: () => void Linking.openURL(`tel:${phone.replace(/\s+/g, '')}`),
      });
    }
    const mail = contactEmail.trim();
    if (mail) {
      items.push({
        id: 'email',
        icon: 'mail',
        label: mail,
        onPress: () => void Linking.openURL(`mailto:${mail}`),
      });
    }
    const site = website.trim();
    if (site) {
      const href = site.startsWith('http') ? site : `https://${site}`;
      items.push({
        id: 'website',
        icon: 'open',
        label: site.replace(/^https?:\/\//i, ''),
        onPress: () => void Linking.openURL(href),
      });
    }
    if (instagram.trim()) {
      const handle = instagram.replace(/^@/, '');
      items.push({
        id: 'instagram',
        icon: 'open',
        label: `@${handle}`,
        onPress: () => void Linking.openURL(`https://instagram.com/${handle}`),
      });
    }
    if (facebook.trim()) {
      items.push({
        id: 'facebook',
        icon: 'open',
        label: 'Facebook',
        onPress: () => void Linking.openURL(facebook.startsWith('http') ? facebook : `https://facebook.com/${facebook}`),
      });
    }
    return items;
  }, [contactEmail, contactPhone, facebook, instagram, website]);

  const isPublished = venue?.status === 'published';
  const canPublishSoft = Object.values(soft).every(Boolean);

  const load = useCallback(async () => {
    if (!user?.id) return;
    try {
      setLoadError(null);
      const app = await professionalApplicationService.myApplication();
      setApplication(app);
      setLogoUri(app?.logoUrl?.trim() ?? '');
      if (!app?.venueEventId) {
        setVenue(null);
        return;
      }
      const [v, tickets] = await Promise.all([
        getMyVenue(user.id, app.venueEventId),
        listTicketTypes(app.venueEventId).catch(() => []),
      ]);
      setVenue(v);
      setOfferCount(tickets.length);
      if (v) {
        setTitle(v.title ?? '');
        setDescription(v.description ?? '');
        setAddress(v.locationAddress ?? '');
        setLocationLat(v.locationLat ?? null);
        setLocationLng(v.locationLng ?? null);
        if (
          v.locationAddress &&
          (v.locationLat == null || v.locationLng == null)
        ) {
          const query = [v.locationAddress, app.city].filter(Boolean).join(', ');
          const country = app.country ?? '';
          const countryCode =
            /s[eé]n[eé]gal/i.test(country) || country.trim().toUpperCase() === 'SN'
              ? 'sn'
              : undefined;
          void geocodeAddress(query, { countryCode }).then((point) => {
            if (!point) return;
            setLocationLat(point.lat);
            setLocationLng(point.lng);
            void updateVenueBasics(v.id, {
              locationAddress: v.locationAddress ?? undefined,
              locationLat: point.lat,
              locationLng: point.lng,
            });
          });
        }
        setCoverLocal(null);
        const profile = (v.venueProfile ?? {}) as VenueProfile;
        setContactPhone(profile.contactPhone ?? '');
        setContactEmail(profile.contactEmail ?? '');
        setWebsite(profile.website ?? '');
        setOpeningHours(profile.openingHours ?? '');
        setAbout(profile.about ?? '');
        setGalleryUrls(
          (Array.isArray(profile.galleryUrls) ? profile.galleryUrls : []).slice(
            0,
            VITRINE_GALLERY_MAX,
          ),
        );
        const social = profile.socialLinks ?? {};
        setInstagram(social.instagram ?? '');
        setFacebook(social.facebook ?? '');
        const extended = readVenueProfileExtended(profile);
        setAfterPurchaseInvora(extended.afterPurchaseInvora);
        setOnSiteOnly(extended.onSiteOnly);
        setVenueFlags(extended.venueFlags);
      }
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Impossible de charger l'établissement.");
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  /** Ouverture directe d'une section depuis la fiche profil (`?section=horaires`). */
  const sectionParam = useLocalSearchParams<{ section?: string }>().section;
  const sectionConsumed = useRef<string | null>(null);
  useEffect(() => {
    if (!venue || !sectionParam || sectionConsumed.current === sectionParam) return;
    if (!DEEP_LINK_SHEETS.includes(sectionParam as Exclude<EditSheet, null>)) return;
    sectionConsumed.current = sectionParam;
    openSheet(sectionParam as Exclude<EditSheet, null>);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [venue, sectionParam]);

  function openSheet(kind: EditSheet) {
    setZoneError(null);
    if (kind === 'lieu') setDraftText(about || description);
    if (kind === 'horaires') setDraftText(openingHours);
    if (kind === 'afterPurchase') setDraftText(afterPurchaseInvora);
    if (kind === 'onSite') setDraftText(onSiteOnly);
    if (kind === 'accessFlags') {
      setDraftTicketsDetail(venueFlags.ticketsAtEntryDetail ?? '');
      setDraftPhysicalTicketing(venueFlags.physicalTicketing ?? '');
      setDraftMultiStep(venueFlags.multiStepAccess ?? '');
    }
    if (kind === 'adresse') setDraftText(address);
    if (kind === 'contact') {
      const fill = profileContactFill(profile, user?.email);
      setDraftPhone(fillIfEmpty(contactPhone, fill.phone));
      setDraftEmail(fillIfEmpty(contactEmail, fill.email));
      setDraftWeb(website);
      setDraftIg(instagram);
      setDraftFb(facebook);
    }
    setSheet(kind);
  }

  async function saveName() {
    if (!venue || !user?.id) return;
    const next = title.trim();
    if (next === (venue.title ?? '').trim()) {
      setEditingName(false);
      return;
    }
    setSavingZone(true);
    try {
      await updateVenueBasics(venue.id, { title: next || undefined });
      feedback.success('Nom enregistré.');
      await load();
    } catch (e) {
      feedback.error(e instanceof Error ? e.message : 'Enregistrement impossible.');
      setTitle(venue.title ?? '');
    } finally {
      setSavingZone(false);
      setEditingName(false);
    }
  }

  async function saveCover(uri: string) {
    if (!venue || !user?.id) return;
    setCoverLocal(uri);
    setSavingZone(true);
    try {
      const coverUrl = await uploadEventCover(user.id, uri);
      await updateVenueBasics(venue.id, { coverUrl });
      feedback.success('Couverture enregistrée.');
      await load();
    } catch (e) {
      setCoverLocal(null);
      feedback.error(e instanceof Error ? e.message : 'Couverture refusée.');
    } finally {
      setSavingZone(false);
    }
  }

  async function onPickCover() {
    Alert.alert('Couverture', 'Choisissez une source', [
      { text: 'Photographier', onPress: () => void pickAndSetCover('camera') },
      { text: 'Galerie', onPress: () => void pickAndSetCover('library') },
      { text: 'Annuler', style: 'cancel' },
    ]);
  }

  async function pickAndSetCover(source: 'camera' | 'library') {
    const result = await pickImage(source);
    if (!result || result.canceled || !result.assets?.[0]) return;
    await saveCover(result.assets[0].uri);
  }

  async function saveLogo(uri: string) {
    if (!user?.id) return;
    setLogoUri(uri);
    setSavingZone(true);
    try {
      const logoUrl = await uploadEstablishmentLogo(user.id, uri);
      await professionalApplicationService.updateLogo(logoUrl);
      setLogoUri(logoUrl);
      feedback.success('Logo enregistré.');
      await load();
    } catch (e) {
      feedback.error(e instanceof Error ? e.message : 'Logo refusé.');
      await load();
    } finally {
      setSavingZone(false);
    }
  }

  async function onPickLogo() {
    Alert.alert('Logo établissement', 'Obligatoire pour publier', [
      { text: 'Photographier', onPress: () => void pickAndSetLogo('camera') },
      { text: 'Galerie', onPress: () => void pickAndSetLogo('library') },
      { text: 'Annuler', style: 'cancel' },
    ]);
  }

  async function pickAndSetLogo(source: 'camera' | 'library') {
    const result = await pickImage(source);
    if (!result || result.canceled || !result.assets?.[0]) return;
    await saveLogo(result.assets[0].uri);
  }

  async function applyPlaybookSuggestions() {
    if (!venue || !application) return;
    const next = applyPlaybookToEmptyProfile(application.establishmentType, {
      afterPurchaseInvora,
      onSiteOnly,
      venueFlags,
    });
    setAfterPurchaseInvora(next.afterPurchaseInvora);
    setOnSiteOnly(next.onSiteOnly);
    setVenueFlags(next.venueFlags);
    setSavingZone(true);
    try {
      await updateVenueProfile(venue.id, {
        afterPurchaseInvora: next.afterPurchaseInvora,
        onSiteOnly: next.onSiteOnly,
        venueFlags: next.venueFlags,
      });
      feedback.success('Suggestions appliquées pour votre type de lieu.');
    } catch (e) {
      feedback.error(e instanceof Error ? e.message : 'Enregistrement impossible.');
      await load();
    } finally {
      setSavingZone(false);
    }
  }

  async function saveAccessFlags(flags: VenueOperatingFlags) {
    if (!venue) return;
    setVenueFlags(flags);
    setSavingZone(true);
    try {
      await updateVenueProfile(venue.id, { venueFlags: flags });
      feedback.success('Fonctionnement enregistré.');
    } catch (e) {
      feedback.error(e instanceof Error ? e.message : 'Enregistrement impossible.');
      await load();
    } finally {
      setSavingZone(false);
    }
  }

  async function onPickGallerySlot() {
    if (galleryUrls.length >= VITRINE_GALLERY_MAX) {
      feedback.error(`La galerie est limitée à ${VITRINE_GALLERY_MAX} photos.`);
      return;
    }
    Alert.alert('Galerie', 'Ajouter des photos', [
      { text: 'Photographier', onPress: () => void addGallery('camera') },
      { text: 'Choisir plusieurs', onPress: () => void addGallery('library') },
      { text: 'Annuler', style: 'cancel' },
    ]);
  }

  async function addGallery(source: 'camera' | 'library') {
    if (!venue || !user?.id) return;
    const remaining = VITRINE_GALLERY_MAX - galleryUrls.length;
    if (remaining <= 0) return;

    setSavingZone(true);
    try {
      if (source === 'camera') {
        const uri = await pickGalleryImageFromCamera();
        if (!uri) return;
        const url = await uploadEventMedia(user.id, uri, 'gallery');
        const next = mergeVenueGalleryUrls(galleryUrls, [url]).slice(0, VITRINE_GALLERY_MAX);
        await updateVenueProfile(venue.id, { galleryUrls: next });
        setGalleryUrls(next);
        feedback.success('Photo ajoutée.');
        return;
      }

      const localUris = await pickGalleryImagesFromDevice(remaining);
      if (localUris.length === 0) return;

      const uploaded: string[] = [];
      for (const local of localUris) {
        uploaded.push(await uploadEventMedia(user.id, local, 'gallery'));
      }
      const next = mergeVenueGalleryUrls(galleryUrls, uploaded).slice(0, VITRINE_GALLERY_MAX);
      await updateVenueProfile(venue.id, { galleryUrls: next });
      setGalleryUrls(next);
      feedback.success(
        uploaded.length > 1 ? `${uploaded.length} photos ajoutées.` : 'Photo ajoutée.',
      );
    } catch (e) {
      feedback.error(e instanceof Error ? e.message : 'Ajout impossible.');
    } finally {
      setSavingZone(false);
    }
  }

  async function removeGallery(uri: string) {
    if (!venue) return;
    const next = galleryUrls.filter((u) => u !== uri);
    setGalleryUrls(next);
    setSavingZone(true);
    try {
      await updateVenueProfile(venue.id, { galleryUrls: next });
    } catch (e) {
      feedback.error(e instanceof Error ? e.message : 'Suppression impossible.');
      await load();
    } finally {
      setSavingZone(false);
    }
  }

  async function captureGps() {
    setLocating(true);
    try {
      const region = await detectCurrentRegion();
      setLocationLat(region.lat);
      setLocationLng(region.lng);
      setDraftText((cur) => fillIfEmpty(cur, region.address));
      feedback.success('Adresse et position proposées — enregistrez.');
    } catch (e) {
      feedback.error(
        e instanceof Error && e.message === 'location_permission_denied'
          ? 'Autorisez la localisation pour « Près de vous ».'
          : e instanceof Error
            ? e.message
            : 'Position indisponible.',
      );
    } finally {
      setLocating(false);
    }
  }

  async function saveSheetZone() {
    if (!venue || !user?.id || !sheet) return;
    setZoneError(null);
    setSavingZone(true);
    try {
      if (sheet === 'lieu') {
        const text = draftText.trim();
        setAbout(text);
        await updateVenueProfile(venue.id, { about: text || undefined });
        await updateVenueBasics(venue.id, { description: text || undefined });
        setDescription(text);
      } else if (sheet === 'horaires') {
        const text = draftText.trim();
        setOpeningHours(text);
        await updateVenueProfile(venue.id, { openingHours: text || undefined });
      } else if (sheet === 'afterPurchase') {
        const text = draftText.trim();
        if (text.length < AFTER_PURCHASE_MIN) {
          setZoneError(`Décrivez au moins ${AFTER_PURCHASE_MIN} caractères ce que fait l’acheteur avec son QR.`);
          return;
        }
        setAfterPurchaseInvora(text);
        await updateVenueProfile(venue.id, { afterPurchaseInvora: text });
      } else if (sheet === 'onSite') {
        const text = draftText.trim();
        if (text.length < ON_SITE_MIN) {
          setZoneError(`Indiquez ce qui se règle sur place (min. ${ON_SITE_MIN} caractères).`);
          return;
        }
        setOnSiteOnly(text);
        await updateVenueProfile(venue.id, { onSiteOnly: text });
      } else if (sheet === 'accessFlags') {
        const next: VenueOperatingFlags = {
          ticketsAtEntry: venueFlags.ticketsAtEntry,
          ticketsAtEntryDetail: draftTicketsDetail.trim() || undefined,
          cashOnSite: venueFlags.cashOnSite,
          physicalTicketing: draftPhysicalTicketing.trim() || undefined,
          multiStepAccess: draftMultiStep.trim() || undefined,
        };
        await saveAccessFlags(next);
        setSheet(null);
        return;
      } else if (sheet === 'adresse') {
        const text = draftText.trim();
        setAddress(text);
        let lat = locationLat;
        let lng = locationLng;
        if ((lat == null || lng == null) && text) {
          const query = [text, cityLabel].filter(Boolean).join(', ');
          const country = application?.country ?? '';
          const countryCode =
            /s[eé]n[eé]gal/i.test(country) || country.trim().toUpperCase() === 'SN'
              ? 'sn'
              : undefined;
          const point = await geocodeAddress(query, { countryCode }).catch(() => null);
          if (point) {
            lat = point.lat;
            lng = point.lng;
            setLocationLat(lat);
            setLocationLng(lng);
          }
        }
        await updateVenueBasics(venue.id, {
          locationAddress: text || undefined,
          locationLat: lat,
          locationLng: lng,
        });
      } else if (sheet === 'contact') {
        const phone = draftPhone.trim();
        const mail = draftEmail.trim();
        const web = normalizeWebsite(draftWeb);
        const ig = normalizeSocialHandle(draftIg);
        const fb = normalizeSocialHandle(draftFb);
        setContactPhone(phone);
        setContactEmail(mail);
        setWebsite(web);
        setInstagram(ig);
        setFacebook(fb);
        const socialLinks: Record<string, string> = {};
        if (ig) socialLinks.instagram = ig;
        if (fb) socialLinks.facebook = fb;
        await updateVenueProfile(venue.id, {
          contactPhone: phone || undefined,
          contactEmail: mail || undefined,
          website: web || undefined,
          socialLinks: Object.keys(socialLinks).length > 0 ? socialLinks : undefined,
        });
      }
      setSheet(null);
      feedback.success('Zone enregistrée.');
      await load();
    } catch (e) {
      setZoneError(e instanceof Error ? e.message : 'Enregistrement impossible.');
    } finally {
      setSavingZone(false);
    }
  }

  async function handleBarSave() {
    if (editingName) {
      await saveName();
      return;
    }
    feedback.success('Tout est à jour.');
  }

  async function handlePublishToggle() {
    if (!venue) return;
    const publishingNow = venue.status !== 'published';
    if (publishingNow && !canPublishSoft) {
      feedback.error('Complétez la checklist avant de publier.');
      openSheet('checklist');
      return;
    }
    if (publishingNow && (locationLat == null || locationLng == null)) {
      const ok = await confirmPublishWithoutGps();
      if (!ok) return;
    }
    setPublishing(true);
    try {
      if (venue.status === 'published') {
        await unpublishProfessionalVenue(venue.id);
        await invalidateVisitorDiscovery(queryClient);
        feedback.success('Vitrine dépubliée.');
      } else {
        const checklist = await getVenueChecklist(venue.id);
        if (!checklist.isPublishable) {
          feedback.error('Profil incomplet — vérifiez la checklist.');
          openSheet('checklist');
          return;
        }
        await publishProfessionalVenue(venue.id);
        await invalidateVisitorDiscovery(queryClient);
        feedback.success('Vitrine publiée.');
      }
      await load();
    } catch (e) {
      feedback.error(e instanceof Error ? e.message : 'La publication a échoué.');
    } finally {
      setPublishing(false);
    }
  }

  if (venue === undefined && !loadError) {
    return (
      <View style={styles.root}>
        <LoadingState message="Chargement de votre vitrine…" />
      </View>
    );
  }

  if (loadError) {
    return (
      <View style={styles.root}>
        <EmptyState
          icon="alert-circle"
          title="Impossible de charger"
          description={loadError}
          actionLabel="Réessayer"
          onAction={() => void load()}
        />
      </View>
    );
  }

  if (!venue) {
    return (
      <View style={styles.root}>
        <EmptyState
          icon="alert-circle"
          title="Aucun établissement"
          description="Créez d'abord votre établissement pour accéder à cette page."
          actionLabel="Créer mon établissement"
          onAction={() => router.replace('/(tabs)/compte/professionnel/etablissement/creer' as never)}
        />
      </View>
    );
  }

  const lieuPreview = (about || description).trim();
  const hasCover = Boolean(displayCover);
  const breathePrimary = !hasCover ? 'cover' : !lieuPreview ? 'lieu' : offerCount === 0 ? 'offers' : null;
  /** Plus de barre du bas dans l'espace établissement : seule la zone sûre compte. */
  const tabClearance = Math.max(insets.bottom, 10);
  const stickyH = 66;
  const stickyPad = tabClearance + stickyH + 16;

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[VITRINE.surface2, VITRINE.bg, VITRINE.bgDeep]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(227,171,85,0.09)', 'transparent']}
        style={styles.warmHalo}
        start={{ x: 0.85, y: 0 }}
        end={{ x: 0.2, y: 0.55 }}
      />

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: stickyPad, paddingTop: insets.top + 6 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void onRefresh()}
            tintColor={VITRINE.accent}
          />
        }
      >
        <View style={styles.ownerBar}>
          <PressableClean
            onPress={() =>
              router.replace('/(tabs)/compte/professionnel/etablissement' as never)
            }
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Retour"
            style={styles.backHit}
          >
            <InvoraIcon name="chevron-back" size={18} color={VITRINE.muted} />
          </PressableClean>
          <Text style={styles.brand}>INVORA</Text>
          <View style={styles.ownerSep} />
          <Text style={styles.ownerHint} numberOfLines={1}>
            Vous voyez ce que voient les visiteurs
          </Text>
          <PressableClean
            style={[styles.statusPill, isPublished ? styles.statusPublished : styles.statusDraft]}
            onPress={() => openSheet('checklist')}
            pressedOpacity={0.9}
            accessibilityRole="button"
            accessibilityLabel="Voir la checklist"
          >
            <View style={[styles.statusDot, isPublished ? styles.dotPublished : styles.dotDraft]} />
            <Text style={[styles.statusTxt, isPublished && styles.statusTxtPublished]}>
              {isPublished ? 'Publié' : 'Brouillon'}
            </Text>
          </PressableClean>
        </View>

        <View style={[styles.hero, hasCover && styles.heroFilled]}>
          <PressableClean
            style={[styles.coverWrap, hasCover ? styles.coverFilled : styles.coverEmptyFrame]}
            onPress={() => void onPickCover()}
            pressedOpacity={0.96}
            accessibilityRole="button"
            accessibilityLabel={hasCover ? 'Changer la couverture' : 'Ajouter la couverture'}
          >
            {hasCover ? (
              <>
                <Image source={{ uri: displayCover! }} style={styles.coverImage} resizeMode="cover" />
                <LinearGradient
                  colors={[
                    'rgba(15,13,12,0.35)',
                    'transparent',
                    'rgba(15,13,12,0.15)',
                    'rgba(15,13,12,0.72)',
                    VITRINE.bg,
                  ]}
                  locations={[0, 0.28, 0.5, 0.82, 1]}
                  style={StyleSheet.absoluteFill}
                />
                <View style={styles.changePhotoBtn}>
                  <InvoraIcon name="camera" size={13} color={VITRINE.accentText} />
                  <Text style={styles.changePhotoTxt}>Changer la photo</Text>
                </View>
              </>
            ) : (
              <View style={styles.coverEmptyInner}>
                <View style={styles.plusCircle}>
                  <BreathingRing active={breathePrimary === 'cover'} size={48} />
                  <InvoraIcon name="add" size={20} color={VITRINE.accent} />
                </View>
                <Text style={styles.coverEmptyTitle}>Ajouter la couverture</Text>
                <Text style={styles.coverEmptyHelp}>Une photo paysage, la nuit de préférence</Text>
              </View>
            )}
          </PressableClean>

          <View style={[styles.identityBlock, hasCover && styles.identityOverCover]}>
            <VenueLogoMedallion
              uri={logoUri}
              size={80}
              label={`Logo de ${title.trim() || 'établissement'}`}
              emptyLabel="Ajouter le logo"
              onPress={() => void onPickLogo()}
              style={styles.identityMedallion}
            />

            {editingName ? (
              <TextInput
                ref={nameRef}
                value={title}
                onChangeText={setTitle}
                onBlur={() => void saveName()}
                onSubmitEditing={() => void saveName()}
                returnKeyType="done"
                placeholder="Nom du lieu"
                placeholderTextColor={VITRINE.muted2}
                style={styles.nameInput}
                autoFocus
                maxLength={80}
              />
            ) : (
              <PressableClean
                onPress={() => {
                  setEditingName(true);
                  requestAnimationFrame(() => nameRef.current?.focus());
                }}
                pressedOpacity={0.9}
                accessibilityRole="button"
                accessibilityLabel="Modifier le nom"
              >
                <Text style={[styles.nameText, !title.trim() && styles.nameGhost]}>
                  {title.trim() || 'Nom du lieu'}
                </Text>
                {!title.trim() ? <View style={styles.nameUnderline} /> : null}
              </PressableClean>
            )}

            <PressableClean
              style={[styles.typePill, !(typeLabel && cityLabel) && styles.typePillEmpty]}
              onPress={() => openSheet('typeVille')}
              pressedOpacity={0.9}
            >
              {typeLabel && cityLabel ? (
                <Text style={styles.typeFilled}>
                  <Text style={styles.typeAccent}>{typeLabel.toUpperCase()}</Text>
                  <Text style={styles.typeSep}>  ·  </Text>
                  <Text style={styles.typeCity}>{cityLabel.toUpperCase()}</Text>
                </Text>
              ) : (
                <Text style={styles.typeEmpty}>+ TYPE & VILLE</Text>
              )}
            </PressableClean>
          </View>
        </View>

        <VenueVitrineSection
          style={styles.sectionGap}
          label="Galerie"
          right={`${galleryUrls.length} / ${VITRINE_GALLERY_MAX}`}
          bodyStyle={styles.gallerySectionBody}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.galleryRow}
          >
            {galleryUrls.map((uri) => (
              <View key={uri} style={styles.gallerySlot}>
                <Image source={{ uri }} style={styles.galleryImg} />
                <PressableClean
                  style={styles.galleryRemove}
                  onPress={() => void removeGallery(uri)}
                  accessibilityLabel="Retirer cette photo"
                >
                  <InvoraIcon name="close" size={12} color={VITRINE.text} />
                </PressableClean>
              </View>
            ))}
            {galleryUrls.length < VITRINE_GALLERY_MAX
              ? Array.from({
                  length: Math.min(3, VITRINE_GALLERY_MAX - galleryUrls.length),
                }).map((_, i) => (
                  <PressableClean
                    key={`empty-${i}`}
                    style={styles.galleryEmpty}
                    onPress={() => void onPickGallerySlot()}
                    pressedOpacity={0.88}
                  >
                    <InvoraIcon name="add" size={15} color={VITRINE.accent} />
                    <Text style={styles.galleryEmptyTxt}>PHOTO</Text>
                  </PressableClean>
                ))
              : null}
          </ScrollView>
        </VenueVitrineSection>

        <VenueVitrineSection style={styles.sectionGap} label="Le lieu">
          <PressableClean
            style={[styles.lieuZone, !lieuPreview && styles.lieuZoneEmpty]}
            onPress={() => openSheet('lieu')}
            pressedOpacity={0.92}
          >
            {lieuPreview ? (
              <Text style={styles.lieuText}>{lieuPreview}</Text>
            ) : (
              <View style={styles.emptyStack}>
                <View style={styles.plusCircleSm}>
                  <BreathingRing active={breathePrimary === 'lieu'} size={36} />
                  <InvoraIcon name="pencil" size={14} color={VITRINE.accent} />
                </View>
                <Text style={styles.emptyAction}>Écrire l'histoire du lieu</Text>
              </View>
            )}
          </PressableClean>
        </VenueVitrineSection>

        <VenueVitrineSection
          style={styles.sectionGap}
          label="Accès INVORA"
          right={application ? 'Suggestions' : undefined}
          onRightPress={application ? () => void applyPlaybookSuggestions() : undefined}
          bodyStyle={styles.practicalSectionBody}
        >
          <View style={styles.practicalList}>
            <PracticalRow
              label="Après l'achat"
              value={afterPurchaseInvora}
              empty="Que fait l'acheteur avec son QR ?"
              sub={
                afterPurchaseInvora.trim().length > 0 && afterPurchaseInvora.trim().length < AFTER_PURCHASE_MIN
                  ? `Min. ${AFTER_PURCHASE_MIN} caractères`
                  : undefined
              }
              onPress={() => openSheet('afterPurchase')}
            />
            <PracticalRow
              label="Sur place uniquement"
              value={onSiteOnly}
              empty="Suppléments, tarifs spéciaux…"
              onPress={() => openSheet('onSite')}
            />
            <View style={styles.flagRow}>
              <Text style={styles.practicalLabel}>Tickets remis à l'entrée</Text>
              <Switch
                value={Boolean(venueFlags.ticketsAtEntry)}
                onValueChange={(on) =>
                  void saveAccessFlags({ ...venueFlags, ticketsAtEntry: on })
                }
              />
            </View>
            <View style={styles.flagRow}>
              <Text style={styles.practicalLabel}>Extras en espèces sur place</Text>
              <Switch
                value={Boolean(venueFlags.cashOnSite)}
                onValueChange={(on) => void saveAccessFlags({ ...venueFlags, cashOnSite: on })}
              />
            </View>
            <PracticalRow
              label="Guichet / accès en étapes"
              value={[venueFlags.physicalTicketing, venueFlags.multiStepAccess]
                .filter(Boolean)
                .join(' · ')}
              empty="Ferry, guichet annexe…"
              onPress={() => openSheet('accessFlags')}
              last
            />
          </View>
        </VenueVitrineSection>

        <VenueVitrineSection
          style={styles.sectionGap}
          label="Infos pratiques"
          bodyStyle={styles.practicalSectionBody}
        >
          <View style={styles.practicalList}>
            <PracticalRow
              label="Horaires"
              value={openingHours}
              empty="Ajouter les horaires"
              onPress={() => openSheet('horaires')}
            />
            <PracticalRow
              label="Contact"
              value={contactItems.map((c) => c.label).join(' · ')}
              empty="Ajouter téléphone, e-mail ou site"
              onPress={() => openSheet('contact')}
            />
            <PracticalRow
              label="Adresse"
              value={
                [address, cityLabel].filter(Boolean).join(' · ') || ''
              }
              empty="Situer le lieu"
              sub={
                locationLat != null && locationLng != null
                  ? 'Position pour « Près de vous »'
                  : address.trim()
                    ? 'Ajoutez la position pour apparaître dans « Près de vous »'
                    : undefined
              }
              onPress={() => openSheet('adresse')}
              last
            />
          </View>
        </VenueVitrineSection>

        <VenueVitrineSection
          style={styles.sectionGap}
          label="Localisation"
          bodyStyle={styles.locationSectionBody}
        >
          <PressableClean
            style={[
              styles.locationZone,
              !(address.trim() || (locationLat != null && locationLng != null)) &&
                styles.locationZoneEmpty,
            ]}
            onPress={() => openSheet('adresse')}
            pressedOpacity={0.92}
            accessibilityRole="button"
            accessibilityLabel="Modifier la localisation"
          >
            {locationLat != null && locationLng != null ? (
              <VenueStaticMap
                lat={locationLat}
                lng={locationLng}
                height={148}
                accessibilityLabel="Carte de l’établissement"
              />
            ) : null}
            {address.trim() || cityLabel ? (
              <View style={styles.locationCopy}>
                <InvoraIcon name="location" size={16} color={VITRINE.accent} />
                <View style={styles.locationTextCol}>
                  <Text style={styles.locationTitle} numberOfLines={2}>
                    {title.trim() || 'Votre établissement'}
                  </Text>
                  <Text style={styles.locationAddr} numberOfLines={3}>
                    {[address, cityLabel].filter(Boolean).join(' · ')}
                  </Text>
                  {locationLat != null && locationLng != null ? (
                    <Text style={styles.locationGps}>
                      Position enregistrée · visible dans « Près de vous »
                    </Text>
                  ) : (
                    <Text style={styles.locationGpsWarn}>
                      Position manquante — capturez-la pour la carte
                    </Text>
                  )}
                </View>
              </View>
            ) : (
              <View style={styles.emptyStack}>
                <View style={styles.plusCircleSm}>
                  <BreathingRing
                    active={
                      breathePrimary !== 'cover' &&
                      breathePrimary !== 'lieu' &&
                      breathePrimary !== 'offers'
                    }
                    size={36}
                  />
                  <InvoraIcon name="location" size={14} color={VITRINE.accent} />
                </View>
                <Text style={styles.emptyAction}>Situer le lieu</Text>
                <Text style={styles.coverEmptyHelp}>
                  Adresse et position GPS — indispensables pour « Près de vous ».
                </Text>
              </View>
            )}
          </PressableClean>
        </VenueVitrineSection>

        <VenueVitrineSection style={styles.sectionGap} label="Accès">
          <PressableClean
            style={[styles.offersZone, offerCount === 0 && styles.offersZoneEmpty]}
            onPress={() =>
              router.push('/(tabs)/compte/professionnel/etablissement/offres/lot' as never)
            }
            pressedOpacity={0.92}
          >
            {offerCount > 0 ? (
              <>
                <Text style={styles.offersFilled}>
                  {offerCount} accès
                </Text>
                <Text style={styles.offersHint}>Gérer les billets d’entrée</Text>
              </>
            ) : (
              <View style={styles.emptyStack}>
                <View style={styles.plusCircleSm}>
                  <BreathingRing active={breathePrimary === 'offers'} size={36} />
                  <InvoraIcon name="ticket" size={14} color={VITRINE.accent} />
                </View>
                <Text style={styles.emptyAction}>Vos accès apparaîtront ici</Text>
                <Text style={styles.coverEmptyHelp}>
                  Un premier billet d’entrée suffit pour ouvrir la vente.
                </Text>
                <Text style={styles.createOfferLink}>Créer un ou plusieurs accès</Text>
              </View>
            )}
          </PressableClean>
        </VenueVitrineSection>

        <Text style={styles.footerMark}>INVORA · Vitrine du lieu</Text>
      </ScrollView>

      <View style={[styles.sticky, { paddingBottom: tabClearance }]}>
        <PressableClean
          style={styles.gaugeCol}
          onPress={() => openSheet('checklist')}
          pressedOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Voir la checklist"
        >
          <Text style={styles.gaugeLabel}>
            {softScore === SOFT_CHECK_TOTAL ? 'Tout est prêt' : `À compléter · ${softScore}/${SOFT_CHECK_TOTAL}`}
          </Text>
          <View style={styles.gaugeTrack}>
            <View style={[styles.gaugeFill, { width: `${(softScore / SOFT_CHECK_TOTAL) * 100}%` }]} />
          </View>
        </PressableClean>
        <PressableClean
          style={styles.btnSave}
          onPress={() => void handleBarSave()}
          disabled={savingZone}
          pressedOpacity={0.88}
          accessibilityRole="button"
        >
          <Text style={styles.btnSaveTxt}>{savingZone ? '…' : 'Enregistrer'}</Text>
        </PressableClean>
        <PressableClean
          style={[styles.btnPublish, isPublished && styles.btnUnpublish]}
          onPress={() => void handlePublishToggle()}
          disabled={publishing}
          pressedOpacity={0.88}
          accessibilityRole="button"
        >
          <Text style={[styles.btnPublishTxt, isPublished && styles.btnUnpublishTxt]}>
            {publishing ? '…' : isPublished ? 'Dépublier' : 'Publier'}
          </Text>
        </PressableClean>
      </View>

      <EditSheetModal
        visible={sheet !== null}
        title={sheetTitle(sheet)}
        help={sheetHelp(sheet)}
        onClose={() => setSheet(null)}
        onSave={
          sheet === 'checklist' || sheet === 'typeVille' || sheet === 'logo'
            ? undefined
            : () => void saveSheetZone()
        }
        saving={savingZone}
        error={zoneError}
      >
        {sheet === 'lieu' ||
        sheet === 'horaires' ||
        sheet === 'adresse' ||
        sheet === 'afterPurchase' ||
        sheet === 'onSite' ? (
          <>
            {sheet === 'horaires' ? (
              <View style={styles.chipWrap}>
                {OPENING_HOUR_PRESETS.map((p) => (
                  <PressableClean
                    key={p.value}
                    style={[styles.quickChip, draftText === p.value && styles.quickChipOn]}
                    onPress={() => setDraftText(p.value)}
                    pressedOpacity={0.9}
                  >
                    <Text style={styles.quickChipTxt}>{p.label}</Text>
                  </PressableClean>
                ))}
              </View>
            ) : null}
            <Text style={styles.fieldCaption}>
              {sheet === 'lieu' ? 'Texte' : sheet === 'horaires' ? 'Horaires' : 'Adresse'}
            </Text>
            <TextInput
              value={draftText}
              onChangeText={setDraftText}
              multiline={sheet !== 'adresse'}
              placeholder={
                sheet === 'lieu'
                  ? 'L’histoire, les collections, ce qu’on ressent en entrant.'
                  : sheet === 'horaires'
                    ? 'Mar – Dim · 10h – 19h'
                    : '12, rue Mohamed V'
              }
              placeholderTextColor={VITRINE.muted2}
              style={[styles.sheetInput, sheet !== 'adresse' && styles.sheetMultiline]}
              textContentType={sheet === 'adresse' ? 'fullStreetAddress' : undefined}
            />
            {sheet === 'adresse' ? (
              <PressableClean
                style={styles.gpsBtn}
                onPress={() => void captureGps()}
                disabled={locating}
              >
                <InvoraIcon name="location" size={16} color={VITRINE.accent} />
                <Text style={styles.gpsBtnTxt}>
                  {locating
                    ? 'Localisation…'
                    : locationLat != null
                      ? 'Recapturer et proposer l’adresse'
                      : 'Remplir avec ma position'}
                </Text>
              </PressableClean>
            ) : null}
          </>
        ) : null}

        {sheet === 'contact' ? (
          <View style={styles.contactFields}>
            <PressableClean
              style={styles.gpsBtn}
              onPress={() => {
                const fill = profileContactFill(profile, user?.email);
                if (fill.phone) setDraftPhone(fill.phone);
                if (fill.email) setDraftEmail(fill.email);
              }}
              pressedOpacity={0.88}
            >
              <InvoraIcon name="person" size={16} color={VITRINE.accent} />
              <Text style={styles.gpsBtnTxt}>Reprendre mon compte</Text>
            </PressableClean>
            <Text style={styles.fieldCaption}>Téléphone</Text>
            <TextInput
              value={draftPhone}
              onChangeText={setDraftPhone}
              placeholder="77 000 00 00"
              placeholderTextColor={VITRINE.muted2}
              keyboardType="phone-pad"
              textContentType="telephoneNumber"
              autoComplete="tel"
              style={styles.sheetInput}
            />
            <Text style={styles.fieldCaption}>E-mail</Text>
            <TextInput
              value={draftEmail}
              onChangeText={setDraftEmail}
              placeholder="contact@votre-lieu.sn"
              placeholderTextColor={VITRINE.muted2}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="emailAddress"
              autoComplete="email"
              style={styles.sheetInput}
            />
            <Text style={styles.fieldCaption}>Site web</Text>
            <TextInput
              value={draftWeb}
              onChangeText={setDraftWeb}
              onBlur={() => setDraftWeb((v) => normalizeWebsite(v))}
              placeholder="votre-lieu.sn"
              placeholderTextColor={VITRINE.muted2}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              style={styles.sheetInput}
            />
            <Text style={styles.fieldCaption}>Instagram</Text>
            <TextInput
              value={draftIg}
              onChangeText={setDraftIg}
              onBlur={() => setDraftIg((v) => normalizeSocialHandle(v))}
              placeholder="compte (sans @)"
              placeholderTextColor={VITRINE.muted2}
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.sheetInput}
            />
            <Text style={styles.fieldCaption}>Facebook</Text>
            <TextInput
              value={draftFb}
              onChangeText={setDraftFb}
              onBlur={() => setDraftFb((v) => normalizeSocialHandle(v))}
              placeholder="page"
              placeholderTextColor={VITRINE.muted2}
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.sheetInput}
            />
          </View>
        ) : null}

        {sheet === 'accessFlags' ? (
          <View style={styles.contactSheet}>
            <Text style={styles.fieldCaption}>Détail tickets à l'entrée (si activé)</Text>
            <TextInput
              value={draftTicketsDetail}
              onChangeText={setDraftTicketsDetail}
              placeholder="Ex. 10 tickets manèges"
              placeholderTextColor={VITRINE.muted2}
              style={styles.sheetInput}
            />
            <Text style={styles.fieldCaption}>Guichet physique (adresse)</Text>
            <TextInput
              value={draftPhysicalTicketing}
              onChangeText={setDraftPhysicalTicketing}
              placeholder="Ex. Bâtiment Victoria Albis, Île de Gorée"
              placeholderTextColor={VITRINE.muted2}
              style={styles.sheetInput}
            />
            <Text style={styles.fieldCaption}>Accès en plusieurs étapes</Text>
            <TextInput
              value={draftMultiStep}
              onChangeText={setDraftMultiStep}
              placeholder="Ex. Ferry depuis Dakar, puis billetterie sur l'île"
              placeholderTextColor={VITRINE.muted2}
              multiline
              numberOfLines={3}
              style={[styles.sheetInput, styles.sheetInputTall]}
            />
          </View>
        ) : null}

        {sheet === 'typeVille' ? (
          <View style={styles.typeSheetBody}>
            <Text style={styles.typeSheetValue}>
              {typeLabel && cityLabel
                ? `${typeLabel} · ${cityLabel}`
                : 'Type ou ville manquants sur le dossier.'}
            </Text>
            <Text style={styles.typeSheetNote}>
              Ces informations viennent de votre dossier professionnel. Elles apparaissent telles
              quelles sur la vitrine publique.
            </Text>
          </View>
        ) : null}

        {sheet === 'checklist' ? (
          <View style={styles.checkList}>
            {(
              [
                ['cover', 'Photo de couverture'],
                ['logo', 'Logo établissement'],
                ['name', 'Nom du lieu'],
                ['type', 'Type & ville'],
                ['gallery', 'Galerie (3 photos min.)'],
                ['description', 'Histoire du lieu'],
                ['practical', 'Horaires, adresse et position'],
                ['afterPurchase', 'Après achat INVORA'],
                ['onSite', 'Sur place uniquement'],
                ['offers', 'Au moins un accès'],
              ] as const
            ).map(([key, label]) => (
              <View key={key} style={styles.checkRow}>
                <View style={[styles.checkDot, soft[key] && styles.checkDotOn]} />
                <Text style={[styles.checkLabel, soft[key] && styles.checkLabelOn]}>{label}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </EditSheetModal>
    </View>
  );
}

function PracticalRow({
  label,
  value,
  empty,
  sub,
  onPress,
  last,
}: {
  label: string;
  value: string;
  empty: string;
  sub?: string;
  onPress: () => void;
  last?: boolean;
}) {
  const filled = Boolean(value.trim());
  return (
    <PressableClean
      style={[styles.practicalRow, last && styles.practicalRowLast]}
      onPress={onPress}
      pressedOpacity={0.9}
    >
      <Text style={styles.practicalLabel}>{label}</Text>
      <Text style={[styles.practicalValue, !filled && styles.practicalEmpty]}>
        {filled ? value : empty}
      </Text>
      {sub && filled ? <Text style={styles.practicalSub}>{sub}</Text> : null}
    </PressableClean>
  );
}

function sheetTitle(sheet: EditSheet): string {
  switch (sheet) {
    case 'lieu':
      return 'Le lieu';
    case 'horaires':
      return 'Horaires';
    case 'adresse':
      return 'Adresse & position';
    case 'contact':
      return 'Contact & réseaux';
    case 'checklist':
      return 'Checklist';
    case 'typeVille':
      return 'Type & ville';
    case 'afterPurchase':
      return 'Après l\'achat INVORA';
    case 'onSite':
      return 'Sur place uniquement';
    case 'accessFlags':
      return 'Guichet & accès';
    case 'logo':
      return 'Logo';
    default:
      return '';
  }
}

function sheetHelp(sheet: EditSheet): string {
  switch (sheet) {
    case 'lieu':
      return 'L’histoire, les collections, ce qu’on ressent en entrant.';
    case 'horaires':
      return 'Ce que les visiteurs lisent avant de venir.';
    case 'adresse':
      return 'Sert aussi au fil « Près de vous ».';
    case 'contact':
      return 'Un numéro, un e-mail, vos réseaux.';
    case 'checklist':
      return 'Onze points pour une vitrine complète et publiable.';
    case 'typeVille':
      return 'Deux mots : ce qu’est le lieu, où il se trouve.';
    case 'afterPurchase':
      return 'Ce que voit et fait le visiteur avec sa carte QR.';
    case 'onSite':
      return 'Tout ce qui ne se paie pas dans INVORA.';
    case 'accessFlags':
      return 'Options rapides affichées sur la fiche visiteur.';
    default:
      return '';
  }
}

function EditSheetModal({
  visible,
  title,
  help,
  onClose,
  onSave,
  saving,
  error,
  children,
}: {
  visible: boolean;
  title: string;
  help: string;
  onClose: () => void;
  onSave?: () => void;
  saving: boolean;
  error: string | null;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const slide = useRef(new Animated.Value(28)).current;
  const veil = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(veil, { toValue: 1, duration: 240, useNativeDriver: true }),
        Animated.timing(slide, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start();
    } else {
      slide.setValue(28);
      veil.setValue(0);
    }
  }, [visible, slide, veil]);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.sheetRoot}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Animated.View style={[styles.sheetVeil, { opacity: veil }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>
        <Animated.View
          style={[
            styles.sheetCard,
            {
              paddingBottom: Math.max(insets.bottom, 18),
              transform: [{ translateY: slide }],
            },
          ]}
        >
          <View style={styles.sheetGrabber} />
          <View style={styles.sheetTopRow}>
            <Text style={styles.sheetEyebrow}>Vous éditez</Text>
            <PressableClean onPress={onClose} hitSlop={10}>
              <Text style={styles.sheetCancelLink}>Annuler</Text>
            </PressableClean>
          </View>
          <Text style={styles.sheetTitle}>{title}</Text>
          {help ? <Text style={styles.sheetHelp}>{help}</Text> : null}
          <ScrollView
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            automaticallyAdjustKeyboardInsets
            style={styles.sheetScroll}
            contentContainerStyle={styles.sheetScrollContent}
          >
            <View style={styles.sheetBody}>{children}</View>
            {error ? <Text style={styles.zoneError}>{error}</Text> : null}
            {onSave ? (
              <PressableClean
                style={styles.sheetSave}
                onPress={onSave}
                disabled={saving}
                pressedOpacity={0.88}
              >
                <Text style={styles.sheetSaveTxt}>{saving ? '…' : 'Enregistrer cette zone'}</Text>
              </PressableClean>
            ) : (
              <PressableClean style={styles.sheetSave} onPress={onClose}>
                <Text style={styles.sheetSaveTxt}>Fermer</Text>
              </PressableClean>
            )}
            <Text style={styles.sheetFoot}>Visible par les visiteurs dès la publication</Text>
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = createThemedStyles(() => ({
  root: { flex: 1, backgroundColor: VITRINE.bg },
  warmHalo: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 280,
  },
  scroll: {
    paddingHorizontal: 20,
    gap: 22,
  },
  ownerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 36,
  },
  backHit: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    fontFamily: vitrineFonts.uiBold,
    fontSize: 9.5,
    letterSpacing: 2.6,
    color: VITRINE.accent,
  },
  ownerSep: {
    width: StyleSheet.hairlineWidth,
    height: 12,
    backgroundColor: VITRINE.lineStrong,
  },
  ownerHint: {
    flex: 1,
    fontFamily: vitrineFonts.ui,
    fontSize: 10.5,
    color: VITRINE.muted,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  statusDraft: {
    borderColor: 'rgba(227,171,85,0.55)',
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
  },
  statusPublished: {
    borderColor: 'rgba(82,169,140,0.55)',
    backgroundColor: 'rgba(82,169,140,0.10)',
  },
  statusDot: { width: 5, height: 5, borderRadius: 3 },
  dotDraft: { backgroundColor: VITRINE.accent },
  dotPublished: { backgroundColor: VITRINE.success },
  statusTxt: {
    fontFamily: vitrineFonts.uiSemiBold,
    fontSize: 9,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: VITRINE.accent,
  },
  statusTxtPublished: { color: VITRINE.successText },

  hero: { gap: 14 },
  heroFilled: { gap: 0 },
  coverWrap: {
    overflow: 'hidden',
  },
  coverEmptyFrame: {
    height: 200,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(227,171,85,0.45)',
    borderStyle: 'dashed',
    backgroundColor: 'rgba(227,171,85,0.04)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverFilled: {
    height: 268,
    borderRadius: 0,
    marginHorizontal: -20,
  },
  coverImage: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  changePhotoBtn: {
    position: 'absolute',
    top: 14,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(227,171,85,0.55)',
    backgroundColor: 'rgba(15,13,12,0.62)',
  },
  changePhotoTxt: {
    fontFamily: vitrineFonts.uiSemiBold,
    fontSize: 11,
    color: VITRINE.accentText,
  },
  coverEmptyInner: {
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 28,
  },
  plusCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(227,171,85,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  plusCircleSm: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(227,171,85,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverEmptyTitle: {
    fontFamily: vitrineFonts.serif,
    fontSize: 22,
    lineHeight: 26,
    color: VITRINE.text,
    textAlign: 'center',
  },
  coverEmptyHelp: {
    fontFamily: vitrineFonts.ui,
    fontSize: 12,
    lineHeight: 17,
    color: VITRINE.muted,
    textAlign: 'center',
  },
  breathRing: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: 'rgba(227,171,85,0.35)',
  },

  identityBlock: {
    gap: 12,
    paddingHorizontal: 0,
  },
  identityOverCover: {
    marginTop: -56,
    paddingHorizontal: 4,
    zIndex: 2,
    gap: 10,
  },
  identityMedallion: {
    alignSelf: 'flex-start',
  },
  nameText: {
    fontFamily: vitrineFonts.serif,
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: -0.3,
    color: VITRINE.text,
  },
  nameGhost: {
    color: VITRINE.muted2,
  },
  nameInput: {
    fontFamily: vitrineFonts.serif,
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: -0.3,
    color: VITRINE.text,
    padding: 0,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: VITRINE.accent,
  },
  nameUnderline: {
    marginTop: 8,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(227,171,85,0.45)',
  },
  typePill: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  typePillEmpty: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(227,171,85,0.45)',
    borderStyle: 'dashed',
    backgroundColor: 'rgba(227,171,85,0.04)',
  },
  typeFilled: {
    fontFamily: vitrineFonts.uiSemiBold,
    fontSize: 9.5,
    letterSpacing: 1.2,
  },
  typeAccent: { color: VITRINE.accent },
  typeSep: { color: VITRINE.muted2 },
  typeCity: {
    color: VITRINE.muted,
    fontFamily: vitrineFonts.uiMedium,
  },
  typeEmpty: {
    fontFamily: vitrineFonts.uiSemiBold,
    fontSize: 9.5,
    letterSpacing: 1.2,
    color: VITRINE.accent,
  },

  sectionGap: {
    marginTop: 14,
  },
  gallerySectionBody: {
    paddingTop: 12,
    paddingBottom: 14,
    paddingHorizontal: 12,
    gap: 0,
  },
  practicalSectionBody: {
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: 4,
    gap: 0,
  },
  locationSectionBody: {
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: 0,
    gap: 0,
  },

  galleryRow: { gap: 10, paddingVertical: 2 },
  gallerySlot: {
    width: 104,
    height: 138,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: VITRINE.surface,
  },
  galleryImg: { width: '100%', height: '100%' },
  galleryRemove: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(15,13,12,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  galleryEmpty: {
    width: 104,
    height: 138,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(227,171,85,0.40)',
    borderStyle: 'dashed',
    backgroundColor: 'rgba(227,171,85,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  galleryEmptyTxt: {
    fontFamily: vitrineFonts.uiBold,
    fontSize: 9,
    letterSpacing: 1.3,
    color: VITRINE.accent,
  },

  lieuZone: { paddingVertical: 4, minHeight: 64 },
  lieuZoneEmpty: {
    minHeight: 100,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(227,171,85,0.35)',
    borderStyle: 'dashed',
    backgroundColor: 'rgba(227,171,85,0.03)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
  },
  lieuText: {
    fontFamily: vitrineFonts.ui,
    fontSize: 14.5,
    lineHeight: 24,
    color: VITRINE.text2,
  },
  emptyStack: {
    alignItems: 'center',
    gap: 8,
  },
  emptyAction: {
    fontFamily: vitrineFonts.serif,
    fontSize: 18,
    lineHeight: 22,
    color: VITRINE.text,
    textAlign: 'center',
  },

  practicalList: { gap: 0 },
  practicalRow: {
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: VITRINE.line,
    gap: 6,
    backgroundColor: 'rgba(15,13,12,0.18)',
  },
  practicalRowLast: { borderBottomWidth: 0 },
  flagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: VITRINE.line,
    backgroundColor: 'rgba(15,13,12,0.18)',
  },
  practicalLabel: {
    fontFamily: vitrineFonts.uiBold,
    fontSize: 11,
    lineHeight: 15,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: VITRINE.accentText,
  },
  practicalValue: {
    fontFamily: vitrineFonts.ui,
    fontSize: 14,
    lineHeight: 20,
    color: VITRINE.text,
  },
  practicalEmpty: {
    color: VITRINE.accent,
  },
  practicalSub: {
    fontFamily: vitrineFonts.ui,
    fontSize: 12,
    color: VITRINE.muted,
  },

  offersZone: { paddingVertical: 6, gap: 4 },
  offersZoneEmpty: {
    minHeight: 120,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(227,171,85,0.35)',
    borderStyle: 'dashed',
    backgroundColor: 'rgba(227,171,85,0.03)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  locationZone: {
    gap: 12,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: VITRINE.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: VITRINE.line,
    paddingBottom: 14,
  },
  locationZoneEmpty: {
    minHeight: 120,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: 'rgba(227,171,85,0.35)',
    backgroundColor: 'rgba(227,171,85,0.03)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    paddingBottom: 20,
  },
  locationMap: {
    width: '100%',
    height: 140,
    backgroundColor: VITRINE.surface2,
  },
  locationCopy: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingHorizontal: 14,
    paddingTop: 4,
  },
  locationTextCol: { flex: 1, gap: 4 },
  locationTitle: {
    fontFamily: vitrineFonts.serif,
    fontSize: 18,
    lineHeight: 22,
    color: VITRINE.text,
  },
  locationAddr: {
    fontFamily: vitrineFonts.ui,
    fontSize: 13,
    lineHeight: 18,
    color: VITRINE.text2,
  },
  locationGps: {
    fontFamily: vitrineFonts.uiMedium,
    fontSize: 11,
    color: VITRINE.accent,
    marginTop: 2,
  },
  locationGpsWarn: {
    fontFamily: vitrineFonts.uiMedium,
    fontSize: 11,
    color: VITRINE.warning,
    marginTop: 2,
  },
  offersFilled: {
    fontFamily: vitrineFonts.serif,
    fontSize: 19,
    color: VITRINE.text,
  },
  offersHint: {
    fontFamily: vitrineFonts.ui,
    fontSize: 13,
    color: VITRINE.muted,
  },
  createOfferLink: {
    marginTop: 4,
    fontFamily: vitrineFonts.uiSemiBold,
    fontSize: 13,
    color: VITRINE.accent,
  },
  footerMark: {
    textAlign: 'center',
    fontFamily: vitrineFonts.ui,
    fontSize: 10,
    letterSpacing: 1.4,
    color: VITRINE.muted2,
    marginTop: 4,
    marginBottom: 8,
  },

  /* Barre basse — jetons du thème actif */
  sticky: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 10,
    paddingHorizontal: 14,
    borderTopWidth: 1,
    borderTopColor: VITRINE.line,
    backgroundColor: VITRINE.bg,
  },
  gaugeCol: { flex: 1, gap: 6, minWidth: 0 },
  gaugeLabel: {
    fontFamily: vitrineFonts.uiSemiBold,
    fontSize: 10,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.accentText,
  },
  gaugeTrack: {
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.accentSubtle,
    overflow: 'hidden',
  },
  gaugeFill: {
    height: '100%',
    backgroundColor: colors.accentText,
    borderRadius: 2,
  },
  btnSave: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: VITRINE.lineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSaveTxt: {
    fontFamily: vitrineFonts.uiBold,
    fontSize: 13,
    color: VITRINE.text,
  },
  btnPublish: {
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.button,
  },
  btnPublishTxt: {
    fontFamily: vitrineFonts.uiBold,
    fontSize: 13,
    color: colors.buttonText,
  },
  btnUnpublish: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.error },
  btnUnpublishTxt: { color: colors.error },

  sheetRoot: { flex: 1, justifyContent: 'flex-end' },
  sheetVeil: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(8,7,6,0.62)',
  },
  sheetCard: {
    backgroundColor: VITRINE.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 8,
    maxHeight: '88%',
  },
  sheetGrabber: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(244,239,230,0.16)',
    marginBottom: 6,
  },
  sheetTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetEyebrow: {
    fontFamily: vitrineFonts.uiBold,
    fontSize: 9,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: VITRINE.muted2,
  },
  sheetCancelLink: {
    fontFamily: vitrineFonts.uiMedium,
    fontSize: 14,
    color: VITRINE.accent,
  },
  sheetTitle: {
    fontFamily: vitrineFonts.serif,
    fontSize: 26,
    lineHeight: 30,
    color: VITRINE.text,
  },
  sheetHelp: {
    fontFamily: vitrineFonts.ui,
    fontSize: 13,
    lineHeight: 19,
    color: VITRINE.muted,
    marginBottom: 4,
  },
  sheetBody: { marginTop: 4 },
  sheetScroll: { maxHeight: 420 },
  sheetScrollContent: { paddingBottom: 12 },
  fieldCaption: {
    fontFamily: vitrineFonts.uiSemiBold,
    fontSize: 12,
    color: VITRINE.text,
    marginBottom: 6,
    marginTop: 8,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  quickChip: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(227,171,85,0.28)',
    backgroundColor: VITRINE.bgDeep,
  },
  quickChipOn: { borderColor: VITRINE.accent },
  quickChipTxt: {
    fontFamily: vitrineFonts.uiMedium,
    fontSize: 12,
    color: VITRINE.text,
  },
  sheetInput: {
    fontFamily: vitrineFonts.ui,
    fontSize: 16,
    lineHeight: 22,
    color: VITRINE.text,
    backgroundColor: VITRINE.bgDeep,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    minHeight: 56,
    borderWidth: 1.5,
    borderColor: 'rgba(227,171,85,0.35)',
  },
  sheetInputTall: { minHeight: 110, textAlignVertical: 'top' },
  sheetMultiline: { minHeight: 150, textAlignVertical: 'top' },
  contactSheet: { gap: 12 },
  contactFields: { gap: 10 },
  gpsBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
  },
  gpsBtnTxt: {
    fontFamily: vitrineFonts.uiSemiBold,
    fontSize: 13,
    color: VITRINE.accent,
  },
  sheetSave: {
    marginTop: 14,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: VITRINE.accent,
    backgroundColor: 'transparent',
  },
  sheetSaveTxt: {
    fontFamily: vitrineFonts.uiBold,
    fontSize: 14,
    color: VITRINE.accentText,
  },
  sheetFoot: {
    fontFamily: vitrineFonts.ui,
    fontSize: 11,
    lineHeight: 16,
    color: VITRINE.muted,
    textAlign: 'center',
    marginTop: 6,
  },
  zoneError: {
    fontFamily: vitrineFonts.uiMedium,
    fontSize: 13,
    color: VITRINE.warning,
    marginTop: 6,
  },
  typeSheetBody: { gap: 12, paddingVertical: 8 },
  typeSheetValue: {
    fontFamily: vitrineFonts.serif,
    fontSize: 20,
    color: VITRINE.text,
  },
  typeSheetNote: {
    fontFamily: vitrineFonts.ui,
    fontSize: 13,
    lineHeight: 20,
    color: VITRINE.muted,
  },
  checkList: { gap: 12, paddingVertical: 4 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  checkDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: VITRINE.muted2,
  },
  checkDotOn: {
    backgroundColor: VITRINE.accent,
    borderColor: VITRINE.accent,
  },
  checkLabel: {
    fontFamily: vitrineFonts.ui,
    fontSize: 14,
    color: VITRINE.muted,
  },
  checkLabelOn: { color: VITRINE.text },
}));
