import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { hapticSelection } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  style?: ViewStyle;
  disabled?: boolean;
};

/** Stepper quantité — présentation seule, bornes fournies par l’appelant. */
export function Stepper({
  value,
  onChange,
  min = 0,
  max = Number.POSITIVE_INFINITY,
  style,
  disabled,
}: Props) {
  useTheme();
  const atMin = value <= min;
  const atMax = value >= max;

  function bump(delta: number) {
    if (disabled) return;
    const next = Math.min(max, Math.max(min, value + delta));
    if (next === value) return;
    hapticSelection();
    onChange(next);
  }

  return (
    <View style={[styles.wrap, disabled && styles.disabled, style]} accessibilityRole="adjustable">
      <PressableClean
        style={[styles.btn, atMin && styles.btnDisabled]}
        onPress={() => bump(-1)}
        disabled={disabled || atMin}
        pressedOpacity={0.8}
        accessibilityLabel="Diminuer"
      >
        <Text style={styles.btnLabel}>−</Text>
      </PressableClean>
      <Text style={styles.value} accessibilityLabel={`Quantité ${value}`}>
        {value}
      </Text>
      <PressableClean
        style={[styles.btn, atMax && styles.btnDisabled]}
        onPress={() => bump(1)}
        disabled={disabled || atMax}
        pressedOpacity={0.8}
        accessibilityLabel="Augmenter"
      >
        <Text style={styles.btnLabel}>+</Text>
      </PressableClean>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  disabled: { opacity: 0.4 },
  btn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDisabled: { opacity: 0.35 },
  btnLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 18,
    color: colors.textPrimary,
  },
  value: {
    width: 44,
    textAlign: 'center',
    fontFamily: fonts.monoMedium,
    fontSize: 16,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
}));
