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
import { parseAuthIdentifier, sendOtp } from '@/services/auth.service';
import { setPendingAuthChannel } from '@/lib/auth-channel';
import { env } from '@/lib/env';
import { savePostAuthParams } from '@/lib/post-auth-route';
import { colors, fonts, radius, spacing } from '@/constants/theme';

function envOk(): boolean {
  return (
    !!env.supabaseUrl &&
    !!env.supabaseAnonKey &&
    !env.supabaseAnonKey.includes('your-publishable') &&
    !env.supabaseAnonKey.includes('your-anon')
  );
}

export default function AuthEnterScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    intent?: string;
    role?: string;
    redirect?: string;
  }>();
  const [identifier, setIdentifier] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void savePostAuthParams({
      intent: typeof params.intent === 'string' ? params.intent : undefined,
      role: typeof params.role === 'string' ? params.role : undefined,
      redirect: typeof params.redirect === 'string' ? params.redirect : undefined,
    });
  }, [params.intent, params.role, params.redirect]);

  const queryString = useMemo(() => {
    const q = new URLSearchParams();
    if (typeof params.intent === 'string') q.set('intent', params.intent);
    if (typeof params.role === 'string') q.set('role', params.role);
    if (typeof params.redirect === 'string') q.set('redirect', params.redirect);
    return q.toString();
  }, [params.intent, params.role, params.redirect]);

  const passwordHref = queryString ? `/auth/password?${queryString}` : '/auth/password';

  async function onSubmit() {
    setError(null);
    if (!envOk()) {
      setError('Supabase non configuré. Sur le PC : npm run mobile:sync-env puis relancez Expo.');
      return;
    }

    const parsed = parseAuthIdentifier(identifier);
    if (!parsed) {
      setError('Entrez un email ou un numéro de téléphone valide.');
      return;
    }

    setBusy(true);
    try {
      const { error: sendError } = await sendOtp(parsed);
      if (sendError) {
        setError(sendError);
        return;
      }

      setPendingAuthChannel(parsed.channel);
      const verifyQs = new URLSearchParams({
        kind: parsed.kind,
        identifier: parsed.identifier,
        channel: parsed.channel,
        ...(queryString ? Object.fromEntries(new URLSearchParams(queryString)) : {}),
      });
      router.push(`/auth/verify?${verifyQs.toString()}` as never);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur réseau — vérifiez Wi‑Fi.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      eyebrow="INVORA"
      title="Connexion rapide"
      description="Email ou téléphone — un code suffit. Compte créé automatiquement si besoin."
      keyboard
      scroll
    >
      {!envOk() ? (
        <Text style={styles.warn}>
          Clés Supabase manquantes dans apps/mobile/.env — lancez npm run mobile:sync-env sur le PC.
        </Text>
      ) : null}
      <TextInput
        style={styles.input}
        placeholder="Email ou téléphone"
        placeholderTextColor={colors.mutedForeground}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        value={identifier}
        onChangeText={setIdentifier}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PressableClean style={styles.btn} onPress={() => void onSubmit()} disabled={busy} pressedOpacity={0.88}>
        {busy ? (
          <ActivityIndicator color={colors.primaryForeground} />
        ) : (
          <Text style={styles.btnText}>Recevoir mon code</Text>
        )}
      </PressableClean>
      <Text style={styles.hint}>Objectif : moins de 15 secondes.</Text>
      <View style={styles.footer}>
        <Link href={passwordHref as never} asChild>
          <PressableClean pressedOpacity={0.75}>
            <Text style={styles.link}>Mot de passe (option avancée)</Text>
          </PressableClean>
        </Link>
      </View>
      <View style={styles.footer}>
        <Link href="/public" asChild>
          <PressableClean pressedOpacity={0.75}>
            <Text style={styles.link}>Retour à l'accueil</Text>
          </PressableClean>
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  warn: {
    color: colors.warning,
    marginBottom: spacing.md,
    fontSize: 12,
    lineHeight: 18,
    fontFamily: fonts.sans,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.foreground,
    marginBottom: spacing.md,
    fontFamily: fonts.sans,
    fontSize: 15,
  },
  error: {
    color: colors.destructive,
    marginBottom: spacing.sm,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fonts.sans,
  },
  hint: {
    marginTop: spacing.sm,
    textAlign: 'center',
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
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
  footer: { flexDirection: 'row', marginTop: spacing.lg, justifyContent: 'center' },
  link: { color: colors.foreground, fontFamily: fonts.sansSemiBold },
});
