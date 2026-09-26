import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Alert, Image, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { PressableClean } from '@/components/PressableClean';
import { Badge } from '@/components/ux/Badge';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { TextField } from '@/components/ux/TextField';
import { useAuth } from '@/contexts/AuthContext';
import { feedback } from '@/lib/feedback';
import { invalidateVisitorDiscovery } from '@/lib/visitor-discovery-cache';
import { uploadEventCover, uploadEventMedia, useCoverDisplayUri } from '@/services/cover-upload.service';
import { professionalApplicationService } from '@/services/professional-application.service';
import {
  getMyVenue,
  getVenueChecklist,
  publishProfessionalVenue,
  unpublishProfessionalVenue,
  updateVenueBasics,
  updateVenueProfile,
} from '@/services/professional-venue.service';
import type { OrganizerEventListItem } from '@/services/events.service';
import { MAX_VENUE_GALLERY, mergeVenueGalleryUrls } from '@/lib/organizer-dashboard';
import {
  pickGalleryImageFromCamera,
  pickGalleryImagesFromDevice,
} from '@/lib/pick-gallery-images';
import type { VenueChecklist, VenueProfile } from '@/types/professional-venue';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useQueryClient } from '@tanstack/react-query';

const CHECKLIST_ITEMS: { key: keyof VenueChecklist; label: string }[] = [
  { key: 'title', label: 'Nom de l’établissement' },
  { key: 'description', label: 'Description' },
  { key: 'address', label: 'Adresse' },
  { key: 'coverImage', label: 'Photo de couverture' },
  { key: 'logo', label: 'Logo établissement' },
  { key: 'contactPhone', label: 'Téléphone de contact' },
  { key: 'contactEmail', label: 'Email de contact' },
  { key: 'openingHours', label: 'Horaires' },
  { key: 'afterPurchaseInvora', label: 'Après achat INVORA' },
  { key: 'onSiteOnly', label: 'Sur place uniquement' },
  { key: 'hasActiveOffer', label: 'Au moins un accès' },
  { key: 'applicationApproved', label: 'Dossier professionnel approuvé' },
];

function confirmPublishWithoutGps(): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(
      'Position GPS manquante',
      'Sans GPS, votre établissement n’apparaîtra pas dans « Près de vous ». Publier quand même ?',
      [
        { text: 'Annuler', style: 'cancel', onPress: () => resolve(false) },
        { text: 'Publier', onPress: () => resolve(true) },
      ],
    );
  });
}

async function pickCoverPhoto(source: 'camera' | 'library') {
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
    Alert.alert('Galerie', "Autorisez l'accès à vos photos pour changer la couverture.");
    return null;
  }
  return ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 });
}

export function VenueWorkspace() {
  useTheme();
  const queryClient = useQueryClient();
  const router = useRouter();
  const { user } = useAuth();
  const [venue, setVenue] = useState<OrganizerEventListItem | null | undefined>(undefined);
  const [checklist, setChecklist] = useState<VenueChecklist | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [coverUri, setCoverUri] = useState<string | null>(null);
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [instagram, setInstagram] = useState('');
  const [facebook, setFacebook] = useState('');
  const [openingHours, setOpeningHours] = useState('');
  const [about, setAbout] = useState('');
  const [history, setHistory] = useState('');
  const [accessibility, setAccessibility] = useState('');
  const [parking, setParking] = useState('');
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [pendingGallery, setPendingGallery] = useState<string[]>([]);
  const [locationLat, setLocationLat] = useState<number | null>(null);
  const [locationLng, setLocationLng] = useState<number | null>(null);
  const [locating, setLocating] = useState(false);

  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const displayCover = useCoverDisplayUri(coverUri ?? venue?.coverUrl ?? null);

  const load = useCallback(async () => {
    if (!user?.id) return;
    try {
      setLoadError(null);
      const app = await professionalApplicationService.myApplication();
      if (!app?.venueEventId) {
        setVenue(null);
        return;
      }
      const [v, c] = await Promise.all([
        getMyVenue(user.id, app.venueEventId),
        getVenueChecklist(app.venueEventId),
      ]);
      setVenue(v);
      setChecklist(c);
      if (v) {
        setTitle(v.title ?? '');
        setDescription(v.description ?? '');
        setAddress(v.locationAddress ?? '');
        setLocationLat(v.locationLat ?? null);
        setLocationLng(v.locationLng ?? null);
        setCoverUri(null);
        const profile = (v.venueProfile ?? {}) as VenueProfile;
        setContactPhone(profile.contactPhone ?? '');
        setContactEmail(profile.contactEmail ?? '');
        setWebsite(profile.website ?? '');
        setOpeningHours(profile.openingHours ?? '');
        setAbout(profile.about ?? '');
        setHistory(profile.history ?? '');
        setAccessibility(profile.accessibility ?? '');
        setParking(profile.parking ?? '');
        setGalleryUrls(Array.isArray(profile.galleryUrls) ? profile.galleryUrls : []);
        setPendingGallery([]);
        const social = profile.socialLinks ?? {};
        setInstagram(social.instagram ?? '');
        setFacebook(social.facebook ?? '');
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

  async function captureGps() {
    setLocating(true);
    try {
      const Location = await import('expo-location');
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        feedback.error('Autorisez la localisation pour enregistrer la position de l’établissement.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocationLat(pos.coords.latitude);
      setLocationLng(pos.coords.longitude);
      feedback.success('Position GPS capturée — enregistrez pour la publier.');
    } catch (e) {
      feedback.error(e instanceof Error ? e.message : 'Impossible d’obtenir la position.');
    } finally {
      setLocating(false);
    }
  }

  async function addCover(source: 'camera' | 'library') {
    const result = await pickCoverPhoto(source);
    if (!result || result.canceled || !result.assets?.[0]) return;
    setCoverUri(result.assets[0].uri);
  }

  async function addGalleryPhoto(source: 'camera' | 'library') {
    const cap = MAX_VENUE_GALLERY - galleryUrls.length;
    const remaining = cap - pendingGallery.length;
    if (remaining <= 0) {
      feedback.error(`La galerie est limitée à ${MAX_VENUE_GALLERY} photos.`);
      return;
    }
    if (source === 'camera') {
      const uri = await pickGalleryImageFromCamera();
      if (!uri) return;
      setPendingGallery((prev) => [...prev, uri].slice(0, cap));
      return;
    }
    const uris = await pickGalleryImagesFromDevice(remaining);
    if (uris.length === 0) return;
    setPendingGallery((prev) => [...prev, ...uris].slice(0, cap));
  }

  async function handleSave() {
    if (!venue || !user?.id) return;
    setSaveError(null);
    setSaving(true);
    try {
      let coverUrl: string | undefined;
      if (coverUri) {
        coverUrl = await uploadEventCover(user.id, coverUri);
      }

      await updateVenueBasics(venue.id, {
        title: title.trim() || undefined,
        description: description.trim() || undefined,
        locationAddress: address.trim() || undefined,
        coverUrl,
        locationLat,
        locationLng,
      });

      const uploadedGallery: string[] = [];
      for (const local of pendingGallery) {
        uploadedGallery.push(await uploadEventMedia(user.id, local, 'gallery'));
      }

      await updateVenueProfile(venue.id, {
        contactPhone: contactPhone.trim() || undefined,
        contactEmail: contactEmail.trim() || undefined,
        website: website.trim() || undefined,
        socialLinks:
          instagram.trim() || facebook.trim()
            ? {
                ...(instagram.trim() ? { instagram: instagram.trim() } : {}),
                ...(facebook.trim() ? { facebook: facebook.trim() } : {}),
              }
            : undefined,
        openingHours: openingHours.trim() || undefined,
        about: about.trim() || undefined,
        history: history.trim() || undefined,
        accessibility: accessibility.trim() || undefined,
        parking: parking.trim() || undefined,
        galleryUrls: mergeVenueGalleryUrls(galleryUrls, uploadedGallery),
      });

      feedback.success('Profil établissement enregistré.');
      await load();
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "L'enregistrement a échoué.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePublishToggle() {
    if (!venue) return;
    const publishingNow = venue.status !== 'published';
    if (publishingNow && (locationLat == null || locationLng == null)) {
      const ok = await confirmPublishWithoutGps();
      if (!ok) return;
    }
    setPublishing(true);
    try {
      if (venue.status === 'published') {
        await unpublishProfessionalVenue(venue.id);
        await invalidateVisitorDiscovery(queryClient);
        feedback.success('Établissement dépublié — il n’est plus visible des visiteurs.');
      } else {
        await publishProfessionalVenue(venue.id);
        await invalidateVisitorDiscovery(queryClient);
        feedback.success('Établissement publié — il est désormais visible des visiteurs.');
      }
      await load();
    } catch (e) {
      feedback.error(e instanceof Error ? e.message : 'La publication a échoué.');
    } finally {
      setPublishing(false);
    }
  }

  if (venue === undefined && !loadError) {
    return <LoadingState message="Chargement de votre établissement…" />;
  }

  if (loadError) {
    return (
      <EmptyState
        icon="alert-circle"
        title="Impossible de charger l'établissement"
        description={loadError}
        actionLabel="Réessayer"
        onAction={() => void load()}
      />
    );
  }

  if (venue === null || venue === undefined) {
    return (
      <EmptyState
        icon="alert-circle"
        title="Aucun établissement"
        description="Créez d'abord votre établissement pour accéder à cette page."
        actionLabel="Créer mon établissement"
        onAction={() => router.replace('/(tabs)/compte/professionnel/etablissement/creer' as never)}
      />
    );
  }

  const isPublishable = checklist?.isPublishable ?? false;
  const isPublished = venue.status === 'published';

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} />}
    >
      <Badge
        label={isPublished ? 'Publié — visible des visiteurs' : 'Brouillon — non visible des visiteurs'}
        tone={isPublished ? 'success' : 'warning'}
      />

      <SurfaceCard
        elevated
        onPress={() => router.push('/(tabs)/compte/professionnel/etablissement/offres' as never)}
        style={styles.offersEntry}
      >
        <View style={styles.offersEntryIcon}>
          <InvoraIcon name="ticket" size={20} color={colors.textPrimary} />
        </View>
        <View style={styles.offersEntryText}>
          <Text style={styles.offersEntryTitle}>Publications</Text>
          <Text style={styles.offersEntrySubtitle}>Billets & pass visibles sur votre profil public</Text>
        </View>
        <InvoraIcon name="chevron-forward" size={18} color={colors.textSecondary} />
      </SurfaceCard>

      <SectionHeader
        eyebrow="Médias"
        title="Couverture"
        titleVariant="braise"
        monoEyebrow
        style={styles.sectionHead}
      />
      <SurfaceCard elevated style={styles.section}>
        <View style={styles.rowInputs}>
          <PressableClean style={styles.coverBtn} onPress={() => void addCover('camera')} pressedOpacity={0.85}>
            <InvoraIcon name="scan" size={16} color={colors.textPrimary} />
            <Text style={styles.coverBtnTxt}>Photographier</Text>
          </PressableClean>
          <PressableClean style={styles.coverBtn} onPress={() => void addCover('library')} pressedOpacity={0.85}>
            <InvoraIcon name="download" size={16} color={colors.textPrimary} />
            <Text style={styles.coverBtnTxt}>Depuis la galerie</Text>
          </PressableClean>
        </View>
        {displayCover ? <Image source={{ uri: displayCover }} style={styles.coverPreview} /> : null}
      </SurfaceCard>

      <SectionHeader
        eyebrow="Identité"
        title="Informations générales"
        titleVariant="braise"
        monoEyebrow
        style={styles.sectionHead}
      />
      <SurfaceCard elevated style={styles.section}>
        <TextField label="Nom de l'établissement" value={title} onChangeText={setTitle} />
        <TextField
          label="Description"
          value={description}
          onChangeText={setDescription}
          multiline
          style={styles.multiline}
        />
        <TextField label="Adresse" value={address} onChangeText={setAddress} />
        <View style={styles.geoBlock}>
          <Text style={styles.geoLabel}>
            {locationLat != null && locationLng != null
              ? `Position : ${locationLat.toFixed(5)}, ${locationLng.toFixed(5)}`
              : 'Position GPS non définie — requise pour « Près de vous » et la carte.'}
          </Text>
          <CtaButton
            label={locating ? 'Localisation…' : 'Utiliser ma position GPS'}
            variant="pro"
            loading={locating}
            onPress={() => void captureGps()}
          />
        </View>
      </SurfaceCard>

      <SectionHeader
        eyebrow="Profil"
        title="Contact & réseaux"
        titleVariant="braise"
        monoEyebrow
        style={styles.sectionHead}
      />
      <SurfaceCard elevated style={styles.section}>
        <TextField
          label="Téléphone de contact"
          value={contactPhone}
          onChangeText={setContactPhone}
          keyboardType="phone-pad"
        />
        <TextField
          label="Email de contact"
          value={contactEmail}
          onChangeText={setContactEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextField
          label="Site web (optionnel)"
          value={website}
          onChangeText={setWebsite}
          autoCapitalize="none"
        />
        <View style={styles.rowInputs}>
          <View style={styles.half}>
            <TextField
              label="Instagram (optionnel)"
              value={instagram}
              onChangeText={setInstagram}
              autoCapitalize="none"
            />
          </View>
          <View style={styles.half}>
            <TextField
              label="Facebook (optionnel)"
              value={facebook}
              onChangeText={setFacebook}
              autoCapitalize="none"
            />
          </View>
        </View>
        <TextField
          label="Horaires d'ouverture (optionnel)"
          value={openingHours}
          onChangeText={setOpeningHours}
          multiline
          style={styles.multiline}
        />
      </SurfaceCard>

      <SectionHeader
        eyebrow="Vitrine"
        title="Profil public"
        titleVariant="braise"
        monoEyebrow
        style={styles.sectionHead}
      />
      <SurfaceCard elevated style={styles.section}>
        <TextField
          label="À propos (optionnel)"
          value={about}
          onChangeText={setAbout}
          multiline
          style={styles.multiline}
        />
        <TextField
          label="Histoire du lieu (optionnel)"
          value={history}
          onChangeText={setHistory}
          multiline
          style={styles.multiline}
        />
        <TextField
          label="Accessibilité (optionnel)"
          value={accessibility}
          onChangeText={setAccessibility}
          multiline
          style={styles.multiline}
        />
        <TextField
          label="Parking (optionnel)"
          value={parking}
          onChangeText={setParking}
        />
        <Text style={styles.geoLabel}>
          Galerie publique — photos réelles uniquement ({galleryUrls.length + pendingGallery.length}/{MAX_VENUE_GALLERY}).
        </Text>
        <View style={styles.rowInputs}>
          <PressableClean
            style={styles.coverBtn}
            onPress={() => void addGalleryPhoto('camera')}
            pressedOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Photographier pour la galerie"
          >
            <InvoraIcon name="camera" size={16} color={colors.textPrimary} />
            <Text style={styles.coverBtnTxt}>Photographier</Text>
          </PressableClean>
          <PressableClean
            style={styles.coverBtn}
            onPress={() => void addGalleryPhoto('library')}
            pressedOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Choisir plusieurs photos pour la galerie"
          >
            <InvoraIcon name="images" size={16} color={colors.textPrimary} />
            <Text style={styles.coverBtnTxt}>Choisir plusieurs</Text>
          </PressableClean>
        </View>
        {galleryUrls.length + pendingGallery.length > 0 ? (
          <View style={styles.galleryRow}>
            {galleryUrls.map((uri) => (
              <View key={uri} style={styles.galleryItem}>
                <Image source={{ uri }} style={styles.galleryThumb} />
                <PressableClean
                  style={styles.galleryRemove}
                  onPress={() => setGalleryUrls((prev) => prev.filter((u) => u !== uri))}
                  accessibilityRole="button"
                  accessibilityLabel="Retirer cette photo"
                >
                  <InvoraIcon name="close" size={14} color={colors.textPrimary} />
                </PressableClean>
              </View>
            ))}
            {pendingGallery.map((uri) => (
              <View key={uri} style={styles.galleryItem}>
                <Image source={{ uri }} style={styles.galleryThumb} />
                <PressableClean
                  style={styles.galleryRemove}
                  onPress={() => setPendingGallery((prev) => prev.filter((u) => u !== uri))}
                  accessibilityRole="button"
                  accessibilityLabel="Retirer cette photo"
                >
                  <InvoraIcon name="close" size={14} color={colors.textPrimary} />
                </PressableClean>
              </View>
            ))}
          </View>
        ) : null}
      </SurfaceCard>

      {saveError ? <Text style={styles.error}>{saveError}</Text> : null}
      <CtaButton
        label={saving ? 'Enregistrement…' : 'Enregistrer les modifications'}
        onPress={() => void handleSave()}
        disabled={saving}
        loading={saving}
        variant="secondary"
      />

      <SectionHeader
        eyebrow="Publication"
        title="Checklist"
        titleVariant="braise"
        monoEyebrow
        style={styles.sectionHead}
      />
      <SurfaceCard elevated style={styles.checklistCard}>
        {CHECKLIST_ITEMS.map((item) => {
          const ok = checklist?.[item.key] ?? false;
          return (
            <View key={item.key} style={styles.checklistRow}>
              <InvoraIcon
                name={ok ? 'checkmark-circle' : 'close-circle'}
                size={18}
                color={ok ? colors.success : colors.textMuted}
              />
              <Text style={styles.checklistLabel}>{item.label}</Text>
            </View>
          );
        })}
        <View style={styles.checklistRow}>
          <InvoraIcon
            name={locationLat != null && locationLng != null ? 'checkmark-circle' : 'close-circle'}
            size={18}
            color={
              locationLat != null && locationLng != null ? colors.success : colors.warning
            }
          />
          <Text style={styles.checklistLabel}>
            Position GPS (recommandée — « Près de vous »)
          </Text>
        </View>
      </SurfaceCard>

      <CtaButton
        label={
          publishing
            ? isPublished
              ? 'Dépublication…'
              : 'Publication…'
            : isPublished
              ? 'Dépublier mon établissement'
              : isPublishable
                ? 'Publier mon établissement'
                : 'Compléter les champs requis'
        }
        onPress={() => void handlePublishToggle()}
        disabled={publishing || (!isPublished && !isPublishable)}
        loading={publishing}
        variant={isPublished ? 'secondary' : 'primary'}
      />

      {isPublished ? (
        <PressableClean
          style={styles.previewLink}
          onPress={() =>
            router.push({
              pathname: '/(tabs)/explorer/etablissement/[eventId]' as never,
              params: { eventId: venue.id, title: venue.title },
            } as never)
          }
          pressedOpacity={0.85}
        >
          <Text style={styles.previewLinkText}>Voir comme un visiteur</Text>
        </PressableClean>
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
  previewLink: { alignItems: 'center', paddingVertical: spacing.sm },
  previewLinkText: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textSecondary },
  rowInputs: { flexDirection: 'row', gap: spacing.sm },
  half: { flex: 1 },
  coverBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: radius.packageMd,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: spacing.sm,
  },
  coverBtnTxt: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textPrimary },
  coverPreview: {
    width: '100%',
    height: 160,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceElevated,
  },
  galleryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  galleryItem: { width: 88, height: 72 },
  galleryThumb: {
    width: 88,
    height: 72,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceElevated,
  },
  galleryRemove: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 28,
    minHeight: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionHead: { marginTop: spacing.sm },
  section: { gap: spacing.md },
  multiline: { minHeight: 88, textAlignVertical: 'top' },
  geoBlock: { gap: spacing.sm },
  geoLabel: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textSecondary,
  },
  offersEntry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  offersEntryIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceInteractive,
    alignItems: 'center',
    justifyContent: 'center',
  },
  offersEntryText: { flex: 1 },
  offersEntryTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  offersEntrySubtitle: { fontFamily: fonts.sans, fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  error: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.error,
  },
  checklistCard: {
    gap: spacing.sm,
  },
  checklistRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  checklistLabel: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textPrimary,
  },
}));
