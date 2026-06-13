import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import type { AccessTypeItem } from '@/lib/access-types';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Props = {
  role: AccessTypeItem;
  onActivate: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
};

export function ParticipantRoleCard({ role, onActivate, onIncrement, onDecrement }: Props) {
  const active = role.quantity > 0;

  return (
    <PressableClean
      style={[styles.card, active && styles.cardActive]}
      onPress={() => {
        hapticLight();
        if (!active) onActivate();
      }}
      pressedOpacity={0.92}
    >
      <Ionicons
        name={role.icon as keyof typeof Ionicons.glyphMap}
        size={20}
        color={active ? colors.foreground : colors.mutedForeground}
      />
      <Text style={[styles.label, active && styles.labelActive]}>{role.label}</Text>
      {active ? (
        <View style={styles.stepper}>
          <PressableClean style={styles.stepBtn} onPress={onDecrement}>
            <Text style={styles.stepTxt}>−</Text>
          </PressableClean>
          <Text style={styles.qty}>{role.quantity}</Text>
          <PressableClean style={styles.stepBtn} onPress={onIncrement}>
            <Text style={styles.stepTxt}>+</Text>
          </PressableClean>
        </View>
      ) : null}
    </PressableClean>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '31%',
    minHeight: 88,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    marginBottom: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  cardActive: { borderColor: colors.foreground },
  label: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground, textAlign: 'center' },
  labelActive: { color: colors.foreground, fontFamily: fonts.sansMedium },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepTxt: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
  qty: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.foreground, minWidth: 24, textAlign: 'center' },
});
