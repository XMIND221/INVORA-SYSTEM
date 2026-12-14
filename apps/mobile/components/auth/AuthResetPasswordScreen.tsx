import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Alert, Platform, Pressable, Text, View } from 'react-native';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { CtaButton } from '@/components/ux/CtaButton';
import { TextField } from '@/components/ux/TextField';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { finalizeAuthSession } from '@/lib/auth-session';
import { supabase } from '@/lib/supabase';
import { checkOtpRateLimit, logOtpAttempt } from '@/services/passwordless-auth.service';
import { passwordProblem } from '@/lib/password-policy';

const PAD = 24;
const MIN_PASSWORD = 8;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Step = 'email' | 'code';

/**
 * Mot de passe oublié — 2 étapes sur le même écran :
 * 1. l'e-mail du compte → Supabase envoie un code à 6 chiffres (modèle « Reset Password ») ;
 * 2. code + nouveau mot de passe → le compte est connecté avec le nouveau mot de passe.
 * Pas de création de compte : un e-mail inconnu reçoit simplement… rien (message neutre).
 */
export function AuthResetPasswordScreen() {
  useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{ email?: string }>();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState(typeof params.email === 'string' ? params.email : '');
  const [code, setCode] = useState('');
  const [pwd, setPwd] = useState('');
  const [pwd2, setPwd2] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  /** Code déjà validé (session ouverte) : on ne le redemande pas si l'enregistrement échoue. */
  const [verified, setVerified] = useState(false);

  const cleanEmail = email.trim().toLowerCase();

  function notify(title: string, message: string) {
    setError(message);
    if (Platform.OS === 'web') return;
    Alert.alert(title, message);
  }

  async function sendCode() {
    setError(null);
    setInfo(null);
    if (!EMAIL_RE.test(cleanEmail)) {
      notify('E-mail', 'Entrez l’adresse e-mail de votre compte.');
      return;
    }
    setBusy(true);
    try {
      const allowed = await checkOtpRateLimit(cleanEmail, 'email');
      if (!allowed) {
        notify('Trop de tentatives', 'Réessayez dans une heure.');
        return;
      }
      const { error: err } = await supabase.auth.resetPasswordForEmail(cleanEmail);
      await logOtpAttempt({
        identifier: cleanEmail,
        channel: 'email',
        attemptKind: err ? 'fail' : 'send',
        success: !err,
      });
      if (err) {
        notify('Envoi impossible', 'Le code n’a pas pu être envoyé. Réessayez dans quelques minutes.');
        return;
      }
      setStep('code');
      setInfo(
        `Si un compte existe pour ${cleanEmail}, un code à 6 chiffres vient d’y être envoyé. Pensez à regarder dans les courriers indésirables.`,
      );
    } finally {
      setBusy(false);
    }
  }

  async function confirmReset() {
    setError(null);
    const token = code.replace(/\D/g, '');
    if (!verified && token.length !== 6) {
      notify('Code', 'Le code reçu par e-mail contient 6 chiffres.');
      return;
    }
    const problem = passwordProblem(pwd);
    if (problem) {
      notify('Mot de passe', problem);
      return;
    }
    if (pwd !== pwd2) {
      notify('Mot de passe', 'Les deux mots de passe ne sont pas identiques.');
      return;
    }
    setBusy(true);
    try {
      if (!verified) {
        const { error: vErr } = await supabase.auth.verifyOtp({
          email: cleanEmail,
          token,
          type: 'recovery',
        });
        if (vErr) {
          await logOtpAttempt({ identifier: cleanEmail, channel: 'email', attemptKind: 'fail' });
          notify('Code', 'Code invalide ou expiré. Demandez un nouveau code.');
          return;
        }
        setVerified(true);
        await logOtpAttempt({
          identifier: cleanEmail,
          channel: 'email',
          attemptKind: 'verify',
          success: true,
        });
      }
      const { data, error: uErr } = await supabase.auth.updateUser({ password: pwd });
      if (uErr) {
        notify(
          'Mot de passe',
          /same|different/i.test(uErr.message)
            ? 'Choisissez un mot de passe différent de l’ancien.'
            : 'Le nouveau mot de passe n’a pas pu être enregistré. Réessayez.',
        );
        return;
      }
      await finalizeAuthSession(data.user, 'password', queryClient);
      router.replace('/(tabs)/accueil' as never);
    } finally {
      setBusy(false);
    }
  }

  return (
    <MobileShell bg="hero" header={<ScreenHeader back="/auth/enter" />}>
      <View style={styles.wrap}>
        <Text style={styles.title}>Mot de passe oublié</Text>
        <Text style={styles.sub}>
          {step === 'email'
            ? 'Entrez l’e-mail de votre compte. Nous vous envoyons un code pour choisir un nouveau mot de passe.'
            : 'Entrez le code reçu par e-mail, puis votre nouveau mot de passe.'}
        </Text>

        <TextField
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="vous@exemple.com"
          editable={step === 'email'}
          containerStyle={styles.gap}
        />

        {step === 'code' ? (
          <>
            {info ? <Text style={styles.info}>{info}</Text> : null}
            <TextField
              label="Code à 6 chiffres"
              value={code}
              onChangeText={(v) => {
                setCode(v.replace(/\D/g, '').slice(0, 6));
              }}
              keyboardType="number-pad"
              placeholder="123456"
              containerStyle={styles.gap}
            />
            <TextField
              label="Nouveau mot de passe"
              value={pwd}
              onChangeText={setPwd}
              secureTextEntry
              autoCapitalize="none"
              placeholder={`${String(MIN_PASSWORD)} caractères minimum`}
              containerStyle={styles.gap}
            />
            <TextField
              label="Confirmer le mot de passe"
              value={pwd2}
              onChangeText={setPwd2}
              secureTextEntry
              autoCapitalize="none"
              placeholder="Retapez le mot de passe"
              containerStyle={styles.gap}
            />
          </>
        ) : null}

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <CtaButton
          label={step === 'email' ? 'Recevoir le code' : 'Enregistrer et me connecter'}
          loading={busy}
          disabled={busy}
          onPress={() => void (step === 'email' ? sendCode() : confirmReset())}
          style={styles.cta}
        />

        {step === 'code' ? (
          <View style={styles.links}>
            <Pressable onPress={() => void sendCode()} hitSlop={8} disabled={busy}>
              <Text style={styles.link}>Renvoyer le code</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setStep('email');
                setCode('');
                setError(null);
                setInfo(null);
              }}
              hitSlop={8}
            >
              <Text style={styles.link}>Changer d’e-mail</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable onPress={() => router.replace('/auth/enter' as never)} style={styles.back} hitSlop={8}>
            <Text style={styles.link}>Retour à la connexion</Text>
          </Pressable>
        )}
      </View>
    </MobileShell>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { paddingHorizontal: PAD, paddingTop: 24, paddingBottom: 40 },
  title: { fontFamily: fonts.displaySemiBold, fontSize: 30, color: colors.textPrimary },
  sub: { marginTop: 8, fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  gap: { marginTop: spacing.md },
  info: { marginTop: spacing.md, fontSize: 13, lineHeight: 19, color: colors.textSecondary },
  error: { marginTop: spacing.md, fontSize: 13, color: colors.error },
  cta: { marginTop: 28 },
  links: { marginTop: 20, flexDirection: 'row', justifyContent: 'space-between' },
  back: { marginTop: 20, alignItems: 'center' },
  link: { fontSize: 13, color: colors.textSecondary, textDecorationLine: 'underline' },
}));
