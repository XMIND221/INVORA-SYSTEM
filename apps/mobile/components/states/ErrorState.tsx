import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <View style={styles.wrap} accessibilityRole="alert">
      <View style={styles.iconWrap}>
        <InvoraIcon name="alert-circle" size={28} color={colors.error} />
      </View>
      <Text style={styles.title}>Une erreur est survenue</Text>
      <Text style={styles.msg}>{message}</Text>
      {onRetry ? (
        <PressableClean style={styles.btn} onPress={onRetry} pressedOpacity={0.88}>
          <Text style={styles.btnText}>Réessayer</Text>
        </PressableClean>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
    maxWidth: 280,
    alignSelf: 'center',
    width: '100%',
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.errorSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 18,
    lineHeight: 23,
    fontFamily: fonts.sansSemiBold,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  msg: {
    marginTop: spacing.sm,
    fontSize: 13,
    lineHeight: 19,
    fontFamily: fonts.sans,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  btn: {
    marginTop: spacing.lg,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: radius.packageMd,
    backgroundColor: colors.accent,
    minHeight: 44,
    justifyContent: 'center',
  },
  btnText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.textOnAccent,
  },
}));
