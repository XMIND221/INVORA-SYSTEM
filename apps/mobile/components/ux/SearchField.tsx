import { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { PressableClean } from '@/components/PressableClean';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = Omit<TextInputProps, 'style'> & {
  containerStyle?: ViewStyle;
  onClear?: () => void;
};

/**
 * Champ recherche Braise — pill, loupe, clear.
 * Debounce / résultats = responsabilité de l’écran appelant.
 */
export function SearchField({
  value,
  onChangeText,
  onClear,
  containerStyle,
  placeholder = 'Rechercher un lieu, une expérience',
  editable = true,
  onFocus,
  onBlur,
  ...rest
}: Props) {
  useTheme();
  const [focused, setFocused] = useState(false);
  const hasText = String(value ?? '').length > 0;

  return (
    <View
      style={[
        styles.wrap,
        focused && styles.wrapFocused,
        editable === false && styles.disabled,
        containerStyle,
      ]}
    >
      <InvoraIcon name="compass" size={16} color={colors.textMuted} />
      <TextInput
        {...rest}
        value={value}
        onChangeText={onChangeText}
        editable={editable}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={styles.input}
      />
      {hasText ? (
        <PressableClean
          onPress={() => {
            onChangeText?.('');
            onClear?.();
          }}
          style={styles.clear}
          accessibilityLabel="Effacer"
          hitSlop={8}
        >
          <Text style={styles.clearText}>✕</Text>
        </PressableClean>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  wrapFocused: {
    borderColor: colors.accent,
  },
  disabled: { opacity: 0.4 },
  input: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  clear: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearText: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.textMuted,
  },
}));
