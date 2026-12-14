import { useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { TextField } from '@/components/ux/TextField';
import { useAuth } from '@/contexts/AuthContext';
import { feedback } from '@/lib/feedback';
import {
  REFERRAL_CATEGORIES,
  REFERRAL_CATEGORY_LABEL,
  formatReferralError,
  type ReferralCategory,
} from '@/lib/referral';
import { submitReferralApplication } from '@/services/referral.service';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type FieldErrors = Partial<Record<'activityName' | 'activityCity' | 'firstName' | 'lastName' | 'phone' | 'email', string>>;

function required(value: string, label: string, min = 2): string | undefined {
  const t = value.trim();
  if (t.length < min) return `${label} requis.`;
  return undefined;
}

export function ReferralApplyForm({ onSubmitted, onCancel }: { onSubmitted?: () => void; onCancel?: () => void }) {
  useTheme();
  const { user, profile } = useAuth();
  const [category, setCategory] = useState<ReferralCategory>('traiteur');
  const [activityName, setActivityName] = useState('');
  const [activityCity, setActivityCity] = useState('');
  const [activityPhone] = useState('');
  const [activityEmail] = useState(user?.email ?? '');
  const [firstName, setFirstName] = useState(String((profile as { first_name?: string } | null)?.first_name ?? ''));
  const [lastName, setLastName] = useState(String((profile as { last_name?: string } | null)?.last_name ?? ''));
  const [phone, setPhone] = useState(String((profile as { phone?: string } | null)?.phone ?? ''));
  const [email, setEmail] = useState(user?.email ?? '');
  const [proofNote, setProofNote] = useState('');
  const [payoutContact, setPayoutContact] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);

  function validate(): FieldErrors {
    const next: FieldErrors = {
      activityName: required(activityName, 'Nom de l’activité'),
      activityCity: required(activityCity, 'Ville'),
      firstName: required(firstName, 'Prénom'),
      lastName: required(lastName, 'Nom'),
      phone: required(phone || activityPhone, 'Téléphone'),
      email: required(email || activityEmail, 'Email'),
    };
    return Object.fromEntries(Object.entries(next).filter(([, v]) => v)) as FieldErrors;
  }

  async function submit() {
    if (busy) return;
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) {
      const first = Object.values(next)[0];
      feedback.error(first ?? 'Complétez le formulaire.');
      Alert.alert('Candidature incomplète', first ?? 'Complétez les champs requis.');
      return;
    }
    if (!user) {
      Alert.alert('Connexion requise', 'Identifiez-vous pour envoyer votre candidature.');
      return;
    }

    setBusy(true);
    try {
      await submitReferralApplication({
        category,
        activityName,
        activityCity,
        activityPhone: activityPhone || phone,
        activityEmail: activityEmail || email,
        firstName,
        lastName,
        phone: phone || activityPhone,
        email: email || activityEmail,
        proofNote: proofNote || undefined,
        payoutMethod: payoutContact ? 'mobile_money' : undefined,
        payoutContact: payoutContact || undefined,
      });
      feedback.success('Candidature envoyée. INVORA vous répond après vérification.');
      Alert.alert('Candidature envoyée', 'INVORA vérifie votre activité puis vous répond.');
      onSubmitted?.();
    } catch (e) {
      const message = formatReferralError(e instanceof Error ? e.message : 'Envoi impossible');
      feedback.error(message);
      Alert.alert('Envoi impossible', message);
    } finally {
      setBusy(false);
    }
  }

  const STEP_TITLES = ['Votre activité', 'Vous', 'Vos gains'] as const;

  function stepErrors(i: number): FieldErrors {
    const all = validate();
    const keys: (keyof FieldErrors)[][] = [
      ['activityName', 'activityCity'],
      ['firstName', 'lastName', 'phone', 'email'],
      [],
    ];
    return Object.fromEntries(keys[i].filter((k) => all[k]).map((k) => [k, all[k]])) as FieldErrors;
  }

  function next() {
    const errs = stepErrors(step);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      feedback.error(Object.values(errs)[0] ?? 'Complétez cette étape.');
      return;
    }
    if (step < 2) setStep(step + 1);
    else void submit();
  }

  function back() {
    setErrors({});
    if (step === 0) onCancel?.();
    else setStep(step - 1);
  }

  return (
    <View style={styles.wrap}>
      {/* Progression */}
      <View style={styles.progressHead}>
        <Text style={styles.progressKicker}>
          ÉTAPE {step + 1} / 3
        </Text>
        <Text style={styles.progressTitle}>{STEP_TITLES[step]}</Text>
      </View>
      <View style={styles.progressTrack}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={[styles.progressSeg, i <= step && styles.progressSegOn]} />
        ))}
      </View>

      {step === 0 ? (
        <View style={styles.stepBody}>
          <Text style={styles.section}>Vous êtes</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.chipsScroll}
            contentContainerStyle={styles.chips}
          >
            {REFERRAL_CATEGORIES.map((c) => (
              <PressableClean
                key={c}
                style={[styles.chip, category === c && styles.chipOn]}
                onPress={() => setCategory(c)}
                accessibilityRole="button"
                accessibilityState={{ selected: category === c }}
              >
                <Text style={[styles.chipText, category === c && styles.chipTextOn]}>
                  {REFERRAL_CATEGORY_LABEL[c]}
                </Text>
              </PressableClean>
            ))}
          </ScrollView>
          <View style={styles.pair}>
            <View style={styles.wide}>
              <TextField
                label="Nom de l’activité"
                value={activityName}
                onChangeText={setActivityName}
                error={errors.activityName}
              />
            </View>
            <View style={styles.half}>
              <TextField label="Ville" value={activityCity} onChangeText={setActivityCity} error={errors.activityCity} />
            </View>
          </View>
          <TextField
            label="Preuve d’activité (facultatif)"
            value={proofNote}
            onChangeText={setProofNote}
            placeholder="NINEA, site, page Instagram…"
          />
        </View>
      ) : null}

      {step === 1 ? (
        <View style={styles.stepBody}>
          <View style={styles.pair}>
            <View style={styles.half}>
              <TextField label="Prénom" value={firstName} onChangeText={setFirstName} error={errors.firstName} />
            </View>
            <View style={styles.half}>
              <TextField label="Nom" value={lastName} onChangeText={setLastName} error={errors.lastName} />
            </View>
          </View>
          <TextField
            label="Téléphone"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            error={errors.phone}
          />
          <TextField
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
          />
        </View>
      ) : null}

      {step === 2 ? (
        <View style={styles.stepBody}>
          <TextField
            label="Numéro mobile money (facultatif)"
            value={payoutContact}
            onChangeText={setPayoutContact}
            placeholder="+221 77…"
            keyboardType="phone-pad"
          />
          <View style={styles.recap}>
            <Text style={styles.section}>Récapitulatif</Text>
            <RecapLine label="Activité" value={`${REFERRAL_CATEGORY_LABEL[category]} · ${activityName.trim()}`} />
            <RecapLine label="Ville" value={activityCity.trim()} />
            <RecapLine label="Contact" value={`${firstName.trim()} ${lastName.trim()}`.trim()} />
            <RecapLine label="Téléphone" value={phone.trim()} />
            <RecapLine label="Gains" value={payoutContact.trim() || 'À renseigner plus tard'} />
          </View>
          <Text style={styles.note}>{REFERRAL_PROMISE_SHORT}</Text>
        </View>
      ) : null}

      <View style={styles.nav}>
        <PressableClean onPress={back} style={styles.backBtn} accessibilityRole="button" hitSlop={6}>
          <Text style={styles.backText}>{step === 0 ? 'Annuler' : 'Retour'}</Text>
        </PressableClean>
        <View style={{ flex: 1 }}>
          <CtaButton
            label={step < 2 ? 'Continuer' : 'Envoyer ma candidature'}
            onPress={next}
            disabled={busy}
            loading={busy}
          />
        </View>
      </View>
    </View>
  );
}

function RecapLine({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.recapLine}>
      <Text style={styles.recapLabel}>{label}</Text>
      <Text style={styles.recapValue} numberOfLines={1}>
        {value || '—'}
      </Text>
    </View>
  );
}

const REFERRAL_PROMISE_SHORT = 'Gratuit, sans abonnement. INVORA vérifie votre activité avant d’émettre votre code.';

const styles = createThemedStyles(() => ({
  wrap: { gap: 14, paddingBottom: spacing.xl },
  progressHead: { gap: 2 },
  progressKicker: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1.6, color: colors.accentText },
  progressTitle: { fontFamily: fonts.displaySemiBold, fontSize: 24, lineHeight: 28, color: colors.textPrimary },
  progressTrack: { flexDirection: 'row', gap: 6 },
  progressSeg: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.border },
  progressSegOn: { backgroundColor: colors.accent },
  stepBody: { gap: 10 },
  recap: {
    gap: 8,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  recapLine: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  recapLabel: { fontFamily: fonts.sans, fontSize: 13, color: colors.textMuted },
  recapValue: { flexShrink: 1, fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary, textAlign: 'right' },
  nav: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  backBtn: { paddingHorizontal: 6, paddingVertical: 12 },
  backText: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textSecondary },
  section: {
    marginTop: 6,
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  pair: { flexDirection: 'row', gap: 8 },
  wide: { flex: 1.6 },
  half: { flex: 1 },
  chipsScroll: { marginHorizontal: -spacing.lg, flexGrow: 0 },
  chips: { flexDirection: 'row', gap: 6, paddingHorizontal: spacing.lg },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipOn: { borderColor: colors.accent, backgroundColor: colors.accentSubtle },
  chipText: { fontFamily: fonts.uiMedium, fontSize: 12, color: colors.textSecondary },
  chipTextOn: { color: colors.accentText },
  note: { fontFamily: fonts.sans, fontSize: 11, lineHeight: 16, color: colors.textMuted, textAlign: 'center' },
}));
