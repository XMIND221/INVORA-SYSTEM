import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';

export function OfflineState({ onRetry }: { onRetry?: () => void }) {
  return (
    <View style={styles.wrap} accessibilityRole="alert">
      <View style={styles.iconWrap}>
        <InvoraIcon name="cloud-offline" size={28} color={colors.warning} />
      </View>
      <Text style={styles.title}>Hors ligne</Text>
      <Text style={styles.msg}>
        Vérifiez votre connexion internet, puis réessayez.
      </Text>
      {onRetry ? (
        <PressableClean style={styles.btn} onPress={onRetry} pressedOpacity={0.85}>
          <Text style={styles.btnText}>Réessayer</Text>
        </PressableClean>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(245,158,11,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 17,
    fontFamily: fonts.sansSemiBold,
    color: colors.foreground,
    textAlign: 'center',
  },
  msg: {
    marginTop: spacing.sm,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fonts.sans,
    color: colors.mutedForeground,
    textAlign: 'center',
    maxWidth: 280,
  },
  btn: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  btnText: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.foreground,
  },
}));
