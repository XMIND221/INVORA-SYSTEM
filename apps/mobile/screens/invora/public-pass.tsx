import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { GuestPassExperience } from '@/components/public/GuestPassExperience';
import { ProductErrorScreen } from '@/components/errors/ProductErrorScreen';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { productErrorFromPassLookup, type ProductErrorCode } from '@/lib/error-states';
import { fetchDigitalPass } from '@/services/digital-pass.service';
import { getGuestPassByReference } from '@/services/guest-pass-cache.service';
import type { DigitalPass } from '@/types/digital-pass';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function PublicPassScreen() {
  useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ code?: string | string[] }>();
  const raw = Array.isArray(params.code) ? params.code[0] : params.code;
  const code = (raw ?? '').trim();

  const [pass, setPass] = useState<DigitalPass | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorCode, setErrorCode] = useState<ProductErrorCode | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!code) {
      setLoading(false);
      setErrorCode('qr_invalid');
      return;
    }
    setLoading(true);
    setErrorCode(null);
    void (async () => {
      const cached = await getGuestPassByReference(code);
      if (cancelled) return;
      if (cached) {
        setPass(cached);
        setLoading(false);
        return;
      }
      try {
        const live = await fetchDigitalPass(code);
        if (cancelled) return;
        if (!live) {
          setErrorCode(productErrorFromPassLookup('not_found'));
          setPass(null);
        } else {
          setPass(live);
        }
      } catch (e) {
        if (cancelled) return;
        setErrorCode(productErrorFromPassLookup(e instanceof Error ? e.message : 'pass_fetch_failed'));
        setPass(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [code]);

  if (loading) {
    return (
      <MobileShell header={<ScreenHeader back="/(tabs)/wallet" title="Ma carte" />}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
          <Text style={styles.loadingTxt}>Chargement de votre carte…</Text>
        </View>
      </MobileShell>
    );
  }

  if (errorCode || !pass) {
    return (
      <ProductErrorScreen
        code={errorCode ?? 'qr_invalid'}
        onAction={() => router.replace('/public/passes' as never)}
        onSecondary={() => router.replace('/public/claim' as never)}
        secondaryLabel="J'ai une invitation"
      />
    );
  }

  return (
    <View style={{ flex: 1 }}>
    <GuestPassExperience
      pass={pass}
      redirectPath="/(tabs)/wallet"
      onContinueWithoutAccount={() => router.replace('/(tabs)/wallet' as never)}
    />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  loadingTxt: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.mutedForeground,
  },
}));
