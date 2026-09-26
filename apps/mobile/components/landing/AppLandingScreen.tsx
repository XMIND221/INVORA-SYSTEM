import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { LANDING_POSTER, LANDING_PRIMARY_GREEN } from '@/lib/landing-media';
import { fonts, radius, spacing } from '@/constants/theme';

export function AppLandingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <Image source={LANDING_POSTER} style={styles.background} resizeMode="cover" />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.15)', 'rgba(0,0,0,0.45)']}
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <View style={[styles.actions, { paddingBottom: Math.max(insets.bottom, spacing.lg) + spacing.md }]}>
        <Text style={styles.tagline}>Invitations privées · Établissements</Text>

        <PressableClean
          style={styles.primaryBtn}
          onPress={() => router.push('/auth/enter' as never)}
          pressedOpacity={0.92}
        >
          <Text style={styles.primaryLabel}>Connexion</Text>
        </PressableClean>

        <PressableClean
          style={styles.signupBtn}
          onPress={() => router.push('/auth/enter?mode=signup' as never)}
          pressedOpacity={0.92}
        >
          <Text style={styles.signupLabel}>Inscription</Text>
        </PressableClean>

        {Platform.OS === 'ios' ? (
          <BlurView intensity={42} tint="light" style={styles.guestBlur}>
            <PressableClean
              style={styles.guestBtn}
              onPress={() => router.push('/public/claim' as never)}
              pressedOpacity={0.9}
            >
              <Text style={styles.guestLabel}>J’ai reçu un lien</Text>
            </PressableClean>
          </BlurView>
        ) : (
          <PressableClean
            style={styles.guestBtnAndroid}
            onPress={() => router.push('/public/claim' as never)}
            pressedOpacity={0.9}
          >
              <Text style={styles.guestLabel}>J’ai reçu un lien</Text>
          </PressableClean>
        )}

        <PressableClean
          onPress={() => router.push('/(tabs)/explorer' as never)}
          pressedOpacity={0.85}
        >
          <Text style={styles.explorerLink}>Explorer les lieux</Text>
        </PressableClean>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  actions: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  tagline: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    lineHeight: 20,
    color: 'rgba(255,255,255,0.88)',
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  explorerLink: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: 'rgba(255,255,255,0.72)',
    textAlign: 'center',
    paddingVertical: 6,
  },
  primaryBtn: {
    backgroundColor: LANDING_PRIMARY_GREEN,
    borderRadius: radius.pill,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 17,
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  signupBtn: {
    borderRadius: radius.pill,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.55)',
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  signupLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 17,
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  guestBlur: {
    borderRadius: radius.pill,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.55)',
  },
  guestBtn: {
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  guestBtnAndroid: {
    borderRadius: radius.pill,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
  },
  guestLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 17,
    color: LANDING_PRIMARY_GREEN,
    letterSpacing: 0.2,
  },
});
