import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { operatingStepShortLabel } from '@/lib/universe-journey-copy';
import type { OperatingStepState } from '@/lib/smart-hub-engine';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  steps: OperatingStepState[];
  accent: string;
  onStepPress?: (step: OperatingStepState) => void;
};

/** Rail horizontal — parcours INVITER / VENDRE étape par étape. */
export function UniverseJourneyRail({ steps, accent, onStepPress }: Props) {
  useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const canTap = (step.done || step.current) && onStepPress;
        const short = operatingStepShortLabel(step);

        return (
          <View key={step.id} style={styles.item}>
            <PressableClean
              disabled={!canTap}
              onPress={() => {
                if (!onStepPress) return;
                hapticLight();
                onStepPress(step);
              }}
              style={styles.stepTap}
              pressedOpacity={canTap ? 0.88 : 1}
            >
              <View
                style={[
                  styles.dot,
                  step.done && { backgroundColor: accent, borderColor: accent },
                  step.current && {
                    backgroundColor: `${accent}22`,
                    borderColor: accent,
                    borderWidth: 2,
                  },
                  !step.done && !step.current && styles.dotUpcoming,
                ]}
              >
                {step.done ? (
                  <InvoraIcon name="checkmark" size={10} color="#0A0A0A" />
                ) : (
                  <Text
                    style={[
                      styles.dotNum,
                      step.current && { color: accent },
                      !step.current && styles.dotNumMuted,
                    ]}
                  >
                    {step.number}
                  </Text>
                )}
              </View>
              <Text
                style={[
                  styles.label,
                  step.current && { color: colors.foreground, fontFamily: fonts.sansSemiBold },
                  step.done && !step.current && { color: colors.mutedForeground },
                  !step.done && !step.current && styles.labelMuted,
                ]}
                numberOfLines={1}
              >
                {short}
              </Text>
            </PressableClean>
            {!isLast ? (
              <View
                style={[
                  styles.connector,
                  step.done ? { backgroundColor: accent } : undefined,
                ]}
              />
            ) : null}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: spacing.xs,
    gap: 0,
  },
  item: { flexDirection: 'row', alignItems: 'flex-start' },
  stepTap: { alignItems: 'center', width: 56, gap: 4 },
  dot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  dotUpcoming: { opacity: 0.55 },
  dotNum: { fontFamily: fonts.sansSemiBold, fontSize: 10, color: colors.foreground },
  dotNumMuted: { color: colors.mutedForeground },
  label: {
    fontFamily: fonts.sans,
    fontSize: 9,
    textAlign: 'center',
    color: colors.mutedForeground,
    maxWidth: 54,
  },
  labelMuted: { opacity: 0.55 },
  connector: {
    width: 12,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.border,
    marginTop: 10,
    marginHorizontal: 2,
  },
}));
