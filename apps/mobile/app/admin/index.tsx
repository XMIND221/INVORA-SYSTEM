import { useEffect, useMemo, useState } from 'react';
import { Linking, Platform, StyleSheet, Text, View } from 'react-native';
import { usePathname } from 'expo-router';
import { PressableClean } from '@/components/PressableClean';
import { env } from '@/lib/env';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/**
 * Pont Expo → back-office web (Vite Admin uniquement).
 * Nécessite EXPO_PUBLIC_APP_URL (en DEV : localhost:8080 via lib/env).
 */
export default function AdminBridgeScreen() {
  useTheme();
  const pathname = usePathname();
  const [openError, setOpenError] = useState<string | null>(null);

  const target = useMemo(() => {
    const base = env.appUrl.replace(/\/$/, '');
    if (!base) return null;
    const suffix = pathname.startsWith('/admin') ? pathname : '/admin';
    return `${base}${suffix.startsWith('/admin/login') ? suffix : suffix === '/admin' ? '/admin/login' : suffix}`;
  }, [pathname]);

  useEffect(() => {
    if (!target) return;
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.location.replace(target);
      return;
    }
    void Linking.openURL(target).catch(() => {
      setOpenError('Impossible d’ouvrir le navigateur. Copiez l’URL ci-dessous.');
    });
  }, [target]);

  if (!target) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.eyebrow}>INVORA</Text>
        <Text style={styles.title}>Administration</Text>
        <Text style={styles.body}>
          Configurez EXPO_PUBLIC_APP_URL (URL du serveur Vite Admin, ex. http://127.0.0.1:8080 en
          DEV) pour ouvrir le back-office. L’Admin n’est pas dans Expo.
        </Text>
        <Text style={styles.hint}>Puis lancez à la racine : npm run dev</Text>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.eyebrow}>INVORA</Text>
      <Text style={styles.title}>Administration</Text>
      <Text style={styles.body}>
        L’espace Admin tourne sur Vite (src/), pas sur l’app utilisateur Expo. Ouverture de :
      </Text>
      <Text style={styles.url} selectable>
        {target}
      </Text>
      {openError ? <Text style={styles.error}>{openError}</Text> : null}
      <PressableClean
        style={styles.cta}
        onPress={() => void Linking.openURL(target).catch(() => setOpenError('Ouverture échouée'))}
        pressedOpacity={0.9}
      >
        <Text style={styles.ctaTxt}>Ouvrir l’admin</Text>
      </PressableClean>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    backgroundColor: colors.background,
  },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.gold,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 28,
    color: colors.foreground,
  },
  body: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.mutedForeground,
  },
  url: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.goldSoft,
    marginVertical: spacing.xs,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: colors.mutedForeground,
  },
  error: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.danger,
  },
  cta: {
    marginTop: spacing.md,
    alignSelf: 'flex-start',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.foreground,
  },
  ctaTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.background,
  },
}));
