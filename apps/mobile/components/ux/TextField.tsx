import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Pressable, Text, TextInput, type TextInputProps, type ViewStyle } from 'react-native';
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
 * Champ de formulaire chrome — zone de tap large, placeholder visible, clavier lisible.
 */
export const TextField = forwardRef<TextInput, Props>(function TextField(
  {
    label,
    error,
    hint,
    containerStyle,
    style,
    editable = true,
    success,
    onFocus,
    onBlur,
    placeholder,
    accessibilityLabel,
    ...rest
  },
  ref,
) {
  const disabled = editable === false;
  const [focused, setFocused] = useState(false);
  const { isDark } = useTheme();
  const inputRef = useRef<TextInput>(null);
  useImperativeHandle(ref, () => inputRef.current as TextInput);

  const shownPlaceholder =
    placeholder ?? (label ? `Saisir ${label.replace(/\s*\(.*\)\s*$/, '').toLowerCase()}` : 'Saisir…');

  return (
    <Pressable
      onPress={() => {
        if (!disabled) inputRef.current?.focus();
      }}
      accessibilityRole="none"
      accessibilityLabel={accessibilityLabel ?? label ?? shownPlaceholder}
      style={[styles.wrap, containerStyle]}
    >
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        ref={inputRef}
        editable={editable}
        keyboardAppearance={isDark ? 'dark' : 'light'}
        placeholder={shownPlaceholder}
        placeholderTextColor={colors.textMuted}
        underlineColorAndroid="transparent"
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
    </Pressable>
  );
});

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.xs },
  label: {
    ...typography.label,
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    lineHeight: 16,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: radius.packageMd,
    backgroundColor: colors.bgSecondary,
    paddingHorizontal: 14,
    paddingVertical: 14,
    minHeight: 56,
    fontFamily: fonts.sans,
    fontSize: 16,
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
