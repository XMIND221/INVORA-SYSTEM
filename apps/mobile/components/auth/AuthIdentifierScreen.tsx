import { useRouter, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { InvoraPageHeader } from '@/components/ux/InvoraPageHeader';
import { finalizeAuthSession } from '@/lib/auth-session';
import { getDevOrganizerTestLogin } from '@/lib/dev-organizer-test-login';
import { setPendingAuthIdentifier } from '@/lib/auth-pending-identifier';
import { savePostAuthParams } from '@/lib/post-auth-route';
import { isExistingAccountSignup, mapAuthPasswordError } from '@/lib/auth-otp-errors';
import { markSignupTutorialPending } from '@/lib/signup-tutorial';
import { supabase } from '@/lib/supabase';
import {
  parseAuthIdentifier,
  sendOtp,
  signInWithEmail,
  signUpWithEmail,
} from '@/services/auth.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type AuthMode = 'login' | 'signup';

const REMEMBER_KEY = 'invora.auth.remember_identifier';

export function AuthIdentifierScreen() {
  useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{
    intent?: string;
    role?: string;
    redirect?: string;
    mode?: string;
  }>();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const [mode, setMode] = useState<AuthMode>(
    params.mode === 'signup' ? 'signup' : 'login',
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const testOrganizer = getDevOrganizerTestLogin();
  const isSignup = mode === 'signup';
  const title = isSignup ? "S'inscrire" : "S'identifier";
  const parsedId = useMemo(() => parseAuthIdentifier(email), [email]);
  const isPhone = parsedId?.kind === 'phone';

  useEffect(() => {
    void AsyncStorage.getItem(REMEMBER_KEY).then((saved) => {
      if (saved?.trim()) {
        setEmail(saved);
        setRemember(true);
      }
    });
  }, []);

  useEffect(() => {
    void savePostAuthParams({
      intent: typeof params.intent === 'string' ? params.intent : undefined,
      role: typeof params.role === 'string' ? params.role : undefined,
      redirect: typeof params.redirect === 'string' ? params.redirect : undefined,
    });
  }, [params.intent, params.role, params.redirect]);

  /** RN Web n'affiche souvent pas Alert.alert — message inline + fallback navigateur. */
  function notify(title: string, message: string) {
    const text = `${title} — ${message}`;
    setFormError(message);
    if (Platform.OS === 'web' && typeof globalThis.alert === 'function') {
      globalThis.alert(text);
      return;
    }
    Alert.alert(title, message);
  }

  async function finishSession(channel: 'email' | 'password') {
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      await finalizeAuthSession(data.user, channel, queryClient);
    }
  }

  async function persistRemember() {
    if (remember && email.trim()) {
      await AsyncStorage.setItem(REMEMBER_KEY, email.trim());
    } else {
      await AsyncStorage.removeItem(REMEMBER_KEY);
    }
  }

  async function startPhoneOtp() {
    if (!parsedId || parsedId.kind !== 'phone') {
      notify('Numéro', 'Entrez un WhatsApp au format international (+221…).');
      return;
    }
    const { error } = await sendOtp(parsedId);
    if (error) {
      notify('Code', error);
      return;
    }
    setPendingAuthIdentifier(parsedId.kind, parsedId.identifier);
    router.push('/auth/verify');
  }

  async function onSubmit() {
    setFormError(null);
    if (!email.trim()) {
      notify('Champs requis', 'Email ou WhatsApp (+221) est obligatoire.');
      return;
    }
    if (!isPhone && !password.trim()) {
      notify('Champs requis', 'Le mot de passe est obligatoire pour un email.');
      return;
    }
    if (!acceptedTerms) {
      notify('Conditions', 'Cochez « Accepter Politique de confidentialité et Accord utilisateur » pour continuer.');
      return;
    }

    setBusy(true);
    try {
      await persistRemember();
      if (isPhone) {
        await startPhoneOtp();
        return;
      }
      if (isSignup) {
        const { data, error } = await signUpWithEmail(email, password, {
          // Valeur réelle de l'enum public.user_role côté backend (français) —
          // 'organizer' (anglais) faisait échouer handle_new_user() au cast
          // ::public.user_role, donc systématiquement toute inscription.
          primary_role: 'organisateur',
        });
        if (error) {
          notify('Inscription', mapAuthPasswordError(error.message));
          return;
        }
        await markSignupTutorialPending();
        if (data.session?.user) {
          await finishSession('password');
          return;
        }
        if (
          isExistingAccountSignup({
            hasSession: false,
            identityCount: data.user?.identities?.length ?? 0,
          })
        ) {
          notify(
            'Inscription',
            'Connexion impossible pour le moment. Si vous avez déjà un compte, connectez-vous.',
          );
          setMode('login');
          return;
        }

        const signed = await signInWithEmail(email, password);
        if (signed.data.user && !signed.error) {
          await finishSession('password');
          return;
        }
        notify(
          'Inscription',
          signed.error
            ? mapAuthPasswordError(signed.error.message)
            : 'Compte créé. Connectez-vous avec le même mot de passe — aucun mail n’est requis.',
        );
        setMode('login');
        return;
      }

      const { data, error } = await signInWithEmail(email, password);
      if (error) {
        notify('Connexion', mapAuthPasswordError(error.message));
        return;
      }
      if (data.user) {
        await finishSession('password');
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Erreur réseau';
      notify(isSignup ? 'Inscription' : 'Connexion', mapAuthPasswordError(msg));
    } finally {
      setBusy(false);
    }
  }

  async function onTestOrganizer() {
    if (!testOrganizer) return;
    setFormError(null);
    setMode('login');
    setEmail(testOrganizer.email);
    setAcceptedTerms(true);
    setRemember(true);
    setBusy(true);
    try {
      await AsyncStorage.setItem(REMEMBER_KEY, testOrganizer.email);
      const { data, error } = await signInWithEmail(testOrganizer.email, testOrganizer.password);
      if (error) {
        notify('Connexion test', mapAuthPasswordError(error.message));
        return;
      }
      if (data.user) {
        await finishSession('password');
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Erreur réseau';
      notify('Connexion test', mapAuthPasswordError(msg));
    } finally {
      setBusy(false);
    }
  }

  async function onOtpLink() {
    const parsed = parseAuthIdentifier(email);
    if (!parsed) {
      notify('Identifiant', 'Entrez un email ou un WhatsApp (+221…) pour recevoir le code.');
      return;
    }
    setBusy(true);
    try {
      const { error } = await sendOtp(parsed);
      if (error) {
        notify('Code', error);
        return;
      }
      setPendingAuthIdentifier(parsed.kind, parsed.identifier);
      router.push('/auth/verify');
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <PressableClean
          style={styles.backBtn}
          onPress={() => router.replace('/' as never)}
          pressedOpacity={0.85}
        >
          <InvoraIcon name="chevron-back" size={18} color={colors.textPrimary} />
        </PressableClean>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.body,
          { paddingBottom: Math.max(insets.bottom, spacing.lg) + spacing.xl },
        ]}
      >
        <InvoraPageHeader
          size="hero"
          monoEyebrow
          eyebrow={isSignup ? 'Inscription' : 'Connexion'}
          title={title}
          subtitle={
            isSignup
              ? 'WhatsApp ou email — pour envoyer vos invitations.'
              : 'WhatsApp ou email pour retrouver votre espace.'
          }
        />

        <View style={styles.modeRow}>
          <PressableClean
            style={[styles.modeChip, mode === 'login' && styles.modeChipActive]}
            onPress={() => setMode('login')}
            pressedOpacity={0.9}
          >
            <Text style={[styles.modeLabel, mode === 'login' && styles.modeLabelActive]}>
              Connexion
            </Text>
          </PressableClean>
          <PressableClean
            style={[styles.modeChip, mode === 'signup' && styles.modeChipActive]}
            onPress={() => setMode('signup')}
            pressedOpacity={0.9}
          >
            <Text style={[styles.modeLabel, mode === 'signup' && styles.modeLabelActive]}>
              Inscription
            </Text>
          </PressableClean>
        </View>

        <Text style={styles.snHint}>Sénégal · WhatsApp au format +221 77 123 45 67</Text>

        <View style={styles.field}>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            keyboardType={isPhone || /^\+?\d/.test(email) ? 'phone-pad' : 'email-address'}
            autoCapitalize="none"
            autoComplete={isPhone ? 'tel' : 'email'}
            placeholder="WhatsApp (+221…) ou email"
            placeholderTextColor={colors.textMuted}
          />
          <InvoraIcon name="person" size={18} color={colors.textMuted} style={styles.fieldIcon} />
        </View>

        {!isPhone ? (
        <View style={styles.field}>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoComplete={isSignup ? 'password-new' : 'password'}
            placeholder="Mot de passe"
            placeholderTextColor={colors.textMuted}
          />
          <Pressable
            onPress={() => setShowPassword((v) => !v)}
            style={styles.fieldIconHit}
            hitSlop={8}
          >
            <InvoraIcon name="eye" size={18} color={colors.textMuted} />
          </Pressable>
        </View>
        ) : null}
        {!isPhone && !isSignup ? (
          <Pressable
            onPress={() => {
              const q = email.trim() ? `?email=${encodeURIComponent(email.trim())}` : '';
              router.push(`/auth/reset${q}` as never);
            }}
            style={styles.forgotLink}
            hitSlop={8}
            accessibilityRole="link"
          >
            <Text style={styles.forgotText}>Mot de passe oublié ?</Text>
          </Pressable>
        ) : null}
        {isPhone ? (
          <Text style={styles.snHint}>Un code arrive par SMS sur ce numéro. WhatsApp sert à envoyer les invitations.</Text>
        ) : null}

        <View style={styles.optionsRow}>
          <Pressable style={styles.checkRow} onPress={() => setRemember((v) => !v)}>
            <View style={[styles.check, remember && styles.checkOn]}>
              {remember ? (
                <InvoraIcon name="checkmark" size={12} color={colors.textOnAccent} variant="filled" />
              ) : null}
            </View>
            <Text style={styles.checkLabel}>Se souvenir de moi</Text>
          </Pressable>
          <Pressable onPress={() => void onOtpLink()} disabled={busy}>
            <Text style={styles.otpLink}>Code de vérification</Text>
          </Pressable>
        </View>

        <View style={[styles.termsRow, formError && !acceptedTerms ? styles.termsRowError : null]}>
          <Pressable
            onPress={() => {
              setAcceptedTerms((v) => !v);
              setFormError(null);
            }}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: acceptedTerms }}
          >
            <View style={[styles.checkLg, acceptedTerms && styles.checkOn]}>
              {acceptedTerms ? (
                <InvoraIcon name="checkmark" size={14} color={colors.textOnAccent} variant="filled" />
              ) : null}
            </View>
          </Pressable>
          <Text style={styles.termsText}>
            Accepter{' '}
            <Text
              style={styles.termsAccent}
              onPress={() => router.push('/legal/privacy' as never)}
            >
              Politique de confidentialité
            </Text>
            {' '}et{' '}
            <Text
              style={styles.termsAccent}
              onPress={() => router.push('/legal/terms' as never)}
            >
              Accord utilisateur
            </Text>
          </Text>
        </View>

        {formError ? <Text style={styles.formError}>{formError}</Text> : null}

        <CtaButton
          label={
            isPhone
              ? 'Recevoir le code SMS'
              : isSignup
                ? 'Créer mon compte'
                : 'Se connecter'
          }
          onPress={() => void onSubmit()}
          disabled={busy}
          loading={busy}
          style={styles.submitBtn}
        />

        {testOrganizer && !isSignup ? (
          <PressableClean
            style={styles.testBtn}
            onPress={() => void onTestOrganizer()}
            disabled={busy}
            pressedOpacity={0.88}
            accessibilityLabel="Connexion organisateur test"
          >
            <Text style={styles.testBtnLabel}>Organisateur test</Text>
          </PressableClean>
        ) : null}

        {isSignup ? (
          <Pressable onPress={() => router.push('/public/claim' as never)}>
            <Text style={styles.guestClaimLink}>
              On vous a invité ? Ouvrez le lien WhatsApp — pas besoin de compte.
            </Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = createThemedStyles(() => ({
  forgotLink: { alignSelf: 'flex-end', marginTop: 8, paddingVertical: 2 },
  forgotText: { fontSize: 13, color: colors.textSecondary, textDecorationLine: 'underline' },
  root: {
    flex: 1,
    backgroundColor: colors.bgBase,
  },
  header: {
    paddingHorizontal: spacing.lg,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  snHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  modeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  modeChip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    backgroundColor: colors.surface,
  },
  modeChipActive: {
    borderColor: colors.button,
    backgroundColor: colors.button,
  },
  modeLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    color: colors.textSecondary,
  },
  modeLabelActive: {
    color: colors.buttonText,
    fontFamily: fonts.sansSemiBold,
  },
  field: {
    position: 'relative',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    minHeight: 56,
    justifyContent: 'center',
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  fieldValue: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.textPrimary,
  },
  recommended: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSubtle,
  },
  recommendedTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    color: colors.accentText,
  },
  input: {
    paddingHorizontal: spacing.md,
    paddingRight: 44,
    paddingVertical: spacing.md,
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.textPrimary,
  },
  fieldIcon: {
    position: 'absolute',
    right: spacing.md,
    top: '50%',
    marginTop: -9,
  },
  fieldIconHit: {
    position: 'absolute',
    right: spacing.md,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  check: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkLg: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkOn: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  checkLabel: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
  },
  otpLink: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.accent,
    textDecorationLine: 'underline',
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  termsRowError: {
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radius.lg,
    padding: spacing.sm,
  },
  termsText: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  termsAccent: {
    color: colors.textPrimary,
    fontFamily: fonts.sansMedium,
  },
  formError: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    lineHeight: 18,
    color: colors.error,
  },
  submitBtn: {
    marginTop: spacing.md,
  },
  testBtn: {
    marginTop: spacing.sm,
    minHeight: 48,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.42)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
  },
  testBtnLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.accentText,
  },
  guestClaimLink: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
    textAlign: 'center',
    textDecorationLine: 'underline',
    marginTop: spacing.sm,
  },
}));
