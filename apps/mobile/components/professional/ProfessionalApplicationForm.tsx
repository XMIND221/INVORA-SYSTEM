/**
 * Demande d'inscription établissement — parcours en 4 étapes compactes avec
 * aperçu en direct de la fiche visiteur, progression fixe en haut et
 * navigation fixe en bas. Les informations facultatives sont repliées.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  Keyboard,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon, type InvoraIonName } from '@/components/invora/IconSymbol';
import {
  Block,
  Chip,
  Disclosure,
  GuideCard,
  LUX,
  LuxField,
  SmartAction,
} from '@/components/professional/onboarding/OnboardingKit';
import { VenueLivePreview } from '@/components/professional/onboarding/VenueLivePreview';
import {
  accrocheSuggestions,
  FIELD_HELP,
  guideNextAction,
  guideWarnings,
  NAME_PLACEHOLDER,
} from '@/components/professional/onboarding/venueGuide';
import { useAuth } from '@/contexts/AuthContext';
import { feedback } from '@/lib/feedback';
import {
  fillIfEmpty,
  normalizeSocialHandle,
  normalizeWebsite,
  profileContactFill,
  SENEGAL_CITIES,
  syncPublicName,
} from '@/lib/profile-smart-fill';
import { detectCurrentRegion } from '@/services/location.service';
import { professionalApplicationService } from '@/services/professional-application.service';
import { uploadEstablishmentLogo } from '@/services/cover-upload.service';
import {
  ESTABLISHMENT_TYPES,
  ESTABLISHMENT_TYPE_LABEL,
  type EstablishmentType,
  type PayoutMethod,
  type ProfessionalApplicationInput,
  type VenueMode,
} from '@/types/professional-application';
import {
  suggestedVenueMode,
  VENUE_MODE_HINT,
  VENUE_MODE_LABEL,
} from '@/lib/venue-mode';
import { colors, fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const STEPS = [
  {
    short: 'Identité',
    title: 'Présentez votre lieu',
    sub: 'Le type, le nom et le logo que vos visiteurs reconnaîtront.',
  },
  {
    short: 'Coordonnées',
    title: 'Où vous trouver',
    sub: 'Ville, adresse et contact professionnel.',
  },
  {
    short: 'Vérification',
    title: 'Qui représente le lieu',
    sub: 'Pour la validation par l’équipe INVORA — jamais affiché publiquement.',
  },
  {
    short: 'Envoi',
    title: 'Tout est prêt',
    sub: 'Relisez votre fiche puis envoyez votre demande.',
  },
] as const;

const TYPE_ICON: Record<EstablishmentType, InvoraIonName> = {
  musee: 'business-outline',
  institution_culturelle: 'library-outline',
  galerie: 'images-outline',
  parc: 'leaf-outline',
  parc_animalier: 'paw-outline',
  parc_attractions: 'sparkles-outline',
  exposition: 'easel-outline',
  site_touristique: 'compass-outline',
  centre_culturel: 'color-palette-outline',
  salle_espace_loisirs: 'wine-outline',
  salle_theatre: 'musical-notes-outline',
  complexe_sportif: 'fitness-outline',
  hotel: 'bed-outline',
  conference: 'mic-outline',
  foire: 'storefront-outline',
  autre: 'apps-outline',
};

/** Types affichés d'emblée ; les autres sont derrière « Plus de types ». */
const FEATURED_TYPES: EstablishmentType[] = [
  'musee',
  'galerie',
  'hotel',
  'salle_espace_loisirs',
  'centre_culturel',
  'site_touristique',
];

const RESP_FUNCTIONS = ['Directeur·rice', 'Gérant·e', 'Propriétaire', 'Responsable communication'];

const PAYOUT_OPTIONS: { key: PayoutMethod; label: string; icon: InvoraIonName }[] = [
  { key: 'mobile_money', label: 'Mobile Money', icon: 'phone-portrait-outline' },
  { key: 'bank_transfer', label: 'Virement', icon: 'card-outline' },
  { key: 'other', label: 'Autre', icon: 'ellipsis-horizontal-circle-outline' },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const emailOk = (v: string) => EMAIL_RE.test(v.trim());
const phoneOk = (v: string) => v.replace(/\D/g, '').length >= 7;

async function pickPhoto(source: 'camera' | 'library') {
  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Caméra', 'Autorisez la caméra pour prendre la photo.');
      return null;
    }
    return ImagePicker.launchCameraAsync({ quality: 0.85 });
  }
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    Alert.alert('Galerie', "Autorisez l'accès à vos photos pour continuer.");
    return null;
  }
  return ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 });
}

export function ProfessionalApplicationForm() {
  useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, profile } = useAuth();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const fade = useRef(new Animated.Value(1)).current;

  const [step, setStep] = useState(0);
  const [showErrors, setShowErrors] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [applicationId, setApplicationId] = useState<string | null>(null);

  const [establishmentType, setEstablishmentType] = useState<EstablishmentType>('musee');
  const [establishmentTypeOther, setEstablishmentTypeOther] = useState('');
  const [showAllTypes, setShowAllTypes] = useState(false);
  const [venueMode, setVenueMode] = useState<VenueMode | ''>('');
  const [establishmentName, setEstablishmentName] = useState('');
  const [establishmentPublicName, setEstablishmentPublicName] = useState('');
  const [showPublicName, setShowPublicName] = useState(false);
  const [description, setDescription] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [otherCity, setOtherCity] = useState(false);
  const [country, setCountry] = useState('Sénégal');
  const [website, setWebsite] = useState('');
  const [instagram, setInstagram] = useState('');
  const [facebook, setFacebook] = useState('');

  const [respFirstName, setRespFirstName] = useState('');
  const [respLastName, setRespLastName] = useState('');
  const [respFunction, setRespFunction] = useState('');
  const [respPhone, setRespPhone] = useState('');
  const [respEmail, setRespEmail] = useState('');
  const [respEditing, setRespEditing] = useState(false);

  const [payoutMethod, setPayoutMethod] = useState<PayoutMethod | ''>('');
  const [payoutContact, setPayoutContact] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [documents, setDocuments] = useState<{ uri: string; label: string }[]>([]);
  const [logoUri, setLogoUri] = useState('');

  const descRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const emailRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const lastNameRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const respPhoneRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const respEmailRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  function applyAccountFill(force = false) {
    const fill = profileContactFill(profile, user?.email);
    const pick = (cur: string, next: string) => (force ? next || cur : fillIfEmpty(cur, next));
    setPhone((cur) => pick(cur, fill.phone));
    setEmail((cur) => pick(cur, fill.email));
    setRespFirstName((cur) => pick(cur, fill.firstName));
    setRespLastName((cur) => pick(cur, fill.lastName));
    setRespPhone((cur) => pick(cur, fill.phone));
    setRespEmail((cur) => pick(cur, fill.email));
  }

  useEffect(() => {
    let cancelled = false;
    void professionalApplicationService.myApplication().then((app) => {
      if (cancelled) return;
      if (app) {
        setApplicationId(app.id);
        setEstablishmentType(app.establishmentType);
        setEstablishmentTypeOther(app.establishmentTypeOther ?? '');
        setShowAllTypes(!FEATURED_TYPES.includes(app.establishmentType));
        setVenueMode(app.venueMode ?? '');
        setEstablishmentName(app.establishmentName);
        setEstablishmentPublicName(app.establishmentPublicName ?? '');
        setShowPublicName(
          !!app.establishmentPublicName &&
            app.establishmentPublicName.trim() !== app.establishmentName.trim(),
        );
        setDescription(app.description ?? '');
        setPhone(app.phone);
        setEmail(app.email);
        setAddress(app.address);
        setCity(app.city);
        setOtherCity(!!app.city && !(SENEGAL_CITIES as readonly string[]).includes(app.city));
        setCountry(app.country);
        setWebsite(app.website ?? '');
        setInstagram(app.socialLinks.instagram ?? '');
        setFacebook(app.socialLinks.facebook ?? '');
        setRespFirstName(app.respFirstName);
        setRespLastName(app.respLastName);
        setRespFunction(app.respFunction ?? '');
        setRespPhone(app.respPhone);
        setRespEmail(app.respEmail);
        setPayoutMethod(app.payoutMethod ?? '');
        setPayoutContact(app.payoutContact ?? '');
        setLogoUri(app.logoUrl?.trim() ?? '');
        return;
      }
      applyAccountFill(false);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une fois profil/user connus
  }, [profile?.id, user?.email]);

  async function fillFromGps() {
    setLocating(true);
    try {
      const region = await detectCurrentRegion();
      setAddress((cur) => fillIfEmpty(cur, region.address));
      if (region.city) {
        setCity((cur) => fillIfEmpty(cur, region.city));
        setOtherCity(!(SENEGAL_CITIES as readonly string[]).includes(region.city));
      }
      setCountry((cur) => fillIfEmpty(cur, region.country || 'Sénégal'));
      feedback.success('Adresse proposée depuis votre position.');
    } catch {
      feedback.error('Autorisez la localisation pour remplir l’adresse.');
    } finally {
      setLocating(false);
    }
  }

  async function addDocument(source: 'camera' | 'library') {
    const result = await pickPhoto(source);
    if (!result || result.canceled || !result.assets?.[0]) return;
    const uri = result.assets[0].uri;
    setDocuments((docs) => [...docs, { uri, label: `Justificatif ${docs.length + 1}` }]);
  }

  async function pickLogo(source: 'camera' | 'library') {
    const result = await pickPhoto(source);
    if (!result || result.canceled || !result.assets?.[0]) return;
    setLogoUri(result.assets[0].uri);
  }

  /* ── Validation ─────────────────────────────────────────────── */
  const checks = {
    type: establishmentType !== 'autre' || establishmentTypeOther.trim().length > 1,
    mode: !!venueMode,
    name: establishmentName.trim().length > 1,
    logo: !!logoUri.trim(),
    city: city.trim().length > 1,
    address: address.trim().length > 2,
    phone: phoneOk(phone),
    email: emailOk(email),
    respFirst: !!respFirstName.trim(),
    respLast: !!respLastName.trim(),
    respPhone: phoneOk(respPhone),
    respEmail: emailOk(respEmail),
  };

  const STEP_CHECKS: { key: keyof typeof checks; label: string }[][] = [
    [
      { key: 'type', label: 'type d’établissement' },
      { key: 'mode', label: 'activité' },
      { key: 'name', label: 'nom' },
      { key: 'logo', label: 'logo' },
    ],
    [
      { key: 'city', label: 'ville' },
      { key: 'address', label: 'adresse' },
      { key: 'phone', label: 'téléphone' },
      { key: 'email', label: 'e-mail' },
    ],
    [
      { key: 'respFirst', label: 'prénom' },
      { key: 'respLast', label: 'nom' },
      { key: 'respPhone', label: 'téléphone' },
      { key: 'respEmail', label: 'e-mail' },
    ],
    [],
  ];

  const requiredAll = STEP_CHECKS.flat();
  const doneCount = requiredAll.filter((c) => checks[c.key]).length + (acceptedTerms ? 1 : 0);
  const completion = Math.round((doneCount / (requiredAll.length + 1)) * 100);
  const stepComplete = (i: number) => STEP_CHECKS[i].every((c) => checks[c.key]);
  const err = (key: keyof typeof checks) => showErrors && !checks[key];

  const respMissing = !checks.respFirst || !checks.respLast || !checks.respPhone || !checks.respEmail;
  const showRespFields = respEditing || respMissing;

  function animateTo(next: number) {
    Keyboard.dismiss();
    Animated.timing(fade, { toValue: 0, duration: 110, useNativeDriver: true }).start(() => {
      setStep(next);
      setShowErrors(false);
      setError(null);
      scrollRef.current?.scrollTo({ y: 0, animated: false });
      Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true }).start();
    });
  }

  function goNext() {
    const missing = STEP_CHECKS[step].filter((c) => !checks[c.key]);
    if (missing.length > 0) {
      setShowErrors(true);
      const msg = `Il reste à compléter : ${missing.map((m) => m.label).join(', ')}.`;
      setError(msg);
      feedback.error(msg);
      return;
    }
    if (step === 1) {
      setRespPhone((cur) => fillIfEmpty(cur, phone));
      setRespEmail((cur) => fillIfEmpty(cur, email));
    }
    animateTo(step + 1);
  }

  function goTo(target: number) {
    if (target === step) return;
    // On peut revenir librement ; avancer seulement si les étapes précédentes sont complètes.
    if (target > step) {
      const blocking = [...Array(target).keys()].find((i) => !stepComplete(i));
      if (blocking !== undefined && blocking < target) {
        if (blocking === step) {
          goNext();
          return;
        }
        animateTo(blocking);
        return;
      }
    }
    animateTo(target);
  }

  async function handleSubmit() {
    if (!user) return;
    const firstIncomplete = [0, 1, 2].find((i) => !stepComplete(i));
    if (firstIncomplete !== undefined) {
      animateTo(firstIncomplete);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      let logoUrl = logoUri.trim();
      if (!/^https?:\/\//i.test(logoUrl)) {
        logoUrl = await uploadEstablishmentLogo(user.id, logoUrl);
      }
      const input: ProfessionalApplicationInput = {
        establishmentType,
        establishmentTypeOther: establishmentType === 'autre' ? establishmentTypeOther : undefined,
        establishmentName,
        establishmentPublicName: (showPublicName && establishmentPublicName.trim()) || undefined,
        description: description || undefined,
        phone,
        email,
        address,
        city,
        country,
        website: website || undefined,
        socialLinks: {
          ...(instagram ? { instagram } : {}),
          ...(facebook ? { facebook } : {}),
        },
        logoUrl,
        respFirstName,
        respLastName,
        respFunction: respFunction || undefined,
        respPhone,
        respEmail,
        payoutMethod: payoutMethod || undefined,
        payoutContact: payoutContact || undefined,
      };

      const application = await professionalApplicationService.submit(input);

      if (venueMode) {
        try {
          await professionalApplicationService.setVenueMode(venueMode);
        } catch {
          feedback.warning(
            'Votre activité n’a pas pu être enregistrée. Vous pourrez la préciser depuis votre espace.',
          );
        }
      }

      for (const doc of documents) {
        try {
          await professionalApplicationService.uploadDocument(
            application.id,
            application.organizerId,
            doc.uri,
            doc.label,
          );
        } catch (e) {
          feedback.error(
            `"${doc.label}" n'a pas pu être envoyé (${e instanceof Error ? e.message : 'erreur réseau'}). Votre demande reste enregistrée.`,
          );
        }
      }

      feedback.success('Demande envoyée — en cours de vérification par INVORA.');
      router.replace('/(tabs)/compte/professionnel' as never);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur inconnue — la demande n'a pas été envoyée.");
    } finally {
      setSubmitting(false);
    }
  }

  const visibleTypes = useMemo(() => {
    if (showAllTypes) return [...ESTABLISHMENT_TYPES];
    return FEATURED_TYPES.includes(establishmentType)
      ? FEATURED_TYPES
      : [...FEATURED_TYPES, establishmentType];
  }, [showAllTypes, establishmentType]);

  const typeLabel =
    establishmentType === 'autre' && establishmentTypeOther.trim()
      ? establishmentTypeOther.trim()
      : ESTABLISHMENT_TYPE_LABEL[establishmentType];
  const shownName = (showPublicName && establishmentPublicName.trim()) || establishmentName;
  const accountHint = profileContactFill(profile, user?.email);
  const meta = STEPS[step];
  const isLast = step === STEPS.length - 1;

  /* ── Guide intelligent ──────────────────────────────────────── */
  const guideState = {
    step,
    establishmentType,
    establishmentTypeOther,
    venueMode,
    name: establishmentName,
    publicName: establishmentPublicName,
    showPublicName,
    description,
    logo: !!logoUri.trim(),
    city,
    address,
    phone,
    email,
    website,
    instagram,
    facebook,
    respFirst: respFirstName,
    respLast: respLastName,
    respPhone,
    respEmail,
    respFunction,
    documents: documents.length,
    payoutMethod,
    payoutContact,
    acceptedTerms,
  };
  const guideNext = guideNextAction(guideState);
  const warnings = guideWarnings(guideState);
  const suggestions = accrocheSuggestions(establishmentType, city);
  const showSuggestions = !description.trim() || suggestions.includes(description.trim());

  function onGuideAction(id: string) {
    switch (id) {
      case 'mode':
        setVenueMode(suggestedVenueMode(establishmentType));
        break;
      case 'logo':
        void pickLogo('library');
        break;
      case 'address':
        void fillFromGps();
        break;
      case 'contact':
        applyAccountFill(true);
        break;
      case 'resp':
        applyAccountFill(true);
        setRespPhone((cur) => fillIfEmpty(cur, phone));
        setRespEmail((cur) => fillIfEmpty(cur, email));
        break;
      case 'name-caps':
        setEstablishmentName((v) =>
          v
            .toLowerCase()
            .split(' ')
            .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
            .join(' '),
        );
        break;
      case 'public-same':
        setShowPublicName(false);
        break;
    }
  }

  const preview = (compact?: boolean) => (
    <VenueLivePreview
      compact={compact}
      name={shownName}
      typeLabel={typeLabel}
      typeIcon={TYPE_ICON[establishmentType]}
      city={city}
      country={country}
      description={description}
      logoUri={logoUri}
      hasWebsite={!!website.trim()}
      hasInstagram={!!instagram.trim()}
      hasFacebook={!!facebook.trim()}
    />
  );

  return (
    <View style={styles.root}>
      {/* ── Progression fixe ─────────────────────────────────── */}
      <View style={styles.progress}>
        <View style={styles.progressHead}>
          <Text style={styles.progressKicker}>
            DEMANDE ÉTABLISSEMENT · {step + 1}/{STEPS.length}
          </Text>
          <Text style={styles.progressPct}>{completion} %</Text>
        </View>
        <View style={styles.segments}>
          {STEPS.map((s, i) => {
            const active = i === step;
            const done = i < step;
            return (
              <PressableClean
                key={s.short}
                style={styles.segment}
                onPress={() => goTo(i)}
                pressedOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={`Étape ${i + 1} : ${s.short}`}
                accessibilityState={{ selected: active }}
              >
                <View style={[styles.segBar, (active || done) && styles.segBarOn]}>
                  {active ? (
                    <LinearGradient
                      colors={[LUX.goldBright, LUX.goldBright]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.segFill}
                    />
                  ) : null}
                </View>
                <View style={styles.segLabelRow}>
                  {done ? <InvoraIon name="checkmark" size={10} color={LUX.gold} /> : null}
                  <Text
                    style={[styles.segLabel, active && styles.segLabelActive, done && styles.segLabelDone]}
                    numberOfLines={1}
                  >
                    {s.short}
                  </Text>
                </View>
              </PressableClean>
            );
          })}
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.flex}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        automaticallyAdjustKeyboardInsets
      >
        <Animated.View
          style={[
            styles.stepWrap,
            {
              opacity: fade,
              transform: [
                { translateY: fade.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) },
              ],
            },
          ]}
        >
          <View style={styles.stepHead}>
            <Text style={styles.stepTitle}>{meta.title}</Text>
            <Text style={styles.stepSub}>{meta.sub}</Text>
          </View>

          {step <= 1 ? preview() : null}

          <GuideCard next={guideNext} warnings={warnings} onAction={onGuideAction} />

          {/* ── Étape 1 : identité ─────────────────────────── */}
          {step === 0 ? (
            <>
              <Block kicker="CATÉGORIE" help={FIELD_HELP.type}>
                <View style={styles.chipWrap}>
                  {visibleTypes.map((t) => (
                    <Chip
                      key={t}
                      label={ESTABLISHMENT_TYPE_LABEL[t]}
                      icon={TYPE_ICON[t]}
                      active={establishmentType === t}
                      onPress={() => setEstablishmentType(t)}
                    />
                  ))}
                  <PressableClean
                    onPress={() => setShowAllTypes((v) => !v)}
                    style={styles.moreChip}
                    pressedOpacity={0.8}
                    accessibilityRole="button"
                  >
                    <Text style={styles.moreChipTxt}>
                      {showAllTypes ? 'Moins' : `+ ${ESTABLISHMENT_TYPES.length - FEATURED_TYPES.length} types`}
                    </Text>
                  </PressableClean>
                </View>
                {establishmentType === 'autre' ? (
                  <LuxField
                    label="Précisez le type"
                    icon="create-outline"
                    value={establishmentTypeOther}
                    onChangeText={setEstablishmentTypeOther}
                    placeholder="Ex. Village artisanal"
                    invalid={err('type')}
                    valid={checks.type}
                    returnKeyType="done"
                  />
                ) : null}
              </Block>

              <Block kicker="ACTIVITÉ" help={FIELD_HELP.mode}>
                <View style={styles.modeList}>
                  {(['visitors', 'events', 'both'] as const).map((m) => {
                    const active = venueMode === m;
                    const suggested = !venueMode && suggestedVenueMode(establishmentType) === m;
                    return (
                      <PressableClean
                        key={m}
                        onPress={() => setVenueMode(m)}
                        style={[
                          styles.modeRow,
                          active && styles.modeRowOn,
                          err('mode') && styles.modeRowErr,
                        ]}
                        pressedOpacity={0.88}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: active }}
                      >
                        <View style={[styles.radio, active && styles.radioOn]}>
                          {active ? <View style={styles.radioDot} /> : null}
                        </View>
                        <View style={styles.flex}>
                          <Text style={[styles.modeTitle, active && styles.modeTitleOn]}>
                            {VENUE_MODE_LABEL[m]}
                          </Text>
                          <Text style={styles.modeHint}>{VENUE_MODE_HINT[m]}</Text>
                        </View>
                        {suggested ? <Text style={styles.modeSuggested}>Suggéré</Text> : null}
                      </PressableClean>
                    );
                  })}
                </View>
              </Block>

              <Block kicker="IDENTITÉ" help={FIELD_HELP.logo}>
                <View style={styles.identityRow}>
                  <PressableClean
                    onPress={() => void pickLogo('library')}
                    style={[styles.logoTile, err('logo') && styles.logoTileError]}
                    pressedOpacity={0.85}
                    accessibilityRole="button"
                    accessibilityLabel={`Logo de l’établissement : ${logoUri ? 'changer' : 'ajouter'}`}
                  >
                    {logoUri ? (
                      <Image source={{ uri: logoUri }} style={styles.logoImg} resizeMode="cover" />
                    ) : (
                      <>
                        <InvoraIon name="add" size={20} color={LUX.gold} />
                        <Text style={styles.logoTileTxt}>Logo</Text>
                      </>
                    )}
                    {logoUri ? (
                      <View style={styles.logoEdit}>
                        <InvoraIon name="pencil" size={10} color={LUX.onGold} />
                      </View>
                    ) : null}
                  </PressableClean>
                  <View style={styles.flex}>
                    <LuxField
                      label="Nom de l’établissement"
                      help={FIELD_HELP.name}
                      value={establishmentName}
                      onChangeText={(v) => {
                        setEstablishmentPublicName((pub) =>
                          syncPublicName(v, pub, establishmentName),
                        );
                        setEstablishmentName(v);
                      }}
                      placeholder={NAME_PLACEHOLDER[establishmentType] ?? 'Nom officiel du lieu'}
                      autoCapitalize="words"
                      textContentType="organizationName"
                      returnKeyType="next"
                      onSubmitEditing={() => descRef.current?.focus()}
                      invalid={err('name')}
                      valid={checks.name}
                    />
                  </View>
                </View>
                <View style={styles.inlineActions}>
                  <SmartAction
                    icon="camera-outline"
                    label="Photographier le logo"
                    onPress={() => void pickLogo('camera')}
                  />
                  <SmartAction
                    icon={showPublicName ? 'remove-outline' : 'text-outline'}
                    label={showPublicName ? 'Même nom pour le public' : 'Nom public différent ?'}
                    onPress={() => setShowPublicName((v) => !v)}
                  />
                </View>
                {err('logo') ? (
                  <Text style={styles.inlineErr}>Le logo est obligatoire : il s’affiche sur votre fiche.</Text>
                ) : null}
                {showPublicName ? (
                  <LuxField
                    label="Nom affiché aux visiteurs"
                    help={FIELD_HELP.publicName}
                    icon="eye-outline"
                    value={establishmentPublicName}
                    onChangeText={setEstablishmentPublicName}
                    placeholder={establishmentName || 'Nom public'}
                  />
                ) : null}
                <LuxField
                  inputRef={descRef}
                  label="Phrase d’accroche"
                  help={FIELD_HELP.description}
                  optional
                  icon="chatbubble-ellipses-outline"
                  value={description}
                  onChangeText={(v) => setDescription(v.slice(0, 160))}
                  multiline
                  blurOnSubmit
                  placeholder="Ce que le visiteur va découvrir chez vous."
                  hint={`${description.length}/160`}
                />
                {showSuggestions ? (
                  <View style={styles.suggestBox}>
                    <Text style={styles.suggestLabel}>
                      Propositions pour un lieu de type « {typeLabel} » — touchez pour l’utiliser, puis ajustez :
                    </Text>
                    {suggestions.map((sug) => (
                      <PressableClean
                        key={sug}
                        onPress={() => setDescription(sug)}
                        style={[styles.suggest, description.trim() === sug && styles.suggestOn]}
                        pressedOpacity={0.85}
                        accessibilityRole="button"
                      >
                        <InvoraIon name="sparkles-outline" size={13} color={LUX.gold} />
                        <Text style={styles.suggestTxt}>{sug}</Text>
                      </PressableClean>
                    ))}
                  </View>
                ) : null}
              </Block>
            </>
          ) : null}

          {/* ── Étape 2 : coordonnées ──────────────────────── */}
          {step === 1 ? (
            <>
              <Block
                kicker="ADRESSE"
                help={FIELD_HELP.city}
                aside={
                  <SmartAction
                    icon={locating ? 'hourglass-outline' : 'navigate-outline'}
                    label={locating ? 'Localisation…' : 'Ma position'}
                    onPress={() => void fillFromGps()}
                    disabled={locating}
                  />
                }
              >
                <View style={styles.chipWrap}>
                  {SENEGAL_CITIES.map((c) => (
                    <Chip
                      key={c}
                      compact
                      label={c}
                      active={!otherCity && city === c}
                      onPress={() => {
                        setOtherCity(false);
                        setCity(c);
                      }}
                    />
                  ))}
                  <Chip
                    compact
                    label="Autre ville"
                    icon="add"
                    active={otherCity}
                    onPress={() => {
                      setOtherCity(true);
                      setCity((cur) => ((SENEGAL_CITIES as readonly string[]).includes(cur) ? '' : cur));
                    }}
                  />
                </View>
                {err('city') ? <Text style={styles.inlineErr}>Choisissez votre ville.</Text> : null}
                {otherCity ? (
                  <View style={styles.row}>
                    <View style={styles.flex}>
                      <LuxField
                        label="Ville"
                        value={city}
                        onChangeText={setCity}
                        placeholder="Votre ville"
                        textContentType="addressCity"
                        invalid={err('city')}
                        valid={checks.city}
                      />
                    </View>
                    <View style={styles.flex}>
                      <LuxField label="Pays" value={country} onChangeText={setCountry} placeholder="Sénégal" />
                    </View>
                  </View>
                ) : null}
                <LuxField
                  label="Adresse"
                  help={FIELD_HELP.address}
                  icon="location-outline"
                  value={address}
                  onChangeText={setAddress}
                  textContentType="fullStreetAddress"
                  autoComplete="street-address"
                  placeholder="Rue, quartier, repère…"
                  invalid={err('address')}
                  valid={checks.address}
                />
              </Block>

              <Block
                kicker="CONTACT PROFESSIONNEL"
                aside={
                  accountHint.email || accountHint.phone ? (
                    <SmartAction
                      icon="person-circle-outline"
                      label="Mon compte"
                      onPress={() => applyAccountFill(true)}
                    />
                  ) : null
                }
              >
                <LuxField
                  label="Téléphone"
                  help={FIELD_HELP.phone}
                  icon="call-outline"
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  textContentType="telephoneNumber"
                  autoComplete="tel"
                  returnKeyType="next"
                  onSubmitEditing={() => emailRef.current?.focus()}
                  placeholder="77 000 00 00"
                  invalid={err('phone')}
                  valid={checks.phone}
                  hint={err('phone') ? 'Numéro incomplet.' : undefined}
                />
                <LuxField
                  inputRef={emailRef}
                  label="E-mail"
                  help={FIELD_HELP.email}
                  icon="mail-outline"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="emailAddress"
                  autoComplete="email"
                  placeholder="contact@votre-lieu.sn"
                  invalid={err('email')}
                  valid={checks.email}
                  hint={err('email') ? 'Adresse e-mail invalide.' : undefined}
                />
              </Block>

              <Disclosure
                label="Site web & réseaux"
                icon="globe-outline"
                summary={
                  [website && 'Site', instagram && 'Instagram', facebook && 'Facebook']
                    .filter(Boolean)
                    .join(' · ') || 'Facultatif — enrichit votre fiche'
                }
                initiallyOpen={!!(website || instagram || facebook)}
              >
                <LuxField
                  label="Site web"
                  icon="link-outline"
                  value={website}
                  onChangeText={setWebsite}
                  onBlur={() => setWebsite((v) => normalizeWebsite(v))}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                  placeholder="votre-lieu.sn"
                />
                <View style={styles.row}>
                  <View style={styles.flex}>
                    <LuxField
                      label="Instagram"
                      icon="logo-instagram"
                      value={instagram}
                      onChangeText={setInstagram}
                      onBlur={() => setInstagram((v) => normalizeSocialHandle(v))}
                      autoCapitalize="none"
                      autoCorrect={false}
                      placeholder="compte"
                    />
                  </View>
                  <View style={styles.flex}>
                    <LuxField
                      label="Facebook"
                      icon="logo-facebook"
                      value={facebook}
                      onChangeText={setFacebook}
                      onBlur={() => setFacebook((v) => normalizeSocialHandle(v))}
                      autoCapitalize="none"
                      autoCorrect={false}
                      placeholder="page"
                    />
                  </View>
                </View>
              </Disclosure>
            </>
          ) : null}

          {/* ── Étape 3 : vérification ─────────────────────── */}
          {step === 2 ? (
            <>
              <Block kicker="RESPONSABLE" help={FIELD_HELP.resp}>
                {!showRespFields ? (
                  <View style={styles.personCard}>
                    <View style={styles.personAvatar}>
                      <Text style={styles.personInitials}>
                        {(respFirstName[0] ?? '') + (respLastName[0] ?? '')}
                      </Text>
                    </View>
                    <View style={styles.flex}>
                      <Text style={styles.personName} numberOfLines={1}>
                        {respFirstName} {respLastName}
                      </Text>
                      <Text style={styles.personLine} numberOfLines={1}>
                        {respPhone} · {respEmail}
                      </Text>
                    </View>
                    <PressableClean
                      onPress={() => setRespEditing(true)}
                      style={styles.personEdit}
                      pressedOpacity={0.8}
                      accessibilityRole="button"
                    >
                      <Text style={styles.personEditTxt}>Modifier</Text>
                    </PressableClean>
                  </View>
                ) : (
                  <>
                    <SmartAction
                      icon="person-circle-outline"
                      label="C’est moi — reprendre mon compte"
                      onPress={() => {
                        applyAccountFill(true);
                        setRespPhone((cur) => fillIfEmpty(cur, phone));
                        setRespEmail((cur) => fillIfEmpty(cur, email));
                      }}
                    />
                    <View style={styles.row}>
                      <View style={styles.flex}>
                        <LuxField
                          label="Prénom"
                          value={respFirstName}
                          onChangeText={setRespFirstName}
                          autoCapitalize="words"
                          textContentType="givenName"
                          autoComplete="given-name"
                          returnKeyType="next"
                          onSubmitEditing={() => lastNameRef.current?.focus()}
                          invalid={err('respFirst')}
                          valid={checks.respFirst}
                        />
                      </View>
                      <View style={styles.flex}>
                        <LuxField
                          inputRef={lastNameRef}
                          label="Nom"
                          value={respLastName}
                          onChangeText={setRespLastName}
                          autoCapitalize="words"
                          textContentType="familyName"
                          autoComplete="family-name"
                          returnKeyType="next"
                          onSubmitEditing={() => respPhoneRef.current?.focus()}
                          invalid={err('respLast')}
                          valid={checks.respLast}
                        />
                      </View>
                    </View>
                    <LuxField
                      inputRef={respPhoneRef}
                      label="Téléphone"
                      icon="call-outline"
                      value={respPhone}
                      onChangeText={setRespPhone}
                      keyboardType="phone-pad"
                      textContentType="telephoneNumber"
                      autoComplete="tel"
                      returnKeyType="next"
                      onSubmitEditing={() => respEmailRef.current?.focus()}
                      placeholder="77 000 00 00"
                      invalid={err('respPhone')}
                      valid={checks.respPhone}
                    />
                    <LuxField
                      inputRef={respEmailRef}
                      label="E-mail"
                      icon="mail-outline"
                      value={respEmail}
                      onChangeText={setRespEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      textContentType="emailAddress"
                      autoComplete="email"
                      placeholder="prenom@votre-lieu.sn"
                      invalid={err('respEmail')}
                      valid={checks.respEmail}
                    />
                  </>
                )}
                <Text style={styles.subLabel}>Fonction</Text>
                <View style={styles.chipWrap}>
                  {RESP_FUNCTIONS.map((f) => (
                    <Chip
                      key={f}
                      compact
                      label={f}
                      active={respFunction === f}
                      onPress={() => setRespFunction((cur) => (cur === f ? '' : f))}
                    />
                  ))}
                </View>
              </Block>

              <Disclosure
                label="Justificatifs"
                help={FIELD_HELP.documents}
                icon="document-lock-outline"
                summary={
                  documents.length > 0
                    ? `${documents.length} document(s) joint(s)`
                    : 'Facultatif — accélère la validation'
                }
                initiallyOpen={documents.length > 0}
              >
                <Text style={styles.help}>
                  Pièce d’identité, justificatif d’existence ou tout document prouvant que vous
                  représentez le lieu. Strictement privé.
                </Text>
                <View style={styles.row}>
                  <PressableClean
                    style={styles.mediaBtn}
                    onPress={() => void addDocument('camera')}
                    pressedOpacity={0.85}
                    accessibilityRole="button"
                  >
                    <InvoraIon name="camera-outline" size={16} color={LUX.gold} />
                    <Text style={styles.mediaBtnTxt}>Photographier</Text>
                  </PressableClean>
                  <PressableClean
                    style={styles.mediaBtn}
                    onPress={() => void addDocument('library')}
                    pressedOpacity={0.85}
                    accessibilityRole="button"
                  >
                    <InvoraIon name="images-outline" size={16} color={LUX.gold} />
                    <Text style={styles.mediaBtnTxt}>Galerie</Text>
                  </PressableClean>
                </View>
                {documents.map((doc) => (
                  <View key={doc.uri} style={styles.docRow}>
                    <InvoraIon name="document-text-outline" size={17} color={LUX.gold} />
                    <TextInput
                      value={doc.label}
                      onChangeText={(v) =>
                        setDocuments((docs) =>
                          docs.map((d) => (d.uri === doc.uri ? { ...d, label: v } : d)),
                        )
                      }
                      style={styles.docInput}
                      placeholderTextColor={LUX.muted}
                    />
                    <PressableClean
                      onPress={() => setDocuments((docs) => docs.filter((d) => d.uri !== doc.uri))}
                      pressedOpacity={0.7}
                      accessibilityRole="button"
                      accessibilityLabel="Retirer le document"
                    >
                      <InvoraIon name="close-circle-outline" size={19} color={LUX.muted} />
                    </PressableClean>
                  </View>
                ))}
              </Disclosure>

              <Disclosure
                label="Reversement de vos ventes"
                help={FIELD_HELP.payout}
                icon="wallet-outline"
                summary={
                  payoutMethod
                    ? PAYOUT_OPTIONS.find((p) => p.key === payoutMethod)?.label
                    : 'Facultatif — à confirmer avant le premier retrait'
                }
                initiallyOpen={!!payoutMethod}
              >
                <View style={styles.chipWrap}>
                  {PAYOUT_OPTIONS.map((p) => (
                    <Chip
                      key={p.key}
                      label={p.label}
                      icon={p.icon}
                      active={payoutMethod === p.key}
                      onPress={() => {
                        setPayoutMethod(p.key);
                        if (p.key === 'mobile_money')
                          setPayoutContact((cur) => fillIfEmpty(cur, phone || respPhone));
                      }}
                    />
                  ))}
                </View>
                {payoutMethod ? (
                  <LuxField
                    label={payoutMethod === 'mobile_money' ? 'Numéro Mobile Money' : 'Référence'}
                    icon={payoutMethod === 'mobile_money' ? 'phone-portrait-outline' : 'card-outline'}
                    value={payoutContact}
                    onChangeText={setPayoutContact}
                    placeholder={payoutMethod === 'mobile_money' ? '77 000 00 00' : 'Banque, IBAN partiel…'}
                    keyboardType={payoutMethod === 'mobile_money' ? 'phone-pad' : 'default'}
                    hint="Aucune coordonnée bancaire complète n’est demandée ici."
                  />
                ) : null}
              </Disclosure>
            </>
          ) : null}

          {/* ── Étape 4 : récapitulatif ────────────────────── */}
          {step === 3 ? (
            <>
              {preview()}
              <View style={styles.summary}>
                {[
                  {
                    i: 0,
                    icon: TYPE_ICON[establishmentType],
                    title: 'Identité',
                    line: [typeLabel, shownName, venueMode ? VENUE_MODE_LABEL[venueMode] : '']
                      .filter(Boolean)
                      .join(' · '),
                  },
                  {
                    i: 1,
                    icon: 'location-outline' as InvoraIonName,
                    title: 'Coordonnées',
                    line: `${address}, ${city} · ${phone} · ${email}`,
                  },
                  {
                    i: 2,
                    icon: 'shield-checkmark-outline' as InvoraIonName,
                    title: 'Vérification',
                    line: [
                      `${respFirstName} ${respLastName}${respFunction ? ` (${respFunction})` : ''}`,
                      `${documents.length} justificatif(s)`,
                      payoutMethod
                        ? PAYOUT_OPTIONS.find((p) => p.key === payoutMethod)?.label
                        : 'Reversement à préciser',
                    ].join(' · '),
                  },
                ].map((row, idx) => (
                  <PressableClean
                    key={row.title}
                    onPress={() => animateTo(row.i)}
                    style={[styles.summaryRow, idx > 0 && styles.summaryRowBorder]}
                    pressedOpacity={0.85}
                    accessibilityRole="button"
                    accessibilityLabel={`Modifier : ${row.title}`}
                  >
                    <View style={styles.summaryIcon}>
                      <InvoraIon name={row.icon} size={15} color={LUX.gold} />
                    </View>
                    <View style={styles.flex}>
                      <Text style={styles.summaryTitle}>{row.title}</Text>
                      <Text style={styles.summaryLine} numberOfLines={2}>
                        {row.line}
                      </Text>
                    </View>
                    <Text style={styles.summaryEdit}>Modifier</Text>
                  </PressableClean>
                ))}
              </View>

              {applicationId ? (
                <View style={styles.updateNote}>
                  <InvoraIon name="refresh-outline" size={14} color={LUX.gold} />
                  <Text style={styles.updateNoteTxt}>Cet envoi met à jour votre dossier existant.</Text>
                </View>
              ) : null}

              <PressableClean
                style={[styles.terms, acceptedTerms && styles.termsOn]}
                onPress={() => setAcceptedTerms((v) => !v)}
                pressedOpacity={0.85}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: acceptedTerms }}
              >
                <View style={[styles.checkbox, acceptedTerms && styles.checkboxOn]}>
                  {acceptedTerms ? <InvoraIon name="checkmark" size={14} color={LUX.onGold} /> : null}
                </View>
                <Text style={styles.termsTxt}>
                  Je certifie représenter cet établissement et j’accepte les conditions
                  professionnelles INVORA (inscription gratuite, commission sur les transactions).
                </Text>
              </PressableClean>
            </>
          ) : null}

          {error ? (
            <View style={styles.errorBanner}>
              <InvoraIon name="alert-circle-outline" size={16} color={LUX.error} />
              <Text style={styles.errorTxt}>{error}</Text>
            </View>
          ) : null}
        </Animated.View>
      </ScrollView>

      {/* ── Navigation fixe ──────────────────────────────────── */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 6 }]}>
        {step > 0 ? (
          <PressableClean
            style={styles.backBtn}
            onPress={() => animateTo(step - 1)}
            pressedOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Étape précédente"
          >
            <InvoraIon name="arrow-back" size={18} color={LUX.ivory} />
          </PressableClean>
        ) : null}
        <PressableClean
          style={[styles.ctaWrap, isLast && (!acceptedTerms || submitting) && styles.ctaDisabled]}
          onPress={() => (isLast ? void handleSubmit() : goNext())}
          disabled={isLast && (!acceptedTerms || submitting)}
          pressedOpacity={0.9}
          accessibilityRole="button"
        >
          <LinearGradient
            colors={[LUX.goldBright, LUX.goldBright]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cta}
          >
            {submitting ? (
              <ActivityIndicator size="small" color={colors.buttonText} />
            ) : (
              <>
                <View style={styles.ctaCopy}>
                  <Text style={styles.ctaTxt}>{isLast ? 'Envoyer ma demande' : 'Continuer'}</Text>
                  {!isLast ? (
                    <Text style={styles.ctaNext}>Ensuite : {STEPS[step + 1].short}</Text>
                  ) : null}
                </View>
                <InvoraIon
                  name={isLast ? 'paper-plane-outline' : 'arrow-forward'}
                  size={18}
                  color={colors.buttonText}
                />
              </>
            )}
          </LinearGradient>
        </PressableClean>
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  root: { flex: 1 },
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: 10 },

  /* Progression */
  progress: { paddingHorizontal: 18, paddingTop: 2, paddingBottom: 12, gap: 9 },
  progressHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressKicker: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1.6, color: LUX.gold },
  progressPct: { fontFamily: fonts.monoSemiBold, fontSize: 11, color: LUX.gold },
  segments: { flexDirection: 'row', gap: 6 },
  segment: { flex: 1, gap: 6 },
  segBar: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    backgroundColor: colors.accentSubtle,
  },
  segBarOn: { backgroundColor: colors.accentSubtle },
  segFill: { flex: 1 },
  segLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  segLabel: { fontFamily: fonts.sans, fontSize: 10.5, color: LUX.muted },
  segLabelActive: { fontFamily: fonts.sansSemiBold, color: LUX.ivory },
  segLabelDone: { color: LUX.gold },

  /* Corps */
  scroll: { paddingHorizontal: 18, paddingBottom: 28 },
  stepWrap: { gap: 20 },
  stepHead: { gap: 4, paddingTop: 4 },
  stepTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 26,
    lineHeight: 31,
    letterSpacing: -0.4,
    color: LUX.ivory,
  },
  stepSub: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: LUX.muted },

  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  moreChip: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
  },
  modeList: { gap: 8 },
  modeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: LUX.inputBg,
    borderWidth: 1,
    borderColor: LUX.border,
  },
  modeRowOn: { borderColor: LUX.borderActive, backgroundColor: colors.accentSubtle },
  modeRowErr: { borderColor: colors.error },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: LUX.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: LUX.goldBright },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: LUX.goldBright },
  modeTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: LUX.ivory },
  modeTitleOn: { color: LUX.gold },
  modeHint: { fontFamily: fonts.sans, fontSize: 11.5, color: LUX.muted, marginTop: 1 },
  modeSuggested: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 9.5,
    letterSpacing: 1,
    color: LUX.gold,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: colors.accentSubtle,
  },
  suggestBox: { gap: 7, marginTop: -4 },
  suggestLabel: { fontFamily: fonts.sans, fontSize: 11.5, lineHeight: 16, color: LUX.muted },
  suggest: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    backgroundColor: colors.accentSubtle,
  },
  suggestOn: { borderStyle: 'solid', borderColor: LUX.borderActive },
  suggestTxt: { flex: 1, fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 17, color: colors.textSecondary },
  moreChipTxt: { fontFamily: fonts.sansSemiBold, fontSize: 12.5, color: LUX.gold },

  identityRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  logoTile: {
    width: 74,
    height: 74,
    borderRadius: 20,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    backgroundColor: LUX.inputBg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
  },
  logoTileError: { borderColor: colors.error },
  logoTileTxt: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: LUX.gold },
  logoImg: { width: '100%', height: '100%' },
  logoEdit: {
    position: 'absolute',
    right: 5,
    bottom: 5,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: LUX.goldBright,
  },
  inlineActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  inlineErr: { fontFamily: fonts.sans, fontSize: 11.5, color: colors.error },
  subLabel: { fontFamily: fonts.sansMedium, fontSize: 12.5, color: colors.textSecondary },
  help: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18, color: LUX.muted },

  personCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: 16,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  personAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSubtle,
  },
  personInitials: { fontFamily: fonts.displaySemiBold, fontSize: 15, color: LUX.gold },
  personName: { fontFamily: fonts.sansSemiBold, fontSize: 14.5, color: LUX.ivory },
  personLine: { fontFamily: fonts.sans, fontSize: 12, color: LUX.muted, marginTop: 2 },
  personEdit: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: LUX.border,
  },
  personEditTxt: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: LUX.gold },

  mediaBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: LUX.inputBg,
    borderWidth: 1,
    borderColor: LUX.border,
  },
  mediaBtnTxt: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: LUX.ivory },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: LUX.inputBg,
    borderWidth: 1,
    borderColor: LUX.border,
  },
  docInput: { flex: 1, fontFamily: fonts.sans, fontSize: 13.5, color: LUX.ivory, paddingVertical: 0 },

  summary: {
    borderRadius: 18,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
    overflow: 'hidden',
  },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  summaryRowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  summaryIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSubtle,
  },
  summaryTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: LUX.ivory },
  summaryLine: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: LUX.muted, marginTop: 2 },
  summaryEdit: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: LUX.gold },
  updateNote: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  updateNoteTxt: { fontFamily: fonts.sansMedium, fontSize: 12, color: LUX.gold },

  terms: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: LUX.border,
    backgroundColor: colors.scrim,
  },
  termsOn: { borderColor: colors.borderStrong },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: LUX.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxOn: { backgroundColor: LUX.goldBright, borderColor: LUX.goldBright },
  termsTxt: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.textSecondary,
  },

  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.error,
    borderWidth: 1,
    borderColor: colors.error,
  },
  errorTxt: { flex: 1, fontFamily: fonts.sansMedium, fontSize: 12.5, lineHeight: 18, color: colors.error },

  /* Pied fixe */
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  backBtn: {
    width: 54,
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
  },
  ctaWrap: { flex: 1, borderRadius: 16, overflow: 'hidden' },
  ctaDisabled: { opacity: 0.45 },
  cta: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 20,
  },
  ctaCopy: { gap: 1 },
  ctaTxt: { fontFamily: fonts.sansBold, fontSize: 15.5, color: colors.buttonText },
  ctaNext: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.buttonText, opacity: 0.7 },
}));
