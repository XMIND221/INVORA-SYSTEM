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
} from 'react-native';
import { AuthIdentifierScreen } from '@/components/auth/AuthIdentifierScreen';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { CtaButton } from '@/components/ux/CtaButton';
import { TextField } from '@/components/ux/TextField';
import {
  consumePendingAuthIdentifier,
  peekPendingAuthIdentifier,
  restorePendingAuthIdentifier,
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
  const [pending, setPending] = useState(() => peekPendingAuthIdentifier());
  const identifier = String(params.email ?? pending.identifier ?? '');
  const kind = pending.kind;
  const isSignup = pending.purpose === 'signup';

  // Application fermée puis rouverte sur cet écran : on reprend l'email gardé sur le téléphone.
  useEffect(() => {
    if (pending.identifier) return;
    void restorePendingAuthIdentifier().then((saved) => {
      if (saved) setPending(saved);
    });
  }, [pending.identifier]);
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [secs, setSecs] = useState(45);
  const [busy, setBusy] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);
  const refs = useRef<(React.ComponentRef<typeof TextInput> | null)[]>([]);

  useEffect(() => {
    if (identifier) setPendingAuthIdentifier(kind, identifier, pending.purpose);
  }, [identifier, kind, pending.purpose]);

  useEffect(() => {
    if (secs <= 0) return;
    const t = setTimeout(() => setSecs((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secs]);

  const filled = code.join('').length === 6;

  function updateDigit(i: number, v: string) {
    const digits = v.replace(/\D/g, '');
    if (!digits) {
      const next = [...code];
      next[i] = '';
      setCode(next);
      return;
    }
    const next = [...code];
    const chunk = digits.slice(0, 6 - i);
    for (let n = 0; n < chunk.length; n += 1) next[i + n] = chunk[n];
    setCode(next);
    setCodeError(null);
    const focusAt = Math.min(i + chunk.length, 5);
    refs.current[focusAt]?.focus();
  }

  async function onValidate() {
    if (!identifier) {
      setCodeError('Retournez à l’écran précédent et saisissez votre email ou votre numéro.');
      router.replace('/auth/enter');
      return;
    }
    setBusy(true);
    setCodeError(null);
    try {
      const { session, error } = await verifyOtp({
        kind,
        identifier,
        token: code.join(''),
      });
      if (error || !session) {
        setCodeError(error ?? 'Code invalide ou expiré.');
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
        // Inscription : l'email est confirmé, on choisit maintenant le mot de passe.
        if (data.user.user_metadata?.password_set === false) {
          router.replace('/auth/create-password' as never);
        }
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <MobileShell bg="hero" header={<ScreenHeader back="/auth/enter" />}>
      <View style={styles.verify}>
        <Text style={styles.title}>{isSignup ? 'Confirmez votre email' : 'Entrez votre code'}</Text>
        <Text style={styles.sub}>
          {kind === 'email'
            ? `Code à 6 chiffres envoyé à ${identifier || 'votre adresse'}. Il est valable 10 minutes. Pensez aux courriers indésirables.`
            : `Code à 6 chiffres envoyé sur WhatsApp au ${identifier || 'votre numéro'}. Il est valable 10 minutes.`}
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
              maxLength={i === 0 ? 6 : 1}
              textContentType={i === 0 ? 'oneTimeCode' : 'none'}
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              onChangeText={(v) => updateDigit(i, v)}
              onKeyPress={({ nativeEvent }) => {
                if (nativeEvent.key === 'Backspace' && !code[i] && i > 0) {
                  refs.current[i - 1]?.focus();
                }
              }}
            />
          ))}
        </View>
        {codeError ? <Text style={styles.codeError}>{codeError}</Text> : null}
        <Text style={styles.resend}>
          {secs > 0 ? (
            `Renvoyer dans ${secs}s`
          ) : (
            <Pressable
              onPress={() => {
                const parsed = parseAuthIdentifier(identifier);
                if (!parsed) return;
                const resend = kind === 'phone' || !isSignup
                  ? sendOtp(parsed)
                  : supabase.auth
                      .resend({ type: 'signup', email: identifier })
                      .then(({ error }) => ({ error: error ? 'Envoi impossible pour le moment. Réessayez dans une minute.' : null }));
                void resend.then(({ error }) => {
                  if (error) setCodeError(error);
                  else {
                    setCodeError(null);
                    setSecs(45);
                  }
                });
              }}
            >
              <Text style={styles.resendLink}>Renvoyer le code</Text>
            </Pressable>
          )}
        </Text>
        <CtaButton
          label={isSignup ? 'Confirmer' : 'Valider'}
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
  codeError: {
    marginTop: 16,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
    color: colors.danger,
  },
  otpCell: {
    flex: 1,
    minWidth: 0,
    width: 0,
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
