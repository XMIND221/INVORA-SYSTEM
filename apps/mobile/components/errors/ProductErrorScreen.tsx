import { StyleSheet, Text, View } from 'react-native';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import {
  getProductError,
  type ProductErrorCode,
} from '@/lib/error-states';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  code: ProductErrorCode;
  onAction?: () => void;
  onSecondary?: () => void;
  secondaryLabel?: string;
};

/** Écran d'erreur produit dédié — icône, message, action corrective. */
export function ProductErrorScreen({ code, onAction, onSecondary, secondaryLabel }: Props) {
  useTheme();
  const def = getProductError(code);

  return (
    <View style={styles.wrap}>
      <View style={styles.iconRing}>
        <InvoraIcon name={def.icon} size={36} color={colors.foreground} />
      </View>
      <Text style={styles.title}>{def.title}</Text>
      <Text style={styles.message}>{def.message}</Text>
      {onAction ? (
        <CtaButton label={def.actionLabel} onPress={onAction} style={{ marginTop: spacing.md }} />
      ) : null}
      <Text style={styles.hint}>{def.actionHint}</Text>
      {onSecondary && secondaryLabel ? (
        <CtaButton label={secondaryLabel} variant="secondary" onPress={onSecondary} />
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  iconRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 24,
    color: colors.foreground,
    textAlign: 'center',
  },
  message: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 21,
    color: colors.mutedForeground,
    textAlign: 'center',
    maxWidth: 320,
  },
  hint: {
    marginTop: spacing.sm,
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
}));
