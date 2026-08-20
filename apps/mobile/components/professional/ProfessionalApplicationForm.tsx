import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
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
import { professionalApplicationService } from '@/services/professional-application.service';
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
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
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

  // Reprend une demande existante (pending/rejected) — jamais recommencée de zéro.
  useEffect(() => {
    void professionalApplicationService.myApplication().then((app) => {
      if (!app) return;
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
    });
  }, []);

  async function addDocument(source: 'camera' | 'library') {
    const result = await pickDocumentPhoto(source);
    if (!result || result.canceled || !result.assets?.[0]) return;
    const uri = result.assets[0].uri;
    setDocuments((docs) => [...docs, { uri, label: `Justificatif ${docs.length + 1}` }]);
  }

  function removeDocument(uri: string) {
    setDocuments((docs) => docs.filter((d) => d.uri !== uri));
  }

  function updateDocumentLabel(uri: string, label: string) {
    setDocuments((docs) => docs.map((d) => (d.uri === uri ? { ...d, label } : d)));
  }

  const canContinue = (() => {
    if (step === 0) return establishmentType !== 'autre' || establishmentTypeOther.trim().length > 1;
    if (step === 1) return establishmentName.trim().length > 1 && phone && email && address && city;
    if (step === 2) return respFirstName && respLastName && respPhone && respEmail;
    return true;
  })();

  async function handleSubmit() {
    if (!user) return;
    setError(null);
    setSubmitting(true);
    try {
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

  return (
    <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
      <SectionHeader
        eyebrow={`Étape ${step + 1}/${STEPS.length}`}
        title={STEPS[step]}
        titleVariant="braise"
        monoEyebrow
        style={styles.stepHead}
      />

      {step === 0 ? (
        <SurfaceCard elevated style={styles.stepGap}>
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
            />
          ) : null}
        </SurfaceCard>
      ) : null}

      {step === 1 ? (
        <SurfaceCard elevated style={styles.stepGap}>
          <TextField label="Nom officiel" value={establishmentName} onChangeText={setEstablishmentName} />
          <TextField
            label="Nom public (affiché aux visiteurs)"
            value={establishmentPublicName}
            onChangeText={setEstablishmentPublicName}
            placeholder={establishmentName || '—'}
          />
          <TextField
            label="Description"
            value={description}
            onChangeText={setDescription}
            multiline
            style={styles.multiline}
          />
          <TextField
            label="Téléphone professionnel"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
          <TextField
            label="Email professionnel"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextField label="Adresse" value={address} onChangeText={setAddress} />
          <View style={styles.rowInputs}>
            <View style={styles.half}>
              <TextField label="Ville" value={city} onChangeText={setCity} />
            </View>
            <View style={styles.half}>
              <TextField label="Pays" value={country} onChangeText={setCountry} />
            </View>
          </View>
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
        </SurfaceCard>
      ) : null}

      {step === 2 ? (
        <SurfaceCard elevated style={styles.stepGap}>
          <View style={styles.rowInputs}>
            <View style={styles.half}>
              <TextField label="Prénom" value={respFirstName} onChangeText={setRespFirstName} />
            </View>
            <View style={styles.half}>
              <TextField label="Nom" value={respLastName} onChangeText={setRespLastName} />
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
          />
          <TextField
            label="Email"
            value={respEmail}
            onChangeText={setRespEmail}
            keyboardType="email-address"
            autoCapitalize="none"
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
                onPress={() => setPayoutMethod(m)}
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
            onPress={() => setStep((s) => s + 1)}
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
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  body: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.md,
    paddingBottom: 64,
  },
  stepHead: { marginBottom: spacing.md },
  stepGap: { gap: spacing.md },
  fieldLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.textSecondary,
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
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  typeChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radius.packageMd,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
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
