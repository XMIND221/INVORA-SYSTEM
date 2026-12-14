import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { showEstablishmentSurfaces } from '@/lib/invora-v1';
import { InvoraAccueilAnimation } from '@/components/landing/InvoraAccueilAnimation';
import { fonts, spacing } from '@/constants/theme';

/*
 * Accueil avant connexion : l'animation officielle occupe l'écran, les actions
 * restent natives. Boutons mats, sans reflet ni effet métal :
 * Inscription (plein lavande), Connexion (contour), « J’ai reçu un lien » (lien).
 */
const NUIT = '#0B0E14';
const LAVANDE_PALE = '#E9E3F7';
const LAVANDE = '#DCD3FA';
const ENCRE = '#12151B';

export function AppLandingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={[styles.stage, { paddingTop: insets.top }]}>
        <InvoraAccueilAnimation />
      </View>

      <View style={[styles.actions, { paddingBottom: Math.max(insets.bottom, spacing.md) + spacing.sm }]}>
        <PressableClean
          style={styles.primaryBtn}
          onPress={() => router.push('/auth/enter?mode=signup' as never)}
          pressedOpacity={0.9}
          accessibilityRole="button"
        >
          <Text style={styles.primaryLabel}>Inscription</Text>
        </PressableClean>

        <PressableClean
          style={styles.secondaryBtn}
          onPress={() => router.push('/auth/enter' as never)}
          pressedOpacity={0.85}
          accessibilityRole="button"
        >
          <Text style={styles.secondaryLabel}>Connexion</Text>
        </PressableClean>

        <View style={styles.links}>
          <PressableClean
            onPress={() => router.push('/public/claim' as never)}
            pressedOpacity={0.75}
            accessibilityRole="link"
          >
            <Text style={styles.link}>J’ai reçu un lien</Text>
          </PressableClean>
          {showEstablishmentSurfaces() ? (
            <>
              <Text style={styles.dot}>·</Text>
              <PressableClean
                onPress={() => router.push('/(tabs)/explorer' as never)}
                pressedOpacity={0.75}
                accessibilityRole="link"
              >
                <Text style={styles.link}>Explorer les lieux</Text>
              </PressableClean>
            </>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: NUIT },
  stage: { flex: 1 },
  actions: {
    paddingHorizontal: 22,
    paddingTop: spacing.xs,
    gap: 11,
    backgroundColor: NUIT,
  },
  primaryBtn: {
    height: 56,
    borderRadius: 16,
    backgroundColor: LAVANDE_PALE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryLabel: {
    fontFamily: fonts.sansBold,
    fontSize: 16,
    color: ENCRE,
    letterSpacing: 0.3,
  },
  secondaryBtn: {
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(220,211,250,0.45)',
    backgroundColor: 'rgba(255,255,255,0.03)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryLabel: {
    fontFamily: fonts.sansBold,
    fontSize: 16,
    color: LAVANDE,
    letterSpacing: 0.3,
  },
  links: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 4,
  },
  link: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: 'rgba(220,211,250,0.85)',
    paddingVertical: 6,
  },
  dot: { color: 'rgba(220,211,250,0.4)', fontSize: 14 },
});
