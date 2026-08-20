import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { CtaButton } from '@/components/ux/CtaButton';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  redirectPath?: string;
  shouldPrompt?: boolean;
  accessCount?: number;
  onContinueWithoutAccount: () => void;
};

export function OptionalAccountPrompt({
  redirectPath,
  shouldPrompt = false,
  accessCount = 0,
  onContinueWithoutAccount,
}: Props) {
  useTheme();
  const router = useRouter();
  const enterHref = redirectPath
    ? `/auth/enter?redirect=${encodeURIComponent(redirectPath)}`
    : '/auth/enter';

  const title = shouldPrompt
    ? 'Sauvegardez vos accès'
    : 'Retrouvez vos accès partout';

  const body = shouldPrompt
    ? `Vous avez consulté ${accessCount} accès. Créez un compte en 15 secondes pour les retrouver sur tous vos appareils.`
    : 'Créez un compte pour retrouver vos accès sur tous vos appareils.';

  const ctaLabel = shouldPrompt ? 'Créer mon compte' : 'Se connecter rapidement';
  const laterLabel = shouldPrompt ? 'Plus tard' : 'Continuer sans compte';

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
      <CtaButton
        label={ctaLabel}
        onPress={() => router.push(enterHref as never)}
        style={{ marginTop: spacing.md }}
      />
      <CtaButton
        label={laterLabel}
        variant="ghost"
        onPress={onContinueWithoutAccount}
        style={{ marginTop: spacing.xs }}
      />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
  body: {
    marginTop: spacing.xs,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 20,
    color: colors.mutedForeground,
  },
}));
