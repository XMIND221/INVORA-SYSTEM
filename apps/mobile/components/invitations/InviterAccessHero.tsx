import { StyleSheet, Text, View } from 'react-native';
import { TicketStockProgress } from '@/components/experience-hub/TicketStockProgress';
import { EventMissionProgress } from '@/components/event-hub/EventMissionProgress';
import { CtaButton } from '@/components/ux/CtaButton';
import { accessVisualForCode } from '@/lib/inviter-access-visuals';
import type { InviterMission } from '@/lib/inviter-module-intelligence';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const ACCENT = '#D4AF37';

type AccessRow = {
  code: string;
  label: string;
  configured: number;
  issued: number;
};

type Props = {
  mission: InviterMission;
  guestTotal: number;
  guestsAdded: number;
  accessRows: AccessRow[];
  onPrimaryAction: () => void;
  onSecondaryLink?: () => void;
  secondaryLinkLabel?: string;
};

export function InviterAccessHero({
  mission,
  guestTotal,
  guestsAdded,
  accessRows,
  onPrimaryAction,
  onSecondaryLink,
  secondaryLinkLabel,
}: Props) {
  useTheme();
  const activeRows = accessRows.filter((r) => r.configured > 0);

  return (
    <View style={styles.wrap}>
      <Text style={styles.step}>
        Étape {mission.stepNumber}/{mission.stepTotal} · {mission.stepLabel}
      </Text>
      <Text style={styles.headline}>{mission.headline}</Text>
      <Text style={styles.hint}>{mission.hint}</Text>

      <EventMissionProgress
        label={mission.progressLabel}
        line={mission.progressLine}
        pct={mission.progressPct}
        accent={ACCENT}
      />

      <View style={styles.kpiRow}>
        <View style={styles.kpiCell}>
          <Text style={styles.kpiLabel}>Places configurées</Text>
          <Text style={styles.kpiValue}>{guestTotal}</Text>
        </View>
        <View style={styles.kpiCell}>
          <Text style={styles.kpiLabel}>Invités ajoutés</Text>
          <Text style={styles.kpiValue}>{guestsAdded}</Text>
        </View>
      </View>

      {activeRows.slice(0, 3).map((row) => {
        const visual = accessVisualForCode(row.code);
        return (
          <TicketStockProgress
            key={row.code}
            label={row.label}
            current={row.issued}
            total={row.configured}
            accent={visual.accent}
            footerLabel="assignés"
          />
        );
      })}

      <CtaButton label={mission.ctaLabel} variant="primary" onPress={onPrimaryAction} />
      {onSecondaryLink && secondaryLinkLabel ? (
        <Text style={styles.link} onPress={onSecondaryLink}>
          {secondaryLinkLabel}
        </Text>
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
    gap: spacing.sm,
  },
  step: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  headline: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.foreground,
  },
  hint: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.mutedForeground },
  kpiRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  kpiCell: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
  },
  kpiLabel: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
  kpiValue: { fontFamily: fonts.sansSemiBold, fontSize: 17, color: colors.foreground, marginTop: 2 },
  link: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: ACCENT,
    textDecorationLine: 'underline',
    textAlign: 'center',
  },
}));
