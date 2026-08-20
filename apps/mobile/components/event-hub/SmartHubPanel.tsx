import { StyleSheet, Text, View } from 'react-native';
import { GlassPanel } from '@/components/ux/GlassPanel';
import { UniverseJourneyRail } from '@/components/journey/UniverseJourneyRail';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { EventMissionProgress } from '@/components/event-hub/EventMissionProgress';
import type { MissionCardContent } from '@/lib/card-mission-copy';
import { formatUniverseModeLabel } from '@/lib/format-event-status';
import type { MotherCardUniverse } from '@/lib/mother-card';
import type { OperatingStepState } from '@/lib/smart-hub-engine';
import { hubJourneyTitle } from '@/lib/universe-journey-copy';
import { colors, fonts, spacing, typography,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  universe: MotherCardUniverse;
  journeyLabel: string;
  mission: MissionCardContent;
  accent: string;
  steps: OperatingStepState[];
  onPrimaryAction: () => void;
  onStepPress?: (step: OperatingStepState) => void;
  blockageMessage?: string | null;
};

/** Carte mission Hub — glass, 1 phrase, 1 chiffre, 1 CTA universe */
export function SmartHubPanel({
  universe,
  journeyLabel,
  mission,
  accent,
  steps,
  onPrimaryAction,
  onStepPress,
  blockageMessage,
}: Props) {
  useTheme();
  return (
    <GlassPanel style={styles.shell}>
      <View style={styles.modeRow}>
        <View style={[styles.modeBadge, { borderColor: accent }]}>
          <Text style={[styles.modeTxt, { color: accent }]}>{formatUniverseModeLabel(universe)}</Text>
        </View>
        <Text style={styles.journey}>{journeyLabel}</Text>
      </View>

      <Text style={styles.railTitle}>{hubJourneyTitle(universe)}</Text>
      <UniverseJourneyRail steps={steps} accent={accent} onStepPress={onStepPress} />

      <Text style={styles.eyebrow}>Prochaine étape</Text>
      <Text style={styles.stepTitle}>{mission.nextStepTitle}</Text>
      {mission.nextStepHint ? (
        <Text style={styles.stepHint}>{mission.nextStepHint}</Text>
      ) : null}

      <EventMissionProgress
        label={mission.progressLabel}
        line={mission.progressLine}
        pct={mission.progressPct}
        accent={accent}
      />

      {blockageMessage ? (
        <View style={styles.blockage}>
          <InvoraIcon name="alert-circle" size={16} color={colors.destructive} />
          <Text style={styles.blockageTxt}>{blockageMessage}</Text>
        </View>
      ) : null}

      <CtaButton
        label={mission.ctaLabel}
        onPress={onPrimaryAction}
        variant="universe"
        universe={universe}
        style={{ marginTop: spacing.xs }}
      />
    </GlassPanel>
  );
}

const styles = createThemedStyles(() => ({
  shell: {
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  modeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modeBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  modeTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 0.4,
  },
  journey: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  railTitle: {
    ...typography.label,
    marginTop: spacing.xs,
  },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.mutedForeground,
    marginTop: spacing.xs,
  },
  stepTitle: {
    ...typography.sectionTitle,
    fontSize: 20,
    lineHeight: 26,
  },
  stepHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.mutedForeground,
  },
  blockage: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: 12,
    backgroundColor: 'rgba(239,68,68,0.08)',
  },
  blockageTxt: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.destructive,
    lineHeight: 18,
  },
}));
