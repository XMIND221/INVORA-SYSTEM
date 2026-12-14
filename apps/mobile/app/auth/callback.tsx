import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { useQueryClient } from '@tanstack/react-query';
import { finalizeAuthSession } from '@/lib/auth-session';
import { supabase } from '@/lib/supabase';
import { colors, fonts, spacing } from '@/constants/theme';

function callbackUrl(linked: string | null): string {
  const fromWindow = typeof window !== 'undefined' ? window.location.href : '';
  if (fromWindow.includes('access_token') || fromWindow.includes('code=')) return fromWindow;
  return linked ?? '';
}

export default function AuthCallbackScreen() {
  const router = useRouter();
  const linked = Linking.useURL();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState('Connexion avec Google…');

  useEffect(() => {
    const url = callbackUrl(linked);
    if (!url.includes('access_token') && !url.includes('code=')) return;
    let cancelled = false;
    (async () => {
      // Retour Google : on ouvre directement la session (plus de code email).
      const parts = [url.split('?')[1]?.split('#')[0] ?? '', url.split('#')[1] ?? ''];
      const p = new URLSearchParams(parts.filter(Boolean).join('&'));
      let error: unknown = null;
      if (p.get('code')) {
        ({ error } = await supabase.auth.exchangeCodeForSession(p.get('code') as string));
      } else if (p.get('access_token') && p.get('refresh_token')) {
        ({ error } = await supabase.auth.setSession({
          access_token: p.get('access_token') as string,
          refresh_token: p.get('refresh_token') as string,
        }));
      }
      if (cancelled) return;
      const { data } = await supabase.auth.getUser();
      if (error || !data.user) {
        setMessage('La connexion Google n’a pas abouti. Réessayez depuis l’écran de connexion.');
        return;
      }
      await finalizeAuthSession(data.user, 'email', queryClient);
    })();
    return () => {
      cancelled = true;
    };
  }, [linked, router, queryClient]);

  return (
    <View style={styles.wrap}>
      <ActivityIndicator color={colors.text} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.bg,
  },
  text: {
    color: colors.text,
    fontFamily: fonts.sans,
    fontSize: 16,
    textAlign: 'center',
  },
});
