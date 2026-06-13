import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { CtaButton } from '@/components/ux/CtaButton';
import { EventMissionProgress } from '@/components/event-hub/EventMissionProgress';
import type { MissionCardContent } from '@/lib/card-mission-copy';
import { formatUniverseModeLabel } from '@/lib/format-event-status';
import type { MotherCardUniverse } from '@/lib/mother-card';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Props = {
  universe: MotherCardUniverse;
  journeyLabel: string;
  mission: MissionCardContent;
  accent: string;
  onPrimaryAction: () => void;
  blockageMessage?: string | null;
};

/** Carte mission Hub — 1 phrase, 1 chiffre, 1 CTA */
export function SmartHubPanel({
  universe,
  journeyLabel,
  mission,
  accent,
  onPrimaryAction,
  blockageMessage,
}: Props) {
  return (
    <View style={styles.shell}>
      <View style={styles.modeRow}>
        <View style={[styles.modeBadge, { borderColor: accent }]}>
          <Text style={[styles.modeTxt, { color: accent }]}>{formatUniverseModeLabel(universe)}</Text>
        </View>
        <Text style={styles.journey}>{journeyLabel}</Text>
      </View>

      <Text style={styles.eyebrow}>Prochaine étape</Text>
      <Text style={styles.stepTitle}>{mission.nextStepTitle}</Text>
      <Text style={styles.stepHint}>{mission.nextStepHint}</Text>

      <EventMissionProgress
        label={mission.progressLabel}
        line={mission.progressLine}
        pct={mission.progressPct}
        accent={accent}
      />

      {blockageMessage ? (
        <View style={styles.blockage}>
          <Ionicons name="alert-circle-outline" size={16} color="#EF4444" />
          <Text style={styles.blockageTxt}>{blockageMessage}</Text>
        </View>
      ) : null}

      <CtaButton label={mission.ctaLabel} onPress={onPrimaryAction} style={{ marginTop: spacing.xs }} />
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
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
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  modeTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 0.8,
  },
  journey: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.mutedForeground,
    marginTop: spacing.xs,
  },
  stepTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.foreground,
  },
  stepHint: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.mutedForeground,
  },
  blockage: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: 'rgba(239,68,68,0.08)',
  },
  blockageTxt: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 13,
    color: '#EF4444',
    lineHeight: 18,
  },
});
