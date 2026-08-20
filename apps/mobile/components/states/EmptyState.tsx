import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';

export function EmptyState({
  icon = 'albums',
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon?: InvoraIconName;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.wrap} accessibilityRole="text">
      <View style={styles.archMark} accessibilityElementsHidden>
        <View style={styles.archInner} />
      </View>
      {icon ? (
        <View style={styles.iconWrap}>
          <InvoraIcon name={icon} size={28} color={colors.textSecondary} variant="duotone" />
        </View>
      ) : null}
      <Text style={styles.title}>{title}</Text>
      {description ? <Text style={styles.desc}>{description}</Text> : null}
      {actionLabel && onAction ? (
        <PressableClean style={styles.btn} onPress={onAction} pressedOpacity={0.85}>
          <Text style={styles.btnText}>{actionLabel}</Text>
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
  archMark: {
    width: 40,
    height: 40,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderTopLeftRadius: radius.arch.topLeft,
    borderTopRightRadius: radius.arch.topRight,
    borderBottomLeftRadius: radius.arch.bottomLeft,
    borderBottomRightRadius: radius.arch.bottomRight,
    marginBottom: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  archInner: {
    width: 12,
    height: 12,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconWrap: {
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: 18,
    lineHeight: 23,
    fontFamily: fonts.sansSemiBold,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  desc: {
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
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: 'transparent',
    minHeight: 44,
    justifyContent: 'center',
  },
  btnText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
}));
