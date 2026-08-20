import { useRouter } from 'expo-router';
import { Text, View, StyleSheet } from 'react-native';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { CtaButton } from '@/components/ux/CtaButton';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export default function CreditPurchaseCancelScreen() {
  useTheme();
  const router = useRouter();

  return (
    <MobileShell
      header={
        <ScreenHeader back="/(tabs)/compte/credits" eyebrow="Crédits" title="Paiement annulé" />
      }
    >
      <View style={styles.wrap}>
        <SectionEyebrow>Checkout</SectionEyebrow>
        <Text style={styles.title}>Paiement annulé</Text>
        <Text style={styles.body}>
          Aucun débit n’a été effectué. Vous pouvez réessayer quand vous le souhaitez.
        </Text>
        <CtaButton
          label="Retour aux crédits"
          onPress={() => router.replace('/(tabs)/compte/credits' as never)}
          variant="primary"
        />
      </View>
    </MobileShell>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { padding: spacing.lg, gap: spacing.md },
  title: {
    fontFamily: fonts.serifItalic,
    fontSize: 24,
    color: colors.foreground,
  },
  body: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.mutedForeground,
    lineHeight: 22,
  },
}));
