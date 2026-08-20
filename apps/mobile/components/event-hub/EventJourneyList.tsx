import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import type { OperatingStepState } from '@/lib/smart-hub-engine';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const VISIBLE_COLLAPSED = 4;

type Props = {
  steps: OperatingStepState[];
  accent?: string;
};

export function EventJourneyList({ steps, accent = colors.gold }: Props) {
  useTheme();
  const [expanded, setExpanded] = useState(false);
  const currentIndex = steps.findIndex((s) => s.current);
  const visible =
    expanded || currentIndex < 0
      ? steps
      : steps.slice(
          Math.max(0, currentIndex - 1),
          Math.min(steps.length, Math.max(0, currentIndex - 1) + VISIBLE_COLLAPSED),
        );
  const canExpand = steps.length > VISIBLE_COLLAPSED;

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Votre parcours</Text>
      {visible.map((step) => (
        <View key={step.id} style={[styles.row, step.current && styles.rowCurrent]}>
          <InvoraIcon
            name={step.done ? 'checkmark-circle' : step.current ? 'arrow-forward-circle' : 'ellipse'}
            size={16}
            color={step.done ? colors.mutedForeground : step.current ? accent : colors.border}
          />
          <Text
            style={[
              styles.label,
              step.done && styles.labelDone,
              step.current && { color: colors.foreground, fontFamily: fonts.sansSemiBold },
            ]}
          >
            {step.title}
          </Text>
        </View>
      ))}
      {canExpand ? (
        <PressableClean onPress={() => setExpanded((v) => !v)} style={styles.toggle}>
          <Text style={styles.toggleTxt}>
            {expanded ? 'Réduire le parcours' : 'Voir tout le parcours'}
          </Text>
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
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  title: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.mutedForeground,
    marginBottom: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 6,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.md,
  },
  rowCurrent: {
    backgroundColor: `${colors.surface3}99`,
  },
  label: { fontFamily: fonts.sans, fontSize: 14, color: colors.mutedForeground, flex: 1 },
  labelDone: { textDecorationLine: 'line-through' },
  toggle: { paddingTop: spacing.xs },
  toggleTxt: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    textDecorationLine: 'underline',
  },
}));
