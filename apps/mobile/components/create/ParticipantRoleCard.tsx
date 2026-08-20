import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import type { AccessTypeItem } from '@/lib/access-types';
import { accessRoleMeta } from '@/lib/access-role-meta';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { InvoraIcon } from '@/components/ux/InvoraIcon';

type Props = {
  role: AccessTypeItem;
  onActivate: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
  onSetQuantity?: (qty: number) => void;
  compact?: boolean;
};

export function ParticipantRoleCard({
  role,
  onActivate,
  onIncrement,
  onDecrement,
  onSetQuantity,
  compact,
}: Props) {
  useTheme();
  const active = role.quantity > 0;
  const meta = accessRoleMeta(role.code);
  const presets = compact
    ? []
    : [role.defaultQty, Math.round(role.defaultQty / 2), role.defaultQty * 2].filter(
        (v, i, arr) => v > 0 && arr.indexOf(v) === i,
      );

  return (
    <View
      style={[
        styles.row,
        active && styles.rowActive,
        { borderColor: active ? meta.accent : colors.border, minHeight: compact ? 52 : 64 },
      ]}
    >
      <View
        style={[
          styles.iconWrap,
          {
            backgroundColor: meta.soft,
            borderColor: `${meta.accent}44`,
            width: compact ? 36 : 40,
            height: compact ? 36 : 40,
          },
        ]}
      >
        <InvoraIcon
          name={role.icon}
          size={compact ? 18 : 22}
          color={active ? meta.accent : colors.mutedForeground}
        />
      </View>

      <View style={styles.copy}>
        <View style={styles.labelRow}>
          <Text style={[styles.label, active && styles.labelActive]}>{role.label}</Text>
          {meta.tier === 'premium' ? (
            <View style={[styles.tierChip, { backgroundColor: meta.soft }]}>
              <Text style={[styles.tierTxt, { color: meta.accent }]}>Premium</Text>
            </View>
          ) : null}
        </View>
        {!compact ? <Text style={styles.desc}>{meta.description}</Text> : null}
        {active && presets.length > 0 ? (
          <View style={styles.presets}>
            {presets.map((qty) => (
              <PressableClean
                key={qty}
                style={[styles.preset, role.quantity === qty && { borderColor: meta.accent }]}
                onPress={() => {
                  hapticLight();
                  onSetQuantity?.(qty);
                }}
              >
                <Text style={[styles.presetTxt, role.quantity === qty && { color: meta.accent }]}>{qty}</Text>
              </PressableClean>
            ))}
          </View>
        ) : null}
      </View>

      <View style={styles.actions}>
        {active ? (
          <View style={styles.stepper}>
            <PressableClean
              style={[styles.stepBtn, { borderColor: `${meta.accent}55` }]}
              onPress={() => {
                hapticLight();
                onDecrement();
              }}
            >
              <Text style={styles.stepTxt}>−</Text>
            </PressableClean>
            <Text style={[styles.qty, { color: meta.accent }]}>{role.quantity}</Text>
            <PressableClean
              style={[styles.stepBtn, styles.stepBtnPrimary, { backgroundColor: meta.accent }]}
              onPress={() => {
                hapticLight();
                onIncrement();
              }}
            >
              <Text style={[styles.stepTxt, styles.stepTxtOn]}>+</Text>
            </PressableClean>
          </View>
        ) : (
          <PressableClean
            style={[styles.activateBtn, { borderColor: `${meta.accent}66` }]}
            onPress={() => {
              hapticLight();
              onActivate();
            }}
          >
            <Text style={[styles.activateTxt, { color: meta.accent }]}>Activer</Text>
          </PressableClean>
        )}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.sm,
  },
  rowActive: { backgroundColor: `${colors.foreground}06` },
  iconWrap: {
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: { flex: 1, minWidth: 0, gap: 3 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  label: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.mutedForeground },
  labelActive: { color: colors.foreground },
  tierChip: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: radius.pill },
  tierTxt: { fontFamily: fonts.sansMedium, fontSize: 9, letterSpacing: 0.6, textTransform: 'uppercase' },
  desc: { fontFamily: fonts.sans, fontSize: 11, lineHeight: 15, color: colors.mutedForeground },
  presets: { flexDirection: 'row', gap: 6, marginTop: 4 },
  preset: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  presetTxt: { fontFamily: fonts.sansMedium, fontSize: 10, color: colors.mutedForeground },
  actions: { flexShrink: 0 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stepBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnPrimary: { borderWidth: 0 },
  stepTxt: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground, marginTop: -1 },
  stepTxtOn: { color: '#0A0A0A' },
  qty: { fontFamily: fonts.sansSemiBold, fontSize: 15, minWidth: 28, textAlign: 'center' },
  activateBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    backgroundColor: colors.background,
  },
  activateTxt: { fontFamily: fonts.sansSemiBold, fontSize: 11, letterSpacing: 0.2 },
}));
