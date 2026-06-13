import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { Screen } from '@/components/Screen';
import { sendOtp, verifyOtp } from '@/services/auth.service';
import { setPendingAuthChannel } from '@/lib/auth-channel';
import type { AuthIdentifierKind, OtpChannel } from '@/services/passwordless-auth.service';
import { savePostAuthParams } from '@/lib/post-auth-route';
import { colors, fonts, radius, spacing } from '@/constants/theme';

export default function AuthVerifyScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    kind?: string;
    identifier?: string;
    channel?: string;
    intent?: string;
    role?: string;
    redirect?: string;
  }>();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [resendBusy, setResendBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const kind = (params.kind === 'phone' ? 'phone' : 'email') as AuthIdentifierKind;
  const identifier = typeof params.identifier === 'string' ? params.identifier : '';
  const channel = (params.channel === 'sms' ? 'sms' : 'email') as OtpChannel;

  useEffect(() => {
    void savePostAuthParams({
      intent: typeof params.intent === 'string' ? params.intent : undefined,
      role: typeof params.role === 'string' ? params.role : undefined,
      redirect: typeof params.redirect === 'string' ? params.redirect : undefined,
    });
  }, [params.intent, params.role, params.redirect]);

  const enterHref = useMemo(() => {
    const q = new URLSearchParams();
    if (typeof params.intent === 'string') q.set('intent', params.intent);
    if (typeof params.role === 'string') q.set('role', params.role);
    if (typeof params.redirect === 'string') q.set('redirect', params.redirect);
    const qs = q.toString();
    return qs ? `/auth/enter?${qs}` : '/auth/enter';
  }, [params.intent, params.role, params.redirect]);

  async function onSubmit() {
    setError(null);
    if (!identifier) {
      router.replace(enterHref as never);
      return;
    }
    if (code.trim().length < 4) {
      setError('Entrez le code reçu.');
      return;
    }

    setBusy(true);
    try {
      setPendingAuthChannel(channel);
      const { session, error: verifyError } = await verifyOtp({
        kind,
        identifier,
        token: code,
      });
      if (verifyError) {
        setError(verifyError);
        return;
      }
      if (!session) {
        setError('Code invalide ou expiré.');
        return;
      }
      /* PostLoginRedirect dans _layout gère la navigation */
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Vérification impossible.');
    } finally {
      setBusy(false);
    }
  }

  async function onResend() {
    if (!identifier) return;
    setResendBusy(true);
    setError(null);
    try {
      const parsed = {
        kind,
        identifier,
        channel,
      } as const;
      const { error: sendError } = await sendOtp(parsed);
      if (sendError) setError(sendError);
    } finally {
      setResendBusy(false);
    }
  }

  const masked =
    kind === 'email' && identifier.includes('@')
      ? identifier.replace(/(.{2})(.*)(@.*)/, '$1•••$3')
      : identifier.replace(/\d(?=\d{4})/g, '•');

  return (
    <Screen
      eyebrow="INVORA"
      title="Votre code"
      description={`Code envoyé à ${masked}`}
      keyboard
      scroll
    >
      <TextInput
        style={styles.input}
        placeholder="Code à 6 chiffres"
        placeholderTextColor={colors.mutedForeground}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        maxLength={8}
        value={code}
        onChangeText={setCode}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PressableClean style={styles.btn} onPress={() => void onSubmit()} disabled={busy} pressedOpacity={0.88}>
        {busy ? (
          <ActivityIndicator color={colors.primaryForeground} />
        ) : (
          <Text style={styles.btnText}>Se connecter</Text>
        )}
      </PressableClean>
      <PressableClean
        style={styles.resend}
        onPress={() => void onResend()}
        disabled={resendBusy}
        pressedOpacity={0.75}
      >
        {resendBusy ? (
          <ActivityIndicator color={colors.foreground} />
        ) : (
          <Text style={styles.resendText}>Renvoyer le code</Text>
        )}
      </PressableClean>
      <View style={styles.footer}>
        <Link href={enterHref as never} asChild>
          <PressableClean pressedOpacity={0.75}>
            <Text style={styles.link}>Changer d'email ou téléphone</Text>
          </PressableClean>
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.foreground,
    marginBottom: spacing.md,
    fontFamily: fonts.sans,
    fontSize: 22,
    letterSpacing: 6,
    textAlign: 'center',
  },
  error: {
    color: colors.destructive,
    marginBottom: spacing.sm,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fonts.sans,
  },
  btn: {
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    padding: spacing.md,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  btnText: {
    color: colors.primaryForeground,
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
  },
  resend: { marginTop: spacing.md, alignItems: 'center' },
  resendText: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.foreground },
  footer: { flexDirection: 'row', marginTop: spacing.lg, justifyContent: 'center' },
  link: { color: colors.mutedForeground, fontFamily: fonts.sans },
});
