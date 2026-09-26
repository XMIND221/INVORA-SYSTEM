import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import {
  Alert,
  Image,
  Keyboard,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { TextField } from '@/components/ux/TextField';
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
} from '@/types/professional-application';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const STEPS = ['Type', 'Établissement', 'Responsable', 'Justificatifs', 'Reversement', 'Envoi'] as const;

async function pickDocumentPhoto(source: 'camera' | 'library') {
  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Caméra', 'Autorisez la caméra pour photographier votre document.');
      return null;
    }
    return ImagePicker.launchCameraAsync({ quality: 0.85 });
  }
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    Alert.alert('Galerie', "Autorisez l'accès à vos photos pour joindre votre document.");
    return null;
  }
  return ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 });
}

export function ProfessionalApplicationForm() {
  useTheme();
  const router = useRouter();
  const { user, profile } = useAuth();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [applicationId, setApplicationId] = useState<string | null>(null);

  const [establishmentType, setEstablishmentType] = useState<EstablishmentType>('musee');
  const [establishmentTypeOther, setEstablishmentTypeOther] = useState('');
  const [establishmentName, setEstablishmentName] = useState('');
  const [establishmentPublicName, setEstablishmentPublicName] = useState('');
  const [description, setDescription] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('Sénégal');
  const [website, setWebsite] = useState('');
  const [instagram, setInstagram] = useState('');
  const [facebook, setFacebook] = useState('');

  const [respFirstName, setRespFirstName] = useState('');
  const [respLastName, setRespLastName] = useState('');
  const [respFunction, setRespFunction] = useState('');
  const [respPhone, setRespPhone] = useState('');
  const [respEmail, setRespEmail] = useState('');

  const [payoutMethod, setPayoutMethod] = useState<PayoutMethod | ''>('');
  const [payoutContact, setPayoutContact] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [documents, setDocuments] = useState<{ uri: string; label: string }[]>([]);
  const [logoUri, setLogoUri] = useState('');

  const publicNameRef = useRef<TextInput>(null);
  const descRef = useRef<TextInput>(null);
  const phoneRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const addressRef = useRef<TextInput>(null);

  function applyAccountFill(force = false) {
    const fill = profileContactFill(profile, user?.email);
    const set = force ? (next: string) => next : (cur: string, next: string) => fillIfEmpty(cur, next);
    if (force) {
      if (fill.phone) setPhone(fill.phone);
      if (fill.email) setEmail(fill.email);
      if (fill.firstName) setRespFirstName(fill.firstName);
      if (fill.lastName) setRespLastName(fill.lastName);
      if (fill.phone) setRespPhone(fill.phone);
      if (fill.email) setRespEmail(fill.email);
      return;
    }
    setPhone((cur) => set(cur, fill.phone));
    setEmail((cur) => set(cur, fill.email));
    setRespFirstName((cur) => set(cur, fill.firstName));
    setRespLastName((cur) => set(cur, fill.lastName));
    setRespPhone((cur) => set(cur, fill.phone));
    setRespEmail((cur) => set(cur, fill.email));
  }

  useEffect(() => {
    let cancelled = false;
    void professionalApplicationService.myApplication().then((app) => {
      if (cancelled) return;
      if (app) {
        setApplicationId(app.id);
        setEstablishmentType(app.establishmentType);
        setEstablishmentTypeOther(app.establishmentTypeOther ?? '');
        setEstablishmentName(app.establishmentName);
        setEstablishmentPublicName(app.establishmentPublicName ?? '');
        setDescription(app.description ?? '');
        setPhone(app.phone);
        setEmail(app.email);
        setAddress(app.address);
        setCity(app.city);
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
      setCity((cur) => fillIfEmpty(cur, region.city));
      setCountry((cur) => fillIfEmpty(cur, region.country || 'Sénégal'));
      feedback.success('Adresse proposée depuis votre position.');
    } catch {
      feedback.error('Autorisez la localisation pour remplir l’adresse.');
    } finally {
      setLocating(false);
    }
  }

  async function addDocument(source: 'camera' | 'library') {
    const result = await pickDocumentPhoto(source);
    if (!result || result.canceled || !result.assets?.[0]) return;
    const uri = result.assets[0].uri;
    setDocuments((docs) => [...docs, { uri, label: `Justificatif ${docs.length + 1}` }]);
  }

  async function pickLogo(source: 'camera' | 'library') {
    const result = await pickDocumentPhoto(source);
    if (!result || result.canceled || !result.assets?.[0]) return;
    setLogoUri(result.assets[0].uri);
  }

  function removeDocument(uri: string) {
    setDocuments((docs) => docs.filter((d) => d.uri !== uri));
  }

  function updateDocumentLabel(uri: string, label: string) {
    setDocuments((docs) => docs.map((d) => (d.uri === uri ? { ...d, label } : d)));
  }

  const canContinue = (() => {
    if (step === 0) return establishmentType !== 'autre' || establishmentTypeOther.trim().length > 1;
    if (step === 1) return establishmentName.trim().length > 1 && phone && email && address && city && logoUri.trim().length > 0;
    if (step === 2) return respFirstName && respLastName && respPhone && respEmail;
    return true;
  })();

  function goNext() {
    Keyboard.dismiss();
    if (step === 1) {
      setRespPhone((cur) => fillIfEmpty(cur, phone));
      setRespEmail((cur) => fillIfEmpty(cur, email));
    }
    setStep((s) => s + 1);
  }

  async function handleSubmit() {
    if (!user) return;
    setError(null);
    setSubmitting(true);
    try {
      let logoUrl = logoUri.trim();
      if (!logoUrl) {
        setError('Ajoutez le logo de l’établissement.');
        return;
      }
      if (!/^https?:\/\//i.test(logoUrl)) {
        logoUrl = await uploadEstablishmentLogo(user.id, logoUrl);
      }
      const input: ProfessionalApplicationInput = {
        establishmentType,
        establishmentTypeOther: establishmentType === 'autre' ? establishmentTypeOther : undefined,
        establishmentName,
        establishmentPublicName: establishmentPublicName || undefined,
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
      setError(e instanceof Error ? e.message : 'Erreur inconnue — la demande n\'a pas été envoyée.');
    } finally {
      setSubmitting(false);
    }
  }

  const accountHint = profileContactFill(profile, user?.email);

  return (
    <View style={styles.body}>
      <SectionHeader
        eyebrow={`Étape ${step + 1}/${STEPS.length}`}
        title={STEPS[step]}
        titleVariant="braise"
        monoEyebrow
        style={styles.stepHead}
      />

      {step === 0 ? (
        <SurfaceCard elevated style={styles.stepGap}>
          <Text style={styles.helpText}>
            Inscription 0 F · création du profil 0 F · présence gratuite. Vous présentez vos
            services et offres. INVORA se rémunère sur les transactions.
          </Text>
          <Text style={styles.fieldLabel}>Type d'établissement</Text>
          <View style={styles.typeGrid}>
            {ESTABLISHMENT_TYPES.map((t) => (
              <PressableClean
                key={t}
                onPress={() => setEstablishmentType(t)}
                style={[styles.typeChip, establishmentType === t && styles.typeChipActive]}
                pressedOpacity={0.85}
              >
                <Text style={[styles.typeChipText, establishmentType === t && styles.typeChipTextActive]}>
                  {ESTABLISHMENT_TYPE_LABEL[t]}
                </Text>
              </PressableClean>
            ))}
          </View>
          {establishmentType === 'autre' ? (
            <TextField
              label="Précisez le type d'établissement"
              value={establishmentTypeOther}
              onChangeText={setEstablishmentTypeOther}
              placeholder="Ex. Centre d'interprétation"
              returnKeyType="done"
            />
          ) : null}
        </SurfaceCard>
      ) : null}

      {step === 1 ? (
        <SurfaceCard elevated style={styles.stepGap}>
          {accountHint.email || accountHint.phone ? (
            <PressableClean
              style={styles.smartRow}
              onPress={() => applyAccountFill(true)}
              pressedOpacity={0.88}
            >
              <InvoraIcon name="person" size={16} color={colors.accent} />
              <Text style={styles.smartTxt}>Reprendre mon compte (nom, tél, e-mail)</Text>
            </PressableClean>
          ) : null}
          <TextField
            label="Nom officiel"
            value={establishmentName}
            onChangeText={(v) => {
              setEstablishmentPublicName((pub) => syncPublicName(v, pub, establishmentName));
              setEstablishmentName(v);
            }}
            placeholder="Ex. Musée des Civilisations noires"
            autoCapitalize="words"
            returnKeyType="next"
            onSubmitEditing={() => publicNameRef.current?.focus()}
            textContentType="organizationName"
          />
          <TextField
            ref={publicNameRef}
            label="Nom public (affiché aux visiteurs)"
            value={establishmentPublicName}
            onChangeText={setEstablishmentPublicName}
            placeholder={establishmentName || 'Même nom que l’officiel'}
            returnKeyType="next"
            onSubmitEditing={() => descRef.current?.focus()}
          />
          <Text style={styles.fieldLabel}>Logo de l’établissement</Text>
          <Text style={styles.logoHint}>Obligatoire — affiché sur les cartes et la vitrine.</Text>
          {logoUri ? (
            <Image source={{ uri: logoUri }} style={styles.logoPreview} resizeMode="contain" />
          ) : null}
          <View style={styles.rowInputs}>
            <View style={styles.half}>
              <PressableClean
                style={styles.coverBtn}
                onPress={() => void pickLogo('library')}
                pressedOpacity={0.88}
                accessibilityRole="button"
                accessibilityLabel="Importer le logo depuis la galerie"
              >
                <InvoraIcon name="image" size={16} color={colors.accent} />
                <Text style={styles.coverBtnTxt}>{logoUri ? 'Changer' : 'Galerie'}</Text>
              </PressableClean>
            </View>
            <View style={styles.half}>
              <PressableClean
                style={styles.coverBtn}
                onPress={() => void pickLogo('camera')}
                pressedOpacity={0.88}
                accessibilityRole="button"
                accessibilityLabel="Photographier le logo"
              >
                <InvoraIcon name="camera" size={16} color={colors.accent} />
                <Text style={styles.coverBtnTxt}>Photo</Text>
              </PressableClean>
            </View>
          </View>
          <TextField
            ref={descRef}
            label="Description"
            value={description}
            onChangeText={setDescription}
            multiline
            blurOnSubmit
            style={styles.multiline}
            placeholder="En une phrase : ce que le visiteur découvre."
          />
          <TextField
            ref={phoneRef}
            label="Téléphone professionnel"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            textContentType="telephoneNumber"
            autoComplete="tel"
            returnKeyType="next"
            onSubmitEditing={() => emailRef.current?.focus()}
            placeholder="77 000 00 00"
          />
          <TextField
            ref={emailRef}
            label="Email professionnel"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="emailAddress"
            autoComplete="email"
            returnKeyType="next"
            onSubmitEditing={() => addressRef.current?.focus()}
            placeholder="contact@votre-lieu.sn"
          />
          <TextField
            ref={addressRef}
            label="Adresse"
            value={address}
            onChangeText={setAddress}
            textContentType="fullStreetAddress"
            autoComplete="street-address"
            returnKeyType="done"
            placeholder="Rue, quartier…"
          />
          <PressableClean
            style={styles.smartRow}
            onPress={() => void fillFromGps()}
            disabled={locating}
            pressedOpacity={0.88}
          >
            <InvoraIcon name="location" size={16} color={colors.accent} />
            <Text style={styles.smartTxt}>
              {locating ? 'Position…' : 'Remplir l’adresse avec ma position'}
            </Text>
          </PressableClean>
          <Text style={styles.fieldLabel}>Ville</Text>
          <View style={styles.typeGrid}>
            {SENEGAL_CITIES.map((c) => (
              <PressableClean
                key={c}
                onPress={() => setCity(c)}
                style={[styles.typeChip, city === c && styles.typeChipActive]}
                pressedOpacity={0.85}
              >
                <Text style={[styles.typeChipText, city === c && styles.typeChipTextActive]}>{c}</Text>
              </PressableClean>
            ))}
          </View>
          <TextField
            label="Autre ville"
            value={city}
            onChangeText={setCity}
            placeholder="Si elle n’est pas dans la liste"
            textContentType="addressCity"
            autoComplete="postal-address-locality"
          />
          <TextField
            label="Pays"
            value={country}
            onChangeText={setCountry}
            placeholder="Sénégal"
          />
          <TextField
            label="Site web (optionnel)"
            value={website}
            onChangeText={setWebsite}
            onBlur={() => setWebsite((v) => normalizeWebsite(v))}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            placeholder="votre-lieu.sn"
          />
          <View style={styles.rowInputs}>
            <View style={styles.half}>
              <TextField
                label="Instagram (optionnel)"
                value={instagram}
                onChangeText={setInstagram}
                onBlur={() => setInstagram((v) => normalizeSocialHandle(v))}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="compte"
              />
            </View>
            <View style={styles.half}>
              <TextField
                label="Facebook (optionnel)"
                value={facebook}
                onChangeText={setFacebook}
                onBlur={() => setFacebook((v) => normalizeSocialHandle(v))}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="page"
              />
            </View>
          </View>
        </SurfaceCard>
      ) : null}

      {step === 2 ? (
        <SurfaceCard elevated style={styles.stepGap}>
          <PressableClean
            style={styles.smartRow}
            onPress={() => {
              applyAccountFill(true);
              setRespPhone((cur) => fillIfEmpty(cur, phone));
              setRespEmail((cur) => fillIfEmpty(cur, email));
            }}
            pressedOpacity={0.88}
          >
            <InvoraIcon name="person" size={16} color={colors.accent} />
            <Text style={styles.smartTxt}>Même personne que mon compte / l’établissement</Text>
          </PressableClean>
          <View style={styles.rowInputs}>
            <View style={styles.half}>
              <TextField
                label="Prénom"
                value={respFirstName}
                onChangeText={setRespFirstName}
                autoCapitalize="words"
                textContentType="givenName"
                autoComplete="given-name"
                returnKeyType="next"
              />
            </View>
            <View style={styles.half}>
              <TextField
                label="Nom"
                value={respLastName}
                onChangeText={setRespLastName}
                autoCapitalize="words"
                textContentType="familyName"
                autoComplete="family-name"
                returnKeyType="next"
              />
            </View>
          </View>
          <TextField
            label="Fonction (optionnel)"
            value={respFunction}
            onChangeText={setRespFunction}
            placeholder="Directeur, gérant…"
          />
          <TextField
            label="Téléphone"
            value={respPhone}
            onChangeText={setRespPhone}
            keyboardType="phone-pad"
            textContentType="telephoneNumber"
            autoComplete="tel"
            placeholder="77 000 00 00"
          />
          <TextField
            label="Email"
            value={respEmail}
            onChangeText={setRespEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="emailAddress"
            autoComplete="email"
            placeholder="prenom@votre-lieu.sn"
          />
        </SurfaceCard>
      ) : null}

      {step === 3 ? (
        <SurfaceCard elevated style={styles.stepGap}>
          <Text style={styles.helpText}>
            Selon votre type de structure : document d'identification, justificatif d'existence,
            ou tout document permettant de vérifier votre autorité à représenter cet établissement.
            Ces documents restent privés — seule l'équipe INVORA peut les consulter.
          </Text>
          <View style={styles.rowInputs}>
            <PressableClean
              style={[styles.coverBtn, styles.half]}
              onPress={() => void addDocument('camera')}
              pressedOpacity={0.85}
            >
              <InvoraIcon name="scan" size={16} color={colors.textPrimary} />
              <Text style={styles.coverBtnTxt}>Photographier</Text>
            </PressableClean>
            <PressableClean
              style={[styles.coverBtn, styles.half]}
              onPress={() => void addDocument('library')}
              pressedOpacity={0.85}
            >
              <InvoraIcon name="download" size={16} color={colors.textPrimary} />
              <Text style={styles.coverBtnTxt}>Depuis la galerie</Text>
            </PressableClean>
          </View>
          {documents.map((doc) => (
            <View key={doc.uri} style={styles.docRow}>
              <InvoraIcon name="id-card" size={16} color={colors.textSecondary} />
              <TextField
                value={doc.label}
                onChangeText={(v) => updateDocumentLabel(doc.uri, v)}
                containerStyle={styles.docLabelField}
                style={styles.docLabelInput}
              />
              <PressableClean onPress={() => removeDocument(doc.uri)} pressedOpacity={0.7}>
                <InvoraIcon name="close" size={16} color={colors.textSecondary} />
              </PressableClean>
            </View>
          ))}
        </SurfaceCard>
      ) : null}

      {step === 4 ? (
        <SurfaceCard elevated style={styles.stepGap}>
          <Text style={styles.helpText}>
            Nous ne collectons pas vos coordonnées bancaires complètes ici. Indiquez simplement un
            moyen de règlement de vos retraits — les détails seront confirmés séparément par
            l'équipe INVORA avant votre premier retrait.
          </Text>
          <Text style={styles.fieldLabel}>Moyen de retrait</Text>
          <View style={styles.rowInputs}>
            {(['mobile_money', 'bank_transfer', 'other'] as const).map((m) => (
              <PressableClean
                key={m}
                onPress={() => {
                  setPayoutMethod(m);
                  if (m === 'mobile_money') setPayoutContact((cur) => fillIfEmpty(cur, phone || respPhone));
                }}
                style={[styles.typeChip, payoutMethod === m && styles.typeChipActive]}
                pressedOpacity={0.85}
              >
                <Text style={[styles.typeChipText, payoutMethod === m && styles.typeChipTextActive]}>
                  {m === 'mobile_money' ? 'Mobile Money' : m === 'bank_transfer' ? 'Virement bancaire' : 'Autre'}
                </Text>
              </PressableClean>
            ))}
          </View>
          <TextField
            label="Contact associé (numéro, IBAN partiel, etc.)"
            value={payoutContact}
            onChangeText={setPayoutContact}
            placeholder={payoutMethod === 'mobile_money' ? phone || '77 000 00 00' : 'Référence'}
            keyboardType={payoutMethod === 'mobile_money' ? 'phone-pad' : 'default'}
          />
        </SurfaceCard>
      ) : null}

      {step === 5 ? (
        <View style={styles.stepGap}>
          <SurfaceCard elevated style={styles.summaryCard}>
            <Text style={styles.summaryName}>{establishmentPublicName || establishmentName}</Text>
            <Text style={styles.summaryLine}>
              {ESTABLISHMENT_TYPE_LABEL[establishmentType]}
              {establishmentType === 'autre' ? ` — ${establishmentTypeOther}` : ''}
            </Text>
            <Text style={styles.summaryLine}>{address}, {city}, {country}</Text>
            <Text style={styles.summaryLine}>{phone} · {email}</Text>
            <Text style={[styles.summaryLine, styles.summarySpaced]}>
              Responsable : {respFirstName} {respLastName} · {respPhone}
            </Text>
            <Text style={styles.summaryLine}>{documents.length} justificatif(s) joint(s)</Text>
          </SurfaceCard>
          <PressableClean
            style={styles.checkboxRow}
            onPress={() => setAcceptedTerms((v) => !v)}
            pressedOpacity={0.85}
          >
            <View style={[styles.checkbox, acceptedTerms && styles.checkboxChecked]}>
              {acceptedTerms ? <InvoraIcon name="checkmark-circle" size={14} color={colors.textOnAccent} /> : null}
            </View>
            <Text style={styles.checkboxText}>
              J'accepte les conditions générales d'utilisation professionnelles d'INVORA et
              certifie l'exactitude des informations fournies.
            </Text>
          </PressableClean>
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
      ) : null}

      <View style={styles.footer}>
        {step > 0 ? (
          <CtaButton label="Retour" variant="secondary" onPress={() => setStep((s) => s - 1)} />
        ) : null}
        {step < STEPS.length - 1 ? (
          <CtaButton
            label="Continuer"
            onPress={goNext}
            disabled={!canContinue}
            style={styles.grow}
          />
        ) : (
          <CtaButton
            label={submitting ? 'Envoi…' : 'Envoyer ma demande'}
            onPress={() => void handleSubmit()}
            disabled={!acceptedTerms || submitting}
            loading={submitting}
            style={styles.grow}
          />
        )}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  body: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.md,
    paddingBottom: 96,
  },
  stepHead: { marginBottom: spacing.md },
  stepGap: { gap: spacing.md },
  fieldLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  multiline: { minHeight: 88, textAlignVertical: 'top' },
  rowInputs: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  half: { flex: 1, minWidth: 120 },
  helpText: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  smartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.packageMd,
    borderWidth: 1,
    borderColor: colors.borderAccent,
    backgroundColor: colors.accentSubtle,
  },
  smartTxt: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textPrimary,
  },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  typeChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radius.packageMd,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.bgSecondary,
  },
  typeChipActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSubtle,
  },
  typeChipText: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textSecondary,
  },
  typeChipTextActive: { color: colors.textPrimary, fontFamily: fonts.sansMedium },
  coverBtn: {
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
  logoHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  logoPreview: {
    width: 96,
    height: 96,
    alignSelf: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    marginBottom: spacing.sm,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.packageMd,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  docLabelField: { flex: 1, marginBottom: 0 },
  docLabelInput: {
    minHeight: 40,
    paddingVertical: 8,
  },
  summaryCard: {
    gap: 4,
  },
  summaryName: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  summaryLine: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textSecondary,
  },
  summarySpaced: { marginTop: spacing.xs },
  checkboxRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  checkboxText: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textSecondary,
  },
  error: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.error,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  grow: { flex: 1 },
}));
