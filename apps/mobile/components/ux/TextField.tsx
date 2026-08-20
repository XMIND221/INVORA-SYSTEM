import { forwardRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { colors, fonts, radius, spacing, typography,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = TextInputProps & {
  label?: string;
  error?: string;
  hint?: string;
  containerStyle?: ViewStyle;
  success?: boolean;
};

/**
 * Champ de formulaire chrome — présentation seule.
 * Border, radius packageMd, états error / focused / disabled.
 */
export const TextField = forwardRef<TextInput, Props>(function TextField(
  { label, error, hint, containerStyle, style, editable = true, success, onFocus, onBlur, ...rest },
  ref,
) {
  const disabled = editable === false;
  const [focused, setFocused] = useState(false);
  const { isDark } = useTheme();

  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        ref={ref}
        editable={editable}
        keyboardAppearance={isDark ? 'dark' : 'light'}
        placeholderTextColor={colors.textMuted}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        {...rest}
        style={[
          styles.input,
          focused && !error && styles.inputFocused,
          error ? styles.inputError : null,
          success && !error ? styles.inputSuccess : null,
          disabled ? styles.inputDisabled : null,
          style,
        ]}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!error && hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
});

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.xs },
  label: {
    ...typography.label,
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    lineHeight: 16,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.packageMd,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 52,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.textPrimary,
  },
  inputFocused: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSubtle,
  },
  inputError: {
    borderColor: colors.error,
  },
  inputSuccess: {
    borderColor: colors.success,
  },
  inputDisabled: {
    opacity: 0.4,
    backgroundColor: colors.bgSecondary,
  },
  error: {
    fontFamily: fonts.sans,
    fontSize: 11,
    lineHeight: 15,
    color: colors.error,
    marginTop: 2,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 11,
    lineHeight: 15,
    color: colors.textMuted,
    marginTop: 2,
  },
}));
