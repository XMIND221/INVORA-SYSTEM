import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { PublicBackLink } from '@/components/public/PublicBackLink';
import { Screen } from '@/components/Screen';
import { CtaButton } from '@/components/ux/CtaButton';
import { trackPublicAction } from '@/services/public-analytics.service';
import { colors, fonts, radius, spacing } from '@/constants/theme';

const BENEFITS = [
  'Campagnes par expérience',
  'Commissions sur INVITER et VENDRE',
  'Wallet partenaire unique',
  'Retraits en FCFA',
];

export default function PublicPartnerScreen() {
  const router = useRouter();

  return (
    <Screen title="Programme Partenaire" description="Partagez. Convertissez. Gagnez." scroll>
      <PublicBackLink />
      <View style={styles.card}>
        <Text style={styles.lead}>
          Rejoignez le réseau INVORA et touchez des commissions sur chaque conversion
          générée via vos liens.
        </Text>
        {BENEFITS.map((item) => (
          <Text key={item} style={styles.bullet}>
            · {item}
          </Text>
        ))}
      </View>
      <CtaButton
        label="Rejoindre le programme"
        onPress={() => {
          void trackPublicAction('partner');
          router.push('/auth/enter?intent=partner&role=partenaire' as never);
        }}
        style={{ marginTop: spacing.md }}
      />
      <CtaButton
        label="J'ai déjà un compte"
        variant="secondary"
        onPress={() => router.push('/auth/enter?intent=partner&redirect=/(tabs)/finance/partenaire' as never)}
        style={{ marginTop: spacing.sm }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  lead: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: colors.foreground,
    marginBottom: spacing.md,
  },
  bullet: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.mutedForeground,
    marginTop: spacing.xs,
  },
});
