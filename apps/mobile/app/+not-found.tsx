import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { CtaButton } from '@/components/ux/CtaButton';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/** Page introuvable — remplace l'écran « Unmatched Route » par défaut (anglais). */
export default function NotFoundScreen() {
  useTheme();
  const router = useRouter();
  return (
    <MobileShell header={<ScreenHeader back="/" title="INVORA" />}>
      <View style={styles.body}>
        <Text style={styles.title}>Page introuvable</Text>
        <Text style={styles.bodyTxt}>
          Cette page n’existe pas ou n’est plus disponible. Le lien est peut-être ancien ou incomplet.
        </Text>
        <CtaButton label="Retour à l’accueil" onPress={() => router.replace('/' as never)} />
      </View>
    </MobileShell>
  );
}

const styles = createThemedStyles(() => ({
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.md,
  },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 24,
    color: colors.textPrimary,
  },
  bodyTxt: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
  },
}));
