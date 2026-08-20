import { StyleSheet, Text, TextInput, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const GOLD = colors.gold;

type Props = {
  label: string;
  value: number;
  accent?: string;
  compact?: boolean;
  onChange: (value: number) => void;
};

export function AccessCapacityDial({ label, value, accent = GOLD, compact, onChange }: Props) {
  useTheme();
  const step = value >= 100 ? 10 : value >= 20 ? 5 : 1;

  function bump(delta: number) {
    hapticLight();
    onChange(Math.max(0, value + delta));
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, compact && styles.inputCompact, { color: accent }]}
        keyboardType="number-pad"
        value={value > 0 ? String(value) : ''}
        placeholder="0"
        placeholderTextColor={colors.mutedForeground}
        onChangeText={(raw) => {
          const n = parseInt(raw.replace(/\D/g, ''), 10);
          onChange(Number.isFinite(n) ? Math.max(0, n) : 0);
        }}
      />
      <View style={styles.controls}>
        <PressableClean style={styles.chip} onPress={() => bump(-step * 2)} pressedOpacity={0.88}>
          <Text style={styles.chipTxt}>−{step * 2}</Text>
        </PressableClean>
        <PressableClean style={[styles.round, { borderColor: `${accent}55` }]} onPress={() => bump(-step)} pressedOpacity={0.88}>
          <Text style={styles.roundTxt}>−</Text>
        </PressableClean>
        <PressableClean style={[styles.round, styles.roundPrimary, { backgroundColor: accent }]} onPress={() => bump(step)} pressedOpacity={0.88}>
          <Text style={[styles.roundTxt, styles.roundTxtOn]}>+</Text>
        </PressableClean>
        <PressableClean style={styles.chip} onPress={() => bump(step * 2)} pressedOpacity={0.88}>
          <Text style={styles.chipTxt}>+{step * 2}</Text>
        </PressableClean>
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  inputCompact: {
    fontSize: 40,
    lineHeight: 46,
  },
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  input: {
    fontFamily: fonts.serif,
    fontSize: 56,
    lineHeight: 62,
    minWidth: 120,
    textAlign: 'center',
    padding: 0,
  },
  controls: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  chipTxt: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.mutedForeground },
  round: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundPrimary: { borderWidth: 0 },
  roundTxt: { fontFamily: fonts.sansSemiBold, fontSize: 22, color: colors.foreground, marginTop: -2 },
  roundTxtOn: { color: '#0A0A0A' },
}));
