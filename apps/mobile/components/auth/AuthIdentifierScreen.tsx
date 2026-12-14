import { useRouter, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { InvoraBrandMark } from '@/components/ux/InvoraBrandMark';
import { finalizeAuthSession } from '@/lib/auth-session';
import { getDevOrganizerTestLogin } from '@/lib/dev-organizer-test-login';
import {
  clearPendingAuthIdentifier,
  restorePendingAuthIdentifier,
  setPendingAuthIdentifier,
} from '@/lib/auth-pending-identifier';
import { savePostAuthParams } from '@/lib/post-auth-route';
import { isExistingAccountSignup, mapAuthPasswordError } from '@/lib/auth-otp-errors';
import { markSignupTutorialPending } from '@/lib/signup-tutorial';
import { supabase } from '@/lib/supabase';
import { appleSignInAvailable, signInWithApple, signInWithGoogle, socialAuthAvailable } from '@/lib/social-auth';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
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
  const { isDark } = useTheme();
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
  const [phone, setPhone] = useState('');
  /** Connexion par numéro WhatsApp : repliée derrière un lien discret. */
  const [showPhoneLogin, setShowPhoneLogin] = useState(false);
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [appleOk, setAppleOk] = useState(false);
  useEffect(() => {
    void appleSignInAvailable().then(setAppleOk);
  }, []);
  const [formError, setFormError] = useState<string | null>(null);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);
  /** Email d'un compte qui existe déjà (affiché en bannière sur Connexion). */
  const [existingAccount, setExistingAccount] = useState<string | null>(null);
  /** Code envoyé il y a moins de 10 minutes mais pas encore saisi (application fermée entre-temps). */
  const [pendingCode, setPendingCode] = useState<string | null>(null);
  useEffect(() => {
    void restorePendingAuthIdentifier().then((saved) => setPendingCode(saved?.identifier ?? null));
  }, []);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const show = Keyboard.addListener(showEvent, () => setKeyboardOpen(true));
    const hide = Keyboard.addListener(hideEvent, () => setKeyboardOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const testOrganizer = getDevOrganizerTestLogin();
  const isSignup = mode === 'signup';
  const title = isSignup ? 'Créer un compte' : 'Connexion';
  const subtitle = isSignup
    ? 'Le numéro WhatsApp est obligatoire pour créer le compte.'
    : 'Heureux de vous revoir.';
  const looksLikeEmail = useMemo(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()), [email]);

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

  async function onSocial(provider: 'apple') {
    setFormError(null);
    setGoogleError(null);
    setBusy(true);
    try {
      const res = await signInWithApple();
      if (res.ok) {
        await finishSession('email');
        return;
      }
      if (!res.cancelled && res.error) setFormError(res.error);
    } finally {
      setBusy(false);
    }
  }

  /** Google connecte directement : pas de code email en plus. */
  async function onGooglePress() {
    setFormError(null);
    setGoogleError(null);
    setBusy(true);
    try {
      const res = await signInWithGoogle();
      if (res.ok) {
        await finishSession('email');
        return;
      }
      if (!res.cancelled && res.error) setGoogleError(res.error);
    } finally {
      setBusy(false);
    }
  }

  async function persistRemember() {
    if (remember && email.trim()) {
      await AsyncStorage.setItem(REMEMBER_KEY, email.trim());
    } else {
      await AsyncStorage.removeItem(REMEMBER_KEY);
    }
  }

  async function onSubmit() {
    setFormError(null);
    if (isSignup && fullName.trim().length < 2) {
      setFormError('Indiquez votre prénom et votre nom.');
      return;
    }
    if (!email.trim()) {
      setFormError('L’email est obligatoire.');
      return;
    }
    if (!looksLikeEmail) {
      setFormError('Entrez une adresse email valide (exemple : nom@gmail.com).');
      return;
    }
    if (!isSignup && !password.trim()) {
      setFormError('Le mot de passe est obligatoire.');
      return;
    }
    if (isSignup && !acceptedTerms) {
      notify('Conditions', 'Cochez « Accepter Politique de confidentialité et Accord utilisateur » pour continuer.');
      return;
    }

    setBusy(true);
    try {
      await persistRemember();
      if (isSignup) {
        // Le vrai mot de passe est choisi juste après le code (écran « Créez votre mot de passe »).
        // Ce mot de passe provisoire, aléatoire, n'est jamais montré ni envoyé.
        const provisional = `${Crypto.randomUUID()}Aa1`;
        const { data, error } = await signUpWithEmail(email, provisional, {
          full_name: fullName.trim(),
          password_set: false,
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
          setExistingAccount(email.trim());
          setMode('login');
          return;
        }

        // Un code à 6 chiffres part dans la boîte mail pour confirmer l'adresse.
        setPendingAuthIdentifier('email', email.trim(), 'signup');
        router.push('/auth/verify');
        return;
      }

      const { data, error } = await signInWithEmail(email, password);
      if (error) {
        // Compte créé mais email pas encore confirmé : on renvoie un code.
        if (/not.?confirmed/i.test(error.message)) {
          const sent = await sendOtp(
            { kind: 'email', identifier: email.trim(), channel: 'email' },
            { createUser: false },
          );
          if (!sent.error) {
            setPendingAuthIdentifier('email', email.trim());
            router.push('/auth/verify');
            return;
          }
        }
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
    if (!parsed || parsed.kind !== 'email' || !looksLikeEmail) {
      setFormError('Entrez votre email : nous vous y envoyons un code de connexion.');
      return;
    }
    if (isSignup && !acceptedTerms) {
      setFormError('Cochez « Accepter Politique de confidentialité et Accord utilisateur » pour continuer.');
      return;
    }
    setBusy(true);
    try {
      const { error } = await sendOtp(parsed, { createUser: false });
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

  async function onWhatsApp() {
    setFormError(null);
    if (isSignup && fullName.trim().length < 2) {
      setFormError('Indiquez votre prénom et votre nom.');
      return;
    }
    const parsed = parseAuthIdentifier(phone);
    if (!parsed || parsed.kind !== 'phone') {
      setFormError('Le numéro WhatsApp est obligatoire. Exemple : 77 123 45 67.');
      return;
    }
    if (isSignup && !acceptedTerms) {
      setFormError('Cochez « Accepter Politique de confidentialité et Accord utilisateur » pour continuer.');
      return;
    }
    setBusy(true);
    try {
      const { error } = await sendOtp(parsed, {
        createUser: isSignup,
        userMetadata: isSignup
          ? {
              full_name: fullName.trim(),
              primary_role: 'organisateur',
              password_set: false,
            }
          : undefined,
      });
      if (error) {
        setFormError(error);
        return;
      }
      if (isSignup) await markSignupTutorialPending();
      if (remember) await AsyncStorage.setItem(REMEMBER_KEY, parsed.identifier);
      setPendingAuthIdentifier('phone', parsed.identifier, isSignup ? 'signup' : 'login');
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
        <InvoraBrandMark variant="symbole" height={26} luminous />
      </View>

      <View
        style={[
          styles.body,
          { paddingBottom: Math.max(insets.bottom, spacing.md) },
        ]}
      >
        {keyboardOpen ? null : (
        <View style={styles.hero}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
        )}

        <View style={styles.modeRow}>
          <PressableClean
            style={[styles.modeChip, mode === 'login' && styles.modeChipActive]}
            onPress={() => {
              setMode('login');
              setFormError(null);
            }}
            pressedOpacity={0.9}
          >
            <Text style={[styles.modeLabel, mode === 'login' && styles.modeLabelActive]}>
              Connexion
            </Text>
          </PressableClean>
          <PressableClean
            style={[styles.modeChip, mode === 'signup' && styles.modeChipActive]}
            onPress={() => {
              setMode('signup');
              setFormError(null);
              setExistingAccount(null);
            }}
            pressedOpacity={0.9}
          >
            <Text style={[styles.modeLabel, mode === 'signup' && styles.modeLabelActive]}>
              Inscription
            </Text>
          </PressableClean>
        </View>

        {pendingCode ? (
          <View style={styles.existingBox}>
            <Text style={styles.existingTitle}>Un code vous attend</Text>
            <Text style={styles.existingText}>
              Nous avons envoyé un code à {pendingCode}. Saisissez-le pour continuer.
            </Text>
            <View style={styles.pendingRow}>
              <Pressable onPress={() => router.push('/auth/verify')} hitSlop={8}>
                <Text style={styles.existingLink}>Saisir le code</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  clearPendingAuthIdentifier();
                  setPendingCode(null);
                }}
                hitSlop={8}
              >
                <Text style={styles.pendingDismiss}>Recommencer</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {existingAccount && !isSignup ? (
          <View style={styles.existingBox}>
            <Text style={styles.existingTitle}>Un compte existe déjà avec cet email</Text>
            <Text style={styles.existingText}>
              {existingAccount} a déjà un compte INVORA. Connectez-vous avec votre mot de passe, avec Google ou
              Apple si vous les avez utilisés, ou recevez un code par email.
            </Text>
            <Pressable
              onPress={() => router.push(`/auth/reset?email=${encodeURIComponent(existingAccount)}` as never)}
              hitSlop={8}
            >
              <Text style={styles.existingLink}>Mot de passe oublié ?</Text>
            </Pressable>
          </View>
        ) : null}

        {socialAuthAvailable && !keyboardOpen ? (
          <View style={styles.socialBlock}>
            {appleOk ? (
              <AppleAuthentication.AppleAuthenticationButton
                buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
                buttonStyle={
                  isDark
                    ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
                    : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
                }
                cornerRadius={24}
                style={styles.appleBtn}
                onPress={() => void onSocial('apple')}
              />
            ) : null}
            <PressableClean
              style={styles.googleBtn}
              onPress={() => void onGooglePress()}
              disabled={busy}
              pressedOpacity={0.88}
              accessibilityRole="button"
              accessibilityLabel="Continuer avec Google"
            >
              <InvoraIcon name="logo-google" size={18} color={colors.textPrimary} />
              <Text style={styles.googleTxt}>{busy ? 'Ouverture…' : 'Continuer avec Google'}</Text>
            </PressableClean>
            {googleError ? <Text style={styles.formError}>{googleError}</Text> : null}
            <Text style={styles.socialLegal} numberOfLines={1} adjustsFontSizeToFit>
              Vous acceptez les{' '}
              <Text style={styles.termsAccent} onPress={() => router.push('/legal/terms' as never)}>
                Conditions
              </Text>
              {' · '}
              <Text style={styles.termsAccent} onPress={() => router.push('/legal/privacy' as never)}>
                Confidentialité
              </Text>
            </Text>
            <View style={styles.orRow}>
              <View style={styles.orLine} />
              <Text style={styles.orTxt}>{isSignup ? 'ou avec votre numéro' : 'ou avec votre email'}</Text>
              <View style={styles.orLine} />
            </View>
          </View>
        ) : null}

        {isSignup ? (
          <View style={styles.field}>
            <TextInput
              style={styles.input}
              value={fullName}
              onChangeText={setFullName}
              autoCapitalize="words"
              autoComplete="name"
              textContentType="name"
              placeholder="Prénom et nom"
              placeholderTextColor={colors.textMuted}
            />
            <InvoraIcon name="person" size={18} color={colors.textMuted} style={styles.fieldIcon} />
          </View>
        ) : null}

        {isSignup ? (
          <View style={styles.field}>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              autoComplete="tel"
              textContentType="telephoneNumber"
              placeholder="Numéro WhatsApp"
              placeholderTextColor={colors.textMuted}
            />
            <InvoraIcon name="chatbubble" size={18} color={colors.textMuted} style={styles.fieldIcon} />
          </View>
        ) : (
        <View style={styles.field}>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            placeholder="Email"
            placeholderTextColor={colors.textMuted}
          />
          <InvoraIcon name="mail" size={18} color={colors.textMuted} style={styles.fieldIcon} />
        </View>
        )}

        {!isSignup ? (
        <View style={styles.field}>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoComplete={isSignup ? 'password-new' : 'password'}
            textContentType={isSignup ? 'newPassword' : 'password'}
            placeholder="Mot de passe"
            placeholderTextColor={colors.textMuted}
          />
          <Pressable
            onPress={() => setShowPassword((v) => !v)}
            style={styles.fieldIconHit}
            hitSlop={8}
          >
            <InvoraIcon name={showPassword ? 'eye-off' : 'eye'} size={18} color={colors.textMuted} />
          </Pressable>
        </View>
        ) : (
          <Text style={styles.pwdRule}>
            Le code à 6 chiffres arrive sur WhatsApp. Exemple : 77 123 45 67.
          </Text>
        )}
        {keyboardOpen ? null : (
        <View style={styles.optionsRow}>
          <Pressable style={styles.checkRow} onPress={() => setRemember((v) => !v)}>
            <View style={[styles.check, remember && styles.checkOn]}>
              {remember ? (
                <InvoraIcon name="checkmark" size={12} color={colors.textOnAccent} variant="filled" />
              ) : null}
            </View>
            <Text style={styles.checkLabel}>Se souvenir de moi</Text>
          </Pressable>
          {!isSignup ? (
            <Pressable
              onPress={() => {
                const q = email.trim() ? `?email=${encodeURIComponent(email.trim())}` : '';
                router.push(`/auth/reset${q}` as never);
              }}
              hitSlop={8}
              accessibilityRole="link"
            >
              <Text style={styles.forgotText}>Mot de passe oublié ?</Text>
            </Pressable>
          ) : null}
        </View>
        )}

        {isSignup ? (
          <View style={[styles.termsRow, formError?.includes('Accepter') && !acceptedTerms ? styles.termsRowError : null]}>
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
        ) : null}

        {formError ? <Text style={styles.formError}>{formError}</Text> : null}

        <CtaButton
          label={isSignup ? 'Recevoir le code sur WhatsApp' : 'Se connecter'}
          onPress={() => void (isSignup ? onWhatsApp() : onSubmit())}
          disabled={busy}
          loading={busy}
          style={styles.submitBtn}
        />

        {isSignup || keyboardOpen ? null : (
          <View style={styles.altRow}>
            <Pressable onPress={() => void onOtpLink()} disabled={busy} hitSlop={8}>
              <Text style={styles.otpLink}>Recevoir un code par email</Text>
            </Pressable>
            <Pressable onPress={() => setShowPhoneLogin((v) => !v)} hitSlop={8}>
              <Text style={styles.altLink}>Avec un numéro WhatsApp</Text>
            </Pressable>
          </View>
        )}

        {isSignup || !showPhoneLogin ? null : (
          <>
            <View style={styles.field}>
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                autoComplete="tel"
                textContentType="telephoneNumber"
                placeholder="Numéro WhatsApp"
                placeholderTextColor={colors.textMuted}
              />
              <InvoraIcon name="chatbubble" size={18} color={colors.textMuted} style={styles.fieldIcon} />
            </View>
            <PressableClean
              style={styles.googleBtn}
              onPress={() => void onWhatsApp()}
              disabled={busy}
              pressedOpacity={0.88}
              accessibilityRole="button"
              accessibilityLabel="Recevoir le code sur WhatsApp"
            >
              <Text style={styles.googleTxt}>{busy ? 'Envoi…' : 'Recevoir le code sur WhatsApp'}</Text>
            </PressableClean>
          </>
        )}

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
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = createThemedStyles(() => ({
  hero: { gap: 2 },
  title: {
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 30,
    color: colors.textPrimary,
  },
  subtitle: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 19, color: colors.textSecondary },
  pwdRule: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: colors.textMuted, marginTop: -4 },
  existingBox: {
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: radius.lg,
    backgroundColor: colors.accentSubtle,
    padding: spacing.md,
    gap: 6,
  },
  existingTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  existingText: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textSecondary },
  existingLink: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.accentText,
    textDecorationLine: 'underline',
  },
  pendingRow: { flexDirection: 'row', gap: spacing.lg, alignItems: 'center' },
  pendingDismiss: { fontFamily: fonts.sans, fontSize: 13, color: colors.textMuted },
  socialLegal: {
    fontFamily: fonts.sans,
    fontSize: 11,
    lineHeight: 15,
    color: colors.textMuted,
    textAlign: 'center',
  },
  altRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  altLink: { fontFamily: fonts.sans, fontSize: 12, color: colors.textSecondary, textDecorationLine: 'underline' },
  forgotText: { fontSize: 13, color: colors.textSecondary, textDecorationLine: 'underline' },
  root: {
    flex: 1,
    backgroundColor: colors.bgBase,
    overflow: 'hidden',
  },
  header: {
    paddingHorizontal: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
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
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    gap: spacing.sm,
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
    paddingVertical: 7,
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
    minHeight: 46,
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
    paddingVertical: 12,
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
  submitBtn: {},
  socialBlock: { gap: spacing.xs },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  orLine: { flex: 1, height: 1, backgroundColor: colors.border },
  orTxt: { fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted },
  appleBtn: { width: '100%', height: 44 },
  googleBtn: {
    minHeight: 44,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  googleTxt: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  testBtn: {
    alignSelf: 'center',
    minHeight: 30,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.42)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
  },
  testBtnLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.accentText,
  },
  guestClaimLink: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
}));
