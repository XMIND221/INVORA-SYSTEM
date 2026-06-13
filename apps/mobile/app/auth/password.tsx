import { Link, useLocalSearchParams } from 'expo-router';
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
import { signInWithEmail } from '@/services/auth.service';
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

export default function AuthPasswordScreen() {
  const params = useLocalSearchParams<{
    intent?: string;
    role?: string;
    redirect?: string;
  }>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    if (!envOk()) {
      setError('Supabase non configuré. Sur le PC : npm run mobile:sync-env puis relancez Expo.');
      return;
    }
    if (!email.trim() || !password) {
      setError('Email et mot de passe requis.');
      return;
    }
    setBusy(true);
    try {
      setPendingAuthChannel('password');
      const { data, error: authError } = await signInWithEmail(email, password);
      if (authError) {
        setError(authError.message);
        return;
      }
      if (!data.session) {
        setError('Connexion refusée — vérifiez email / mot de passe.');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur réseau — vérifiez Wi‑Fi.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      eyebrow="INVORA"
      title="Mot de passe"
      description="Option avancée — la connexion par code est recommandée."
      keyboard
      scroll
    >
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor={colors.mutedForeground}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Mot de passe"
        placeholderTextColor={colors.mutedForeground}
        secureTextEntry
        autoComplete="password"
        value={password}
        onChangeText={setPassword}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PressableClean style={styles.btn} onPress={() => void onSubmit()} disabled={busy} pressedOpacity={0.88}>
        {busy ? (
          <ActivityIndicator color={colors.primaryForeground} />
        ) : (
          <Text style={styles.btnText}>Se connecter</Text>
        )}
      </PressableClean>
      <View style={styles.footer}>
        <Link href={enterHref as never} asChild>
          <PressableClean pressedOpacity={0.75}>
            <Text style={styles.link}>Connexion par code</Text>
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
