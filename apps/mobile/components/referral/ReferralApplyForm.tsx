import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { TextField } from '@/components/ux/TextField';
import { useAuth } from '@/contexts/AuthContext';
import { feedback } from '@/lib/feedback';
import {
  REFERRAL_CATEGORIES,
  REFERRAL_CATEGORY_LABEL,
  REFERRAL_PROMISE,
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

export function ReferralApplyForm({ onSubmitted }: { onSubmitted?: () => void }) {
  useTheme();
  const { user, profile } = useAuth();
  const [category, setCategory] = useState<ReferralCategory>('traiteur');
  const [activityName, setActivityName] = useState('');
  const [activityCity, setActivityCity] = useState('');
  const [activityPhone, setActivityPhone] = useState('');
  const [activityEmail, setActivityEmail] = useState(user?.email ?? '');
  const [firstName, setFirstName] = useState(String((profile as { first_name?: string } | null)?.first_name ?? ''));
  const [lastName, setLastName] = useState(String((profile as { last_name?: string } | null)?.last_name ?? ''));
  const [phone, setPhone] = useState(String((profile as { phone?: string } | null)?.phone ?? ''));
  const [email, setEmail] = useState(user?.email ?? '');
  const [proofNote, setProofNote] = useState('');
  const [payoutContact, setPayoutContact] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);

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

  return (
    <View style={styles.wrap}>
      <Text style={styles.kicker}>0 F · sans abonnement</Text>
      <Text style={styles.promise}>{REFERRAL_PROMISE}</Text>

      <Text style={styles.label}>Catégorie</Text>
      <View style={styles.chips}>
        {REFERRAL_CATEGORIES.map((c) => (
          <PressableClean
            key={c}
            style={[styles.chip, category === c && styles.chipOn]}
            onPress={() => setCategory(c)}
          >
            <Text style={[styles.chipText, category === c && styles.chipTextOn]}>
              {REFERRAL_CATEGORY_LABEL[c]}
            </Text>
          </PressableClean>
        ))}
      </View>

      <TextField
        label="Nom de l’activité"
        value={activityName}
        onChangeText={setActivityName}
        error={errors.activityName}
      />
      <TextField label="Ville" value={activityCity} onChangeText={setActivityCity} error={errors.activityCity} />
      <TextField
        label="Téléphone activité"
        value={activityPhone}
        onChangeText={setActivityPhone}
        keyboardType="phone-pad"
      />
      <TextField
        label="Email activité"
        value={activityEmail}
        onChangeText={setActivityEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextField label="Prénom" value={firstName} onChangeText={setFirstName} error={errors.firstName} />
      <TextField label="Nom" value={lastName} onChangeText={setLastName} error={errors.lastName} />
      <TextField
        label="Votre téléphone"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        error={errors.phone}
      />
      <TextField
        label="Votre email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        error={errors.email}
      />
      <TextField
        label="Justificatif / preuve d’activité"
        value={proofNote}
        onChangeText={setProofNote}
        placeholder="NINEA, site, page Instagram…"
      />
      <TextField
        label="Mobile money (retrait)"
        value={payoutContact}
        onChangeText={setPayoutContact}
        placeholder="+221 77…"
      />

      <CtaButton
        label="Envoyer ma candidature"
        onPress={() => void submit()}
        disabled={busy}
        loading={busy}
      />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md, paddingBottom: spacing.xl },
  kicker: {
    fontFamily: fonts.mono,
    fontSize: 12,
    letterSpacing: 1.4,
    color: colors.gold,
    textTransform: 'uppercase',
  },
  promise: { fontFamily: fonts.ui, fontSize: 15, lineHeight: 22, color: colors.textSecondary },
  label: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: colors.textSecondary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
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
}));
