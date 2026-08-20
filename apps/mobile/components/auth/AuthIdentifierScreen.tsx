import { useRouter, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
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
  const [remember, setRemember] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const isSignup = mode === 'signup';
  const title = isSignup ? "S'inscrire" : "S'identifier";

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

  async function onSubmit() {
    setFormError(null);
    if (!email.trim() || !password.trim()) {
      notify('Champs requis', 'Email et mot de passe sont obligatoires.');
      return;
    }
    if (!acceptedTerms) {
      notify('Conditions', 'Cochez « Accepter Politique de confidentialité et Accord utilisateur » pour continuer.');
      return;
    }

    setBusy(true);
    try {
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
          notify('Inscription', 'Ce compte existe déjà. Connectez-vous avec votre mot de passe.');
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
    } finally {
      setBusy(false);
    }
  }

  async function onOtpLink() {
    const parsed = parseAuthIdentifier(email);
    if (!parsed) {
      notify('Email', 'Entrez une adresse email valide pour recevoir le code.');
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
              ? 'Créez votre compte organisateur INVORA.'
              : 'Accédez à votre espace INVORA.'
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

        <View style={styles.field}>
          <View style={styles.fieldRow}>
            <Text style={styles.fieldValue}>Sénégal</Text>
            <View style={styles.recommended}>
              <Text style={styles.recommendedTxt}>Recommandé</Text>
            </View>
            <InvoraIcon name="compass" size={18} color={colors.textMuted} />
          </View>
        </View>

        <View style={styles.field}>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            placeholder="Email"
            placeholderTextColor={colors.textMuted}
          />
          <InvoraIcon name="person" size={18} color={colors.textMuted} style={styles.fieldIcon} />
        </View>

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
          label={isSignup ? 'Créer mon compte organisateur' : 'Se connecter à mon compte'}
          onPress={() => void onSubmit()}
          disabled={busy}
          loading={busy}
          style={styles.submitBtn}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = createThemedStyles(() => ({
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
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  modeLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    color: colors.textSecondary,
  },
  modeLabelActive: {
    color: colors.textOnAccent,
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
}));
