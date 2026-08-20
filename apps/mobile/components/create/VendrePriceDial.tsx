import { StyleSheet, Text, TextInput, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  label: string;
  value: number;
  accent?: string;
  compact?: boolean;
  onChange: (value: number) => void;
};

/** Saisie prix billet VENDRE — par type d'accès (Standard, VIP, etc.) */
export function VendrePriceDial({ label, value, accent = colors.gold, compact, onChange }: Props) {
  useTheme();
  const step = value >= 20_000 ? 5_000 : value >= 10_000 ? 2_500 : 1_000;

  function bump(delta: number) {
    hapticLight();
    onChange(Math.max(0, value + delta));
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.priceRow}>
        <TextInput
          style={[styles.input, compact && styles.inputCompact, { color: accent }]}
          keyboardType="number-pad"
          value={value > 0 ? String(value) : ''}
          placeholder="5000"
          placeholderTextColor={colors.mutedForeground}
          onChangeText={(raw) => {
            const n = parseInt(raw.replace(/\D/g, ''), 10);
            onChange(Number.isFinite(n) ? Math.max(0, n) : 0);
          }}
        />
        <Text style={[styles.suffix, { color: accent }]}>FCFA</Text>
      </View>
      <View style={styles.controls}>
        <PressableClean style={styles.chip} onPress={() => bump(-step)} pressedOpacity={0.88}>
          <Text style={styles.chipTxt}>−{step.toLocaleString('fr-FR')}</Text>
        </PressableClean>
        <PressableClean
          style={[styles.round, styles.roundPrimary, { backgroundColor: accent }]}
          onPress={() => bump(step)}
          pressedOpacity={0.88}
        >
          <Text style={[styles.roundTxt, styles.roundTxtOn]}>+</Text>
        </PressableClean>
        <PressableClean style={styles.chip} onPress={() => bump(step)} pressedOpacity={0.88}>
          <Text style={styles.chipTxt}>+{step.toLocaleString('fr-FR')}</Text>
        </PressableClean>
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
    gap: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing.sm,
  },
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  input: {
    fontFamily: fonts.serif,
    fontSize: 36,
    lineHeight: 42,
    minWidth: 100,
    textAlign: 'center',
    padding: 0,
  },
  inputCompact: {
    fontSize: 28,
    lineHeight: 34,
  },
  suffix: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    letterSpacing: 0.4,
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
  chipTxt: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.mutedForeground },
  round: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundPrimary: { borderWidth: 0 },
  roundTxt: { fontFamily: fonts.sansSemiBold, fontSize: 20, color: colors.foreground, marginTop: -2 },
  roundTxtOn: { color: '#0A0A0A' },
}));
