import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { colors, fonts, gradients, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';

export function EventOsEmptyHero({
  onCreate,
  creating,
}: {
  onCreate: () => void;
  creating?: boolean;
}) {
  return (
    <View style={styles.wrap}>
      <LinearGradient colors={[...gradients.hero]} style={StyleSheet.absoluteFill} />
      <View style={styles.iconWrap}>
        <InvoraIcon name="sparkles" size={22} color={colors.foreground} variant="filled" />
      </View>
      <Text style={styles.title}>Vos événements INVITER</Text>
      <Text style={styles.body}>
        Créez un événement, enregistrez vos invités, communiquez le lien public et contrôlez les
        entrées le Jour J — tout depuis le hub de chaque événement.
      </Text>
      <PressableClean style={styles.cta} onPress={onCreate} disabled={creating}>
        <InvoraIcon name="add" size={18} color={colors.primaryForeground} />
        <Text style={styles.ctaTxt}>
          {creating ? 'Ouverture…' : 'Créer un événement'}
        </Text>
      </PressableClean>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: spacing.lg,
    alignItems: 'center',
    overflow: 'hidden',
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: spacing.lg,
    fontFamily: fonts.sansSemiBold,
    fontSize: 22,
    textAlign: 'center',
    color: colors.foreground,
    letterSpacing: -0.3,
  },
  body: {
    marginTop: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    color: colors.mutedForeground,
  },
  cta: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.foreground,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    minHeight: 44,
    borderRadius: radius.pill,
  },
  ctaTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.primaryForeground,
  },
}));
