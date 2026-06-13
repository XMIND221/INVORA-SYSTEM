import { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, Text, ViewStyle } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing } from '@/constants/theme';

export function CtaButton({
  label,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  style,
  icon,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  icon?: ReactNode;
}) {
  const busy = disabled || loading;

  return (
    <PressableClean
      style={[
        styles.base,
        variant === 'primary' && styles.primary,
        variant === 'secondary' && styles.secondary,
        variant === 'ghost' && styles.ghost,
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
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? colors.background : colors.foreground}
        />
      ) : (
        icon
      )}
      <Text
        style={[
          styles.label,
          variant === 'primary' && styles.labelPrimary,
          variant !== 'primary' && styles.labelSecondary,
        ]}
      >
        {loading ? 'Chargement…' : label}
      </Text>
    </PressableClean>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  primary: { backgroundColor: colors.foreground },
  secondary: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  ghost: { backgroundColor: 'transparent' },
  disabled: { opacity: 0.45 },
  label: { fontFamily: fonts.sansSemiBold, fontSize: 15 },
  labelPrimary: { color: colors.background },
  labelSecondary: { color: colors.foreground },
});
