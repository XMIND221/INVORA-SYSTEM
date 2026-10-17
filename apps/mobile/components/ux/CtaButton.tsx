import { ReactNode } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { PressableClean } from '@/components/PressableClean';
import { hapticLight } from '@/lib/haptics';
import type { MotherCardUniverse } from '@/lib/mother-card';
import { UNIVERSE_ACCENT } from '@/lib/universe-journey-copy';
import { colors, fonts, gradients, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type CtaVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'universe'
  | 'glass'
  | 'whatsapp'
  /** Accent Braise — action d’attraction principale package */
  | 'braise'
  /** Accent Lagune — espace professionnel */
  | 'pro'
  | 'danger'
  | 'inverse'
  /** Ancien primary crème Accueil (ink) */
  | 'ink';

export type CtaSize = 'sm' | 'md' | 'lg';

export function CtaButton({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  universe = 'inviter',
  disabled,
  loading,
  style,
  icon,
}: {
  label: string;
  onPress: () => void;
  variant?: CtaVariant;
  size?: CtaSize;
  universe?: MotherCardUniverse;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  icon?: ReactNode;
}) {
  const busy = disabled || loading;
  const { isDark } = useTheme();
  const accent = UNIVERSE_ACCENT[universe];
  const sizeStyle = size === 'lg' ? styles.sizeLg : size === 'sm' ? styles.sizeSm : styles.sizeMd;
  const labelSize =
    size === 'lg' ? styles.labelLg : size === 'sm' ? styles.labelSm : styles.labelMd;

  const onOlive = variant === 'primary' || variant === 'braise';
  const isFilledLight =
    onOlive ||
    variant === 'pro' ||
    variant === 'whatsapp' ||
    variant === 'universe' ||
    variant === 'ink' ||
    variant === 'inverse';

  const labelStyle = [
    styles.label,
    labelSize,
    isFilledLight && !onOlive && variant !== 'ink' && variant !== 'inverse' && styles.labelOnAccent,
    onOlive && styles.labelButton,
    (variant === 'secondary' || variant === 'ghost' || variant === 'glass') && styles.labelSecondary,
    variant === 'secondary' && styles.labelGhost,
    variant === 'ghost' && styles.labelGhost,
    variant === 'danger' && styles.labelDanger,
    (variant === 'inverse' || variant === 'ink') && styles.labelInverse,
  ];

  const spinnerColor =
    variant === 'danger'
      ? colors.error
      : onOlive
        ? colors.buttonText
        : variant === 'ghost' || variant === 'secondary' || variant === 'glass'
          ? colors.accentText
          : colors.textOnAccent;

  const content = (
    <>
      {loading ? (
        <ActivityIndicator size="small" color={spinnerColor} />
      ) : (
        icon ??
        (variant === 'whatsapp' ? (
          <InvoraIcon name="share-whatsapp" size={20} color={colors.textOnAccent} variant="filled" />
        ) : null)
      )}
      <Text style={labelStyle} numberOfLines={1} ellipsizeMode="tail">
        {loading ? 'Chargement…' : label}
      </Text>
    </>
  );

  if (variant === 'universe') {
    const grad =
      universe === 'vendre'
        ? ([UNIVERSE_ACCENT.vendre, colors.vendre, colors.vendreSoft] as [string, string, ...string[]])
        : ([...gradients.gold] as [string, string, ...string[]]);
    return (
      <PressableClean
        style={[styles.base, sizeStyle, styles.universeBase, busy && styles.disabled, style]}
        onPress={() => {
          if (busy) return;
          hapticLight();
          onPress();
        }}
        disabled={busy}
        pressedOpacity={0.88}
      >
        <LinearGradient colors={grad} style={StyleSheet.absoluteFill} />
        <View style={styles.universeContent}>{content}</View>
      </PressableClean>
    );
  }

  if (variant === 'whatsapp') {
    return (
      <PressableClean
        style={[
          styles.base,
          sizeStyle,
          { backgroundColor: colors.whatsapp },
          busy && styles.disabled,
          style,
        ]}
        onPress={() => {
          if (busy) return;
          hapticLight();
          onPress();
        }}
        disabled={busy}
        pressedOpacity={0.88}
      >
        {content}
      </PressableClean>
    );
  }

  if (variant === 'glass') {
    return (
      <PressableClean
        style={[styles.base, sizeStyle, styles.glassShell, busy && styles.disabled, style]}
        onPress={() => {
          if (busy) return;
          hapticLight();
          onPress();
        }}
        disabled={busy}
        pressedOpacity={0.88}
      >
        <BlurView
          intensity={Platform.OS === 'ios' ? 40 : 28}
          tint={isDark ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
          experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
        />
        <View style={[styles.glassInner, { borderColor: `${accent}44` }]}>{content}</View>
      </PressableClean>
    );
  }

  /** primary → braise (identité) ; ink conserve l’ancien CTA crème Accueil */
  const resolved =
    variant === 'primary'
      ? 'braise'
      : variant === 'ink'
        ? 'ink'
        : variant;

  return (
    <PressableClean
      style={[
        styles.base,
        sizeStyle,
        resolved === 'braise' && styles.braise,
        resolved === 'ink' && styles.ink,
        resolved === 'pro' && styles.pro,
        resolved === 'secondary' && styles.secondary,
        resolved === 'ghost' && styles.ghost,
        resolved === 'danger' && styles.danger,
        resolved === 'inverse' && styles.inverse,
        busy && styles.disabled,
        style,
      ]}
      onPress={() => {
        if (busy) return;
        hapticLight();
        onPress();
      }}
      disabled={busy}
      pressedOpacity={0.88}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!busy }}
    >
      {content}
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.inlineGap,
    overflow: 'hidden',
  },
  sizeLg: {
    minHeight: 52,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: radius.packageMd,
  },
  sizeMd: {
    minHeight: 44,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: radius.packageMd,
  },
  sizeSm: {
    minHeight: 34,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radius.packageSm,
  },
  universeBase: {
    position: 'relative',
    borderRadius: radius.pill,
    minHeight: 48,
    paddingHorizontal: spacing.lg,
  },
  universeContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  braise: { backgroundColor: colors.button },
  ink: { backgroundColor: colors.surfaceInverse },
  pro: { backgroundColor: colors.accentSecondary },
  secondary: {
    backgroundColor: colors.accentSubtle,
    borderWidth: 1,
    borderColor: colors.borderAccent,
  },
  ghost: { backgroundColor: 'transparent' },
  danger: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.error,
  },
  inverse: { backgroundColor: colors.surfaceInverse },
  glassShell: {
    borderWidth: 1,
    borderColor: colors.glassBorder,
    paddingVertical: 0,
    paddingHorizontal: 0,
    borderRadius: radius.pill,
    minHeight: 48,
  },
  glassInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderRadius: radius.pill,
    width: '100%',
  },
  disabled: { opacity: 0.4 },
  label: { fontFamily: fonts.sansSemiBold },
  labelLg: { fontSize: 15 },
  labelMd: { fontSize: 13 },
  labelSm: { fontSize: 11 },
  labelOnAccent: { color: colors.textOnAccent },
  labelButton: { color: colors.buttonText },
  labelSecondary: { color: colors.textPrimary },
  labelGhost: { color: colors.accentText },
  labelDanger: { color: colors.error },
  labelInverse: { color: colors.textOnInverse },
}));
