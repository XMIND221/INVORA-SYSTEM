import { Link, useRouter, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInput as TextInputType,
} from 'react-native';
import { AuthIdentifierScreen } from '@/components/auth/AuthIdentifierScreen';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { CtaButton } from '@/components/ux/CtaButton';
import { TextField } from '@/components/ux/TextField';
import {
  consumePendingAuthIdentifier,
  peekPendingAuthIdentifier,
  setPendingAuthIdentifier,
} from '@/lib/auth-pending-identifier';
import { supabase } from '@/lib/supabase';
import { finalizeAuthSession } from '@/lib/auth-session';
import { parseAuthIdentifier, sendOtp, verifyOtp, signInWithEmail } from '@/services/auth.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const PAD = 24;

export function AuthEnterScreen() {
  useTheme();
  return <AuthIdentifierScreen />;
}
export function AuthVerifyScreen() {
  useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{ email?: string }>();
  const pending = peekPendingAuthIdentifier();
  const identifier = String(params.email ?? pending.identifier ?? '');
  const kind = pending.kind;
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [secs, setSecs] = useState(45);
  const [busy, setBusy] = useState(false);
  const refs = useRef<(TextInputType | null)[]>([]);

  useEffect(() => {
    if (identifier) setPendingAuthIdentifier(kind, identifier);
  }, [identifier, kind]);

  useEffect(() => {
    if (secs <= 0) return;
    const t = setTimeout(() => setSecs((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secs]);

  const filled = code.join('').length === 6;

  function updateDigit(i: number, v: string) {
    const digit = v.replace(/\D/g, '').slice(-1);
    const next = [...code];
    next[i] = digit;
    setCode(next);
    if (digit && i < 5) refs.current[i + 1]?.focus();
  }

  async function onValidate() {
    if (!identifier) {
      Alert.alert('Session', 'Retournez à l\'écran précédent et saisissez votre WhatsApp ou email.');
      router.replace('/auth/enter');
      return;
    }
    setBusy(true);
    try {
      const { session, error } = await verifyOtp({
        kind,
        identifier,
        token: code.join(''),
      });
      if (error || !session) {
        Alert.alert('Code', error ?? 'Code invalide ou expiré.');
        return;
      }
      consumePendingAuthIdentifier();
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        await finalizeAuthSession(
          data.user,
          kind === 'email' ? 'email' : 'sms',
          queryClient,
        );
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <MobileShell bg="hero" header={<ScreenHeader back="/auth/enter" />}>
      <View style={styles.verify}>
        <Text style={styles.title}>Entrez votre code</Text>
        <Text style={styles.sub}>
          Code à 6 chiffres envoyé à {identifier || (kind === 'phone' ? 'votre téléphone' : 'votre email')}.
        </Text>
        <View style={styles.otpRow}>
          {code.map((c, i) => (
            <TextInput
              key={i}
              ref={(r) => {
                refs.current[i] = r;
              }}
              style={styles.otpCell}
              value={c}
              keyboardType="number-pad"
              maxLength={1}
              onChangeText={(v) => updateDigit(i, v)}
            />
          ))}
        </View>
        <Text style={styles.resend}>
          {secs > 0 ? (
            `Renvoyer dans ${secs}s`
          ) : (
            <Pressable
              onPress={() => {
                const parsed = parseAuthIdentifier(identifier);
                if (!parsed) return;
                void sendOtp(parsed).then(({ error }) => {
                  if (error) Alert.alert('Code', error);
                  else setSecs(45);
                });
              }}
            >
              <Text style={styles.resendLink}>Renvoyer le code</Text>
            </Pressable>
          )}
        </Text>
        <CtaButton
          label="Valider"
          disabled={!filled || busy}
          loading={busy}
          onPress={() => void onValidate()}
          style={styles.verifyCta}
        />
      </View>
    </MobileShell>
  );
}

export function AuthPasswordScreen() {
  useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState('');
  const [pwd, setPwd] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSignIn() {
    if (!email.trim() || !pwd) {
      Alert.alert('Connexion', 'Email et mot de passe requis.');
      return;
    }
    setBusy(true);
    try {
      const { data, error } = await signInWithEmail(email, pwd);
      if (error) {
        Alert.alert('Connexion', error.message);
        return;
      }
      if (data.user) {
        await finalizeAuthSession(data.user, 'password', queryClient);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <MobileShell bg="hero" header={<ScreenHeader back="/auth/enter" />}>
      <View style={styles.verify}>
        <Text style={styles.title}>Se connecter</Text>
        <Text style={styles.sub}>Avec votre email et mot de passe.</Text>
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="Email"
        />
        <TextField
          label="Mot de passe"
          containerStyle={styles.inputGap}
          value={pwd}
          onChangeText={setPwd}
          secureTextEntry
          placeholder="Mot de passe"
        />
        <CtaButton
          label="Se connecter"
          loading={busy}
          disabled={busy}
          onPress={() => void onSignIn()}
          style={styles.verifyCta}
        />
      </View>
    </MobileShell>
  );
}

const styles = createThemedStyles(() => ({
  enter: { paddingHorizontal: PAD, paddingTop: 80 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brand: {
    fontSize: 11,
    letterSpacing: 3,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  heroTitle: {
    marginTop: 12,
    fontFamily: fonts.serifItalic,
    fontSize: 36,
    lineHeight: 42,
    color: colors.textPrimary,
    fontStyle: 'italic',
  },
  heroSub: { marginTop: 12, fontSize: 14, color: colors.textSecondary },
  form: { marginTop: 32, gap: 12 },
  label: {
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  input: {
    height: 56,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    fontSize: 15,
    color: colors.textPrimary,
  },
  inputGap: { marginTop: spacing.sm },
  passwordLink: { marginTop: 24, alignItems: 'center' },
  passwordText: { fontSize: 13, color: colors.textSecondary, textDecorationLine: 'underline' },
  verify: { paddingHorizontal: PAD, paddingTop: 24 },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 30,
    color: colors.textPrimary,
  },
  sub: { marginTop: 8, fontSize: 14, color: colors.textSecondary },
  otpRow: { marginTop: 32, flexDirection: 'row', gap: 8 },
  otpCell: {
    flex: 1,
    height: 56,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    textAlign: 'center',
    fontFamily: fonts.monoSemiBold,
    fontSize: 24,
    color: colors.textPrimary,
  },
  resend: {
    marginTop: 24,
    textAlign: 'center',
    fontSize: 13,
    color: colors.textSecondary,
  },
  resendLink: { textDecorationLine: 'underline', color: colors.textSecondary },
  verifyCta: { marginTop: spacing.lg },
}));
