import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { FadeInView } from '@/components/public/landing/FadeInView';
import { CtaButton } from '@/components/ux/CtaButton';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  greeting: string;
  onCreate: () => void;
  creating?: boolean;
};

export function HomeMotherCardOnboarding({ greeting, onCreate, creating }: Props) {
  useTheme();
  return (
    <View style={styles.wrap}>
      <FadeInView>
        <Text style={styles.greeting}>{greeting}</Text>
        <Text style={styles.heroTitle}>Bienvenue{'\n'}sur INVORA</Text>
      </FadeInView>

      <FadeInView delay={80}>
        <View style={styles.cardMock}>
          <LinearGradient colors={['#1A1028', '#0C0A09', '#D4AF3722']} style={styles.cardGrad}>
            <View style={styles.accentBar} />
            <Text style={styles.cardEyebrow}>MOTHER CARD</Text>
            <Text style={styles.cardTitle}>Titre de votre événement</Text>
            <Text style={styles.cardMeta}>Votre événement · Hub · accès · revenus</Text>
          </LinearGradient>
        </View>
      </FadeInView>

      <FadeInView delay={160}>
        <CtaButton
          label="Créer ma première Mother Card"
          onPress={onCreate}
          loading={creating}
          style={{ marginTop: spacing.lg }}
        />
      </FadeInView>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { paddingTop: spacing.xs, flex: 1, justifyContent: 'center' },
  greeting: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.mutedForeground,
    marginBottom: spacing.xs,
  },
  heroTitle: {
    fontFamily: fonts.serif,
    fontSize: 34,
    lineHeight: 40,
    color: colors.foreground,
    marginBottom: spacing.lg,
  },
  cardMock: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardGrad: { height: 180, padding: spacing.lg, justifyContent: 'flex-end' },
  accentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#D4AF37',
  },
  cardEyebrow: {
    fontSize: 9,
    letterSpacing: 2,
    color: '#D4AF37',
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.xs,
  },
  cardTitle: { fontFamily: fonts.serif, fontSize: 26, color: '#FFF', lineHeight: 32 },
  cardMeta: { marginTop: spacing.xs, fontFamily: fonts.sans, fontSize: 12, color: 'rgba(255,255,255,0.65)' },
}));
