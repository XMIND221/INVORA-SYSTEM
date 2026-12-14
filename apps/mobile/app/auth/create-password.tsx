import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraBrandMark } from '@/components/ux/InvoraBrandMark';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { colors, createThemedStyles, fonts, radius, spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/hooks/useTheme';
import { mapAuthPasswordError } from '@/lib/auth-otp-errors';
import { PASSWORD_MIN_LENGTH, passwordProblem } from '@/lib/password-policy';
import { clearPendingAuthIdentifier } from '@/lib/auth-pending-identifier';
import { supabase } from '@/lib/supabase';

/**
 * Dernière étape de l'inscription par email : l'adresse est confirmée par le code,
 * la personne choisit maintenant son mot de passe. Tant qu'il n'est pas créé,
 * l'application revient ici (user_metadata.password_set === false).
 */
export default function CreatePasswordScreen() {
  useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [pwd, setPwd] = useState('');
  const [pwd2, setPwd2] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rules = [
    { ok: pwd.length >= PASSWORD_MIN_LENGTH, label: `${PASSWORD_MIN_LENGTH} caractères minimum` },
    { ok: /[A-Za-zÀ-ÿ]/.test(pwd), label: 'Au moins une lettre' },
    { ok: /\d/.test(pwd), label: 'Au moins un chiffre' },
    { ok: pwd.length > 0 && pwd === pwd2, label: 'Les deux mots de passe sont identiques' },
  ];
  const allOk = rules.every((r) => r.ok);

  async function onCreate() {
    setError(null);
    const problem = passwordProblem(pwd);
    if (problem) {
      setError(problem);
      return;
    }
    if (pwd !== pwd2) {
      setError('Les deux mots de passe ne sont pas identiques.');
      return;
    }
    setBusy(true);
    try {
      const { error: upErr } = await supabase.auth.updateUser({ password: pwd, data: { password_set: true } });
      if (upErr) {
        setError(mapAuthPasswordError(upErr.message));
        return;
      }
      // La redirection vers l'accueil se fait d'elle-même (PostLoginRedirect).
      await supabase.auth.refreshSession();
    } finally {
      setBusy(false);
    }
  }

  async function onOtherEmail() {
    clearPendingAuthIdentifier();
    await supabase.auth.signOut();
    router.replace('/auth/enter?mode=signup' as never);
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.body,
          { paddingTop: insets.top + spacing.xl, paddingBottom: Math.max(insets.bottom, spacing.lg) + spacing.xl },
        ]}
      >
        <View style={styles.mark}>
          <InvoraBrandMark variant="symbole" height={40} luminous />
        </View>
        <Text style={styles.step}>Dernière étape</Text>
        <Text style={styles.title}>Créez votre mot de passe</Text>
        <Text style={styles.sub}>
          Votre email {user?.email ? <Text style={styles.strong}>{user.email}</Text> : null} est confirmé. Choisissez
          le mot de passe qui vous servira à vous connecter.
        </Text>

        <View style={styles.field}>
          <TextInput
            style={styles.input}
            value={pwd}
            onChangeText={(v) => {
              setPwd(v);
              setError(null);
            }}
            secureTextEntry={!show}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="password-new"
            textContentType="newPassword"
            placeholder="Nouveau mot de passe"
            placeholderTextColor={colors.textMuted}
          />
          <Pressable onPress={() => setShow((v) => !v)} style={styles.eye} hitSlop={8}>
            <InvoraIcon name={show ? 'eye-off' : 'eye'} size={18} color={colors.textMuted} />
          </Pressable>
        </View>
        <View style={styles.field}>
          <TextInput
            style={styles.input}
            value={pwd2}
            onChangeText={(v) => {
              setPwd2(v);
              setError(null);
            }}
            secureTextEntry={!show}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="password-new"
            textContentType="newPassword"
            placeholder="Confirmez le mot de passe"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        <View style={styles.rules}>
          {rules.map((r) => (
            <View key={r.label} style={styles.rule}>
              <InvoraIcon
                name={r.ok ? 'checkmark' : 'ellipse'}
                size={14}
                color={r.ok ? colors.accent : colors.textMuted}
              />
              <Text style={[styles.ruleTxt, r.ok && styles.ruleOk]}>{r.label}</Text>
            </View>
          ))}
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <CtaButton
          label="Créer mon compte"
          onPress={() => void onCreate()}
          disabled={!allOk || busy}
          loading={busy}
          style={styles.cta}
        />
        <Pressable onPress={() => void onOtherEmail()} hitSlop={8} style={styles.other}>
          <Text style={styles.otherTxt}>Utiliser un autre email</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = createThemedStyles(() => ({
  root: { flex: 1, backgroundColor: colors.bgBase },
  body: { paddingHorizontal: spacing.xl, gap: spacing.md },
  mark: { alignSelf: 'flex-start' },
  step: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.accentText,
    marginTop: spacing.sm,
  },
  title: { fontFamily: fonts.display, fontSize: 30, lineHeight: 34, color: colors.textPrimary },
  sub: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 21, color: colors.textSecondary },
  strong: { fontFamily: fonts.sansSemiBold, color: colors.textPrimary },
  field: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    minHeight: 56,
    justifyContent: 'center',
  },
  input: {
    paddingHorizontal: spacing.md,
    paddingRight: 44,
    paddingVertical: spacing.md,
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.textPrimary,
  },
  eye: { position: 'absolute', right: spacing.md, top: 0, bottom: 0, justifyContent: 'center' },
  rules: { gap: 6 },
  rule: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  ruleTxt: { fontFamily: fonts.sans, fontSize: 13, color: colors.textMuted },
  ruleOk: { color: colors.textPrimary },
  error: { fontFamily: fonts.sansMedium, fontSize: 13, lineHeight: 18, color: colors.error },
  cta: { marginTop: spacing.sm },
  other: { alignSelf: 'center', paddingVertical: spacing.sm },
  otherTxt: { fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary, textDecorationLine: 'underline' },
}));
