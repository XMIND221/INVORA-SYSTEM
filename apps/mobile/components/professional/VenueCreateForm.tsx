/**
 * Création du lieu (après validation du dossier pro) — un seul écran :
 * couverture immersive en aperçu direct, champs pré-remplis depuis le dossier
 * validé, navigation fixe en bas.
 */
import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon } from '@/components/invora/IconSymbol';
import {
  Block,
  GuideCard,
  LUX,
  LuxField,
  SmartAction,
} from '@/components/professional/onboarding/OnboardingKit';
import type { GuideTip } from '@/components/professional/onboarding/venueGuide';
import { useAuth } from '@/contexts/AuthContext';
import { feedback } from '@/lib/feedback';
import { uploadEventCover } from '@/services/cover-upload.service';
import { professionalApplicationService } from '@/services/professional-application.service';
import { createProfessionalVenue } from '@/services/professional-venue.service';
import { colors, fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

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
    Alert.alert('Galerie', "Autorisez l'accès à vos photos pour ajouter une couverture.");
    return null;
  }
  return ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 });
}

type Dossier = { name: string; description: string; address: string; logoUrl: string };

export function VenueCreateForm() {
  useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [coverUri, setCoverUri] = useState<string | null>(null);
  const [dossier, setDossier] = useState<Dossier | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Reprend les informations du dossier validé (jamais inventées). */
  useEffect(() => {
    let cancelled = false;
    void professionalApplicationService
      .myApplication()
      .then((app) => {
        if (cancelled || !app) return;
        const d: Dossier = {
          name: (app.establishmentPublicName || app.establishmentName || '').trim(),
          description: (app.description ?? '').trim(),
          address: [app.address, app.city].map((v) => v?.trim()).filter(Boolean).join(', '),
          logoUrl: app.logoUrl?.trim() ?? '',
        };
        setDossier(d);
        setTitle((cur) => cur || d.name);
        setDescription((cur) => cur || d.description);
        setAddress((cur) => cur || d.address);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  async function addCover(source: 'camera' | 'library') {
    const result = await pickCoverPhoto(source);
    if (!result || result.canceled || !result.assets?.[0]) return;
    setCoverUri(result.assets[0].uri);
  }

  const canSubmit = title.trim().length > 1;

  async function handleSubmit() {
    if (!user || !canSubmit) return;
    setError(null);
    setSubmitting(true);
    try {
      let coverUrl: string | undefined;
      if (coverUri) {
        coverUrl = await uploadEventCover(user.id, coverUri);
      }

      await createProfessionalVenue({
        title: title.trim(),
        description: description.trim() || undefined,
        locationAddress: address.trim() || undefined,
        coverUrl,
      });

      feedback.success('Établissement créé — complétez votre profil pour le publier.');
      router.replace('/(tabs)/compte/professionnel/etablissement' as never);
    } catch (e) {
      setError(e instanceof Error ? e.message : "L'établissement n'a pas pu être créé.");
    } finally {
      setSubmitting(false);
    }
  }

  const place = address.trim();
  const fromDossier = (v: string, d?: string) => !!d && v.trim() === d;
  /* ── Guide intelligent ── */
  let guideNext: GuideTip;
  if (title.trim().length <= 1) {
    guideNext = { id: 'title', text: 'Indiquez le nom du lieu tel que les visiteurs le connaissent.' };
  } else if (!coverUri) {
    guideNext = {
      id: 'cover',
      text: 'Ajoutez une photo de couverture : c’est l’image qui donne envie de venir.',
      action: 'Ajouter',
    };
  } else if (!description.trim() && dossier?.description) {
    guideNext = { id: 'dossier', text: 'Votre dossier contient une description : reprenez-la.', action: 'Reprendre' };
  } else if (!description.trim()) {
    guideNext = { id: 'desc', text: 'Ajoutez quelques mots de présentation pour vos visiteurs.' };
  } else {
    guideNext = { id: 'ready', text: 'Tout est prêt. Créez le lieu, puis ajoutez vos offres (billet ou pass).' };
  }
  const guideWarns: GuideTip[] = [];
  const t = title.trim();
  if (t.length > 3 && t === t.toUpperCase() && /[A-Z]/.test(t)) {
    guideWarns.push({ id: 'caps', text: 'Le nom est tout en majuscules : il sera plus lisible en minuscules.' });
  }
  if (description.trim() && description.trim().length < 25) {
    guideWarns.push({ id: 'short', text: 'La description est très courte : précisez ce que le visiteur va vivre.' });
  }
  if (!address.trim()) {
    guideWarns.push({ id: 'noaddr', text: 'Sans adresse, les visiteurs ne sauront pas où vous trouver.' });
  }
  function onGuideAction(id: string) {
    if (id === 'cover') void addCover('library');
    if (id === 'dossier' && dossier) setDescription(dossier.description);
  }

  const steps = [
    { n: '1', title: 'Créer le lieu', now: true },
    { n: '2', title: 'Ajouter vos offres', now: false },
    { n: '3', title: 'Publier', now: false },
  ];

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        automaticallyAdjustKeyboardInsets
      >
        {/* ── Parcours compact ─────────────────────────────── */}
        <View style={styles.journey}>
          {steps.map((st, i) => (
            <View key={st.n} style={styles.jItem}>
              <View style={[styles.jDot, st.now && styles.jDotNow]}>
                <Text style={[styles.jNum, st.now && styles.jNumNow]}>{st.n}</Text>
              </View>
              <Text style={[styles.jTitle, st.now && styles.jTitleNow]} numberOfLines={1}>
                {st.title}
              </Text>
              {i < steps.length - 1 ? <View style={styles.jLine} /> : null}
            </View>
          ))}
        </View>

        <View style={styles.head}>
          <Text style={styles.title}>Votre vitrine</Text>
          <Text style={styles.sub}>
            Ce que les visiteurs verront dans Explorer. Rien n’est public avant publication.
          </Text>
        </View>

        {/* ── Aperçu vitrine : couverture immersive ─────────── */}
        <View style={styles.cover}>
          {coverUri ? (
            <Image source={{ uri: coverUri }} style={StyleSheet.absoluteFill} />
          ) : (
            <LinearGradient
              colors={[colors.surfaceElevated, colors.surface, colors.bgBase]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          )}
          <LinearGradient
            colors={[colors.scrim, colors.scrim, colors.surface]}
            locations={[0, 0.4, 1]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          <View style={styles.coverTop}>
            <View style={styles.pill}>
              <View style={styles.pillDot} />
              <Text style={styles.pillTxt}>BROUILLON · INVISIBLE</Text>
            </View>
          </View>
          {!coverUri ? (
            <PressableClean
              style={styles.coverEmpty}
              onPress={() => void addCover('library')}
              pressedOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Ajouter une photo de couverture"
            >
              <View style={styles.coverEmptyIcon}>
                <InvoraIon name="image-outline" size={22} color={LUX.gold} />
              </View>
              <Text style={styles.coverEmptyTxt}>Touchez pour ajouter une photo du lieu</Text>
            </PressableClean>
          ) : null}
          <View style={styles.coverBottom}>
            <View style={styles.coverIdentity}>
              {dossier?.logoUrl ? (
                <Image source={{ uri: dossier.logoUrl }} style={styles.coverLogo} />
              ) : null}
              <View style={styles.flex}>
                <Text
                  style={[styles.coverTitle, !title.trim() && styles.coverTitleGhost]}
                  numberOfLines={2}
                >
                  {title.trim() || 'Nom de votre établissement'}
                </Text>
                {place ? (
                  <View style={styles.coverPlaceRow}>
                    <InvoraIon name="location-outline" size={12} color={LUX.gold} />
                    <Text style={styles.coverPlace} numberOfLines={1}>
                      {place}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
            <View style={styles.coverActions}>
              <PressableClean
                style={styles.coverBtn}
                onPress={() => void addCover('camera')}
                pressedOpacity={0.85}
                accessibilityRole="button"
              >
                <InvoraIon name="camera-outline" size={15} color={LUX.ivory} />
                <Text style={styles.coverBtnTxt}>Photographier</Text>
              </PressableClean>
              <PressableClean
                style={styles.coverBtn}
                onPress={() => void addCover('library')}
                pressedOpacity={0.85}
                accessibilityRole="button"
              >
                <InvoraIon name="images-outline" size={15} color={LUX.ivory} />
                <Text style={styles.coverBtnTxt}>{coverUri ? 'Changer' : 'Galerie'}</Text>
              </PressableClean>
            </View>
          </View>
        </View>

        <GuideCard next={guideNext} warnings={guideWarns} onAction={onGuideAction} />

        {/* ── Informations ─────────────────────────────────── */}
        <Block
          kicker="INFORMATIONS DU LIEU"
          aside={
            dossier ? (
              <SmartAction
                icon="document-text-outline"
                label="Reprendre mon dossier"
                onPress={() => {
                  if (dossier.name) setTitle(dossier.name);
                  if (dossier.description) setDescription(dossier.description);
                  if (dossier.address) setAddress(dossier.address);
                }}
              />
            ) : null
          }
        >
          <LuxField
            label="Nom de l’établissement"
            help={{
              why: 'Le nom affiché sur votre vitrine dans Explorer et sur les billets.',
              example: 'Musée des Civilisations noires',
            }}
            icon="business-outline"
            value={title}
            onChangeText={setTitle}
            placeholder="Ex. Musée des Civilisations noires"
            autoCapitalize="words"
            valid={canSubmit}
            hint={fromDossier(title, dossier?.name) ? 'Repris de votre dossier validé.' : undefined}
          />
          <LuxField
            label="Adresse"
            help={{
              why: 'Les visiteurs l’utilisent pour venir jusqu’à vous. Ajoutez un repère connu.',
              example: 'Corniche Ouest, en face de la plage de Soumbédioune, Dakar',
            }}
            icon="location-outline"
            optional
            value={address}
            onChangeText={setAddress}
            placeholder="Rue, quartier, ville"
            hint={fromDossier(address, dossier?.address) ? 'Repris de votre dossier validé.' : undefined}
          />
          <LuxField
            label="Description"
            help={{
              why: 'Deux ou trois phrases : ce que l’on vient voir ou vivre chez vous, pour qui, et ce qui vous distingue.',
              example: 'Art contemporain africain, expositions renouvelées chaque saison et ateliers pour enfants le samedi.',
            }}
            icon="chatbubble-ellipses-outline"
            optional
            value={description}
            onChangeText={setDescription}
            multiline
            placeholder="Présentez votre établissement aux visiteurs"
          />
        </Block>

        <View style={styles.note}>
          <InvoraIon name="lock-closed-outline" size={13} color={LUX.muted} />
          <Text style={styles.noteTxt}>
            Rien n’est visible des visiteurs tant que vous n’avez pas publié votre établissement.
          </Text>
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <InvoraIon name="alert-circle-outline" size={16} color={LUX.error} />
            <Text style={styles.errorTxt}>{error}</Text>
          </View>
        ) : null}
      </ScrollView>

      {/* ── Action fixe ─────────────────────────────────────── */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 6 }]}>
        <PressableClean
          style={[styles.ctaWrap, (!canSubmit || submitting) && styles.ctaDisabled]}
          onPress={() => void handleSubmit()}
          disabled={!canSubmit || submitting}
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
                  <Text style={styles.ctaTxt}>Créer mon établissement</Text>
                  <Text style={styles.ctaNext}>
                    {canSubmit ? 'Ensuite : vos offres' : 'Indiquez au moins le nom du lieu'}
                  </Text>
                </View>
                <InvoraIon name="arrow-forward" size={18} color={colors.buttonText} />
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
  body: { paddingHorizontal: 18, paddingTop: 4, paddingBottom: 28, gap: 20 },

  journey: { flexDirection: 'row', alignItems: 'center' },
  jItem: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  jDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: LUX.border,
    backgroundColor: LUX.surface,
  },
  jDotNow: { backgroundColor: LUX.goldBright, borderColor: LUX.goldBright },
  jNum: { fontFamily: fonts.monoSemiBold, fontSize: 10, color: LUX.muted },
  jNumNow: { color: LUX.onGold },
  jTitle: { flexShrink: 1, fontFamily: fonts.sans, fontSize: 11, color: LUX.muted },
  jTitleNow: { fontFamily: fonts.sansSemiBold, color: LUX.ivory },
  jLine: { flex: 1, height: 1, minWidth: 6, backgroundColor: LUX.border },

  head: { gap: 4 },
  title: { fontFamily: fonts.displaySemiBold, fontSize: 26, lineHeight: 31, letterSpacing: -0.4, color: LUX.ivory },
  sub: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: LUX.muted },

  cover: {
    height: 300,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: LUX.bg,
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
  },
  coverTop: { flexDirection: 'row', padding: 14 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colors.scrim,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  pillDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: LUX.goldBright },
  pillTxt: { fontFamily: fonts.monoSemiBold, fontSize: 9.5, letterSpacing: 1.4, color: LUX.ivory },
  coverEmpty: { position: 'absolute', top: 70, left: 40, right: 40, alignItems: 'center', gap: 8 },
  coverEmptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSubtle,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
  },
  coverEmptyTxt: { fontFamily: fonts.sansMedium, fontSize: 12.5, color: colors.textSecondary, textAlign: 'center' },
  coverBottom: { padding: 16, gap: 12 },
  coverIdentity: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  coverLogo: {
    width: 46,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  coverTitle: { fontFamily: fonts.displaySemiBold, fontSize: 23, lineHeight: 27, letterSpacing: -0.4, color: LUX.ivory },
  coverTitleGhost: { color: LUX.faint },
  coverPlaceRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 },
  coverPlace: { flexShrink: 1, fontFamily: fonts.sansMedium, fontSize: 12.5, color: colors.textSecondary },
  coverActions: { flexDirection: 'row', gap: 8 },
  coverBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.textSecondary,
    borderWidth: 1,
    borderColor: colors.textSecondary,
  },
  coverBtnTxt: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: LUX.ivory },

  note: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  noteTxt: { flex: 1, fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: LUX.muted },
  errorBox: {
    flexDirection: 'row',
    gap: 8,
    padding: 13,
    borderRadius: 12,
    backgroundColor: colors.error,
    borderWidth: 1,
    borderColor: colors.error,
  },
  errorTxt: { flex: 1, fontFamily: fonts.sansMedium, fontSize: 12.5, color: colors.error },

  footer: {
    paddingHorizontal: 18,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  ctaWrap: { borderRadius: 16, overflow: 'hidden' },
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
