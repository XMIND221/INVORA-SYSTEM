import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { StyleSheet, Text, View } from 'react-native';
import type { EventTimelineStep } from '@/lib/event-hub-os';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const PHASE_LABELS = {
  before: 'Avant',
  during: 'Pendant',
  after: 'Après',
} as const;

type Props = {
  steps: EventTimelineStep[];
};

export function EventTimelineV2({ steps }: Props) {
  useTheme();
  const phases: Array<'before' | 'during' | 'after'> = ['before', 'during', 'after'];

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Timeline événement</Text>
      {phases.map((phase) => {
        const phaseSteps = steps.filter((s) => s.phase === phase);
        if (phaseSteps.length === 0) return null;
        return (
          <View key={phase} style={styles.phaseBlock}>
            <Text style={styles.phaseLabel}>{PHASE_LABELS[phase]}</Text>
            {phaseSteps.map((step) => (
              <View key={step.id} style={styles.row}>
                <InvoraIcon
                  name={
                    step.status === 'done'
                      ? 'checkmark-circle'
                      : step.status === 'current'
                        ? 'arrow-forward-circle'
                        : 'ellipse'
                  }
                  size={16}
                  color={
                    step.status === 'done'
                      ? colors.foreground
                      : step.status === 'current'
                        ? colors.foreground
                        : colors.mutedForeground
                  }
                />
                <Text
                  style={[
                    styles.stepLabel,
                    step.status === 'done' && styles.stepDone,
                    step.status === 'current' && styles.stepCurrent,
                  ]}
                >
                  {step.label}
                </Text>
              </View>
            ))}
          </View>
        );
      })}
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
  },
  title: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.sm,
  },
  phaseBlock: { marginBottom: spacing.sm },
  phaseLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    color: colors.foreground,
    marginBottom: spacing.xs,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 3 },
  stepLabel: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground },
  stepDone: { color: colors.mutedForeground, textDecorationLine: 'line-through' },
  stepCurrent: { fontFamily: fonts.sansSemiBold, color: colors.foreground },
}));
