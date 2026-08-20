import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import type { TicketBenefit } from '@/lib/ticket-type-presets';
import { randomUUID } from '@/lib/random-id';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  benefits: TicketBenefit[];
  onChange: (benefits: TicketBenefit[]) => void;
  readOnly?: boolean;
};

export function TicketBenefitsEditor({ benefits, onChange, readOnly }: Props) {
  useTheme();
  function toggle(id: string) {
    if (readOnly) return;
    onChange(benefits.map((b) => (b.id === id ? { ...b, included: !b.included } : b)));
  }

  function updateLabel(id: string, label: string) {
    if (readOnly) return;
    onChange(benefits.map((b) => (b.id === id ? { ...b, label } : b)));
  }

  function addBenefit() {
    if (readOnly) return;
    onChange([...benefits, { id: randomUUID(), label: 'Nouvel accès', included: true }]);
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Accès inclus</Text>
      {benefits.map((b) => (
        <View key={b.id} style={styles.row}>
          <PressableClean
            style={styles.check}
            onPress={() => toggle(b.id)}
            disabled={readOnly}
            pressedOpacity={0.88}
          >
            <InvoraIcon
              name={b.included ? 'checkmark-circle' : 'ellipse'}
              size={20}
              color={b.included ? '#22C55E' : colors.mutedForeground}
            />
          </PressableClean>
          {readOnly ? (
            <Text style={[styles.label, !b.included && styles.labelOff]}>{b.label}</Text>
          ) : (
            <TextInput
              value={b.label}
              onChangeText={(text) => updateLabel(b.id, text)}
              style={styles.input}
              placeholder="Accès"
              placeholderTextColor={colors.mutedForeground}
            />
          )}
        </View>
      ))}
      {!readOnly ? (
        <PressableClean style={styles.addBtn} onPress={addBenefit} pressedOpacity={0.88}>
          <InvoraIcon name="add" size={16} color={colors.mutedForeground} />
          <Text style={styles.addLabel}>Ajouter un accès</Text>
        </PressableClean>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  title: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  check: { padding: 2 },
  label: { fontFamily: fonts.sans, fontSize: 15, color: colors.foreground, flex: 1 },
  labelOff: { color: colors.mutedForeground, textDecorationLine: 'line-through' },
  input: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.foreground,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: spacing.xs,
  },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.xs },
  addLabel: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground },
}));
